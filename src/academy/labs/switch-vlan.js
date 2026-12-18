import { icon } from '../ui/icons.js';
import { escapeHtml as esc } from '../ui/utils.js';
import { labHeader, setLabStatus, markDone } from './shared.js';

const PCS = [
  { id: 'A', name: 'PC-A', mac: '0A', port: 'Gi0/1', vlan: 10, sw: 1, x: 90, y: 208 },
  { id: 'B', name: 'PC-B', mac: '0B', port: 'Gi0/2', vlan: 10, sw: 2, x: 430, y: 208 },
  { id: 'C', name: 'PC-C', mac: '0C', port: 'Gi0/3', vlan: 20, sw: 1, x: 320, y: 208 },
  { id: 'D', name: 'PC-D', mac: '0D', port: 'Gi0/4', vlan: 20, sw: 2, x: 660, y: 208 },
];
const MAC_FULL = (id) => `00:1A:2B:00:00:${id}`;

function pcBox(pc, active = false, small = false) {
  const w = small ? 104 : 112;
  const h = small ? 42 : 46;
  const left = pc.x - w / 2;
  const top = pc.y - h / 2;
  return `<g>
    <rect x="${left}" y="${top}" width="${w}" height="${h}" rx="10" class="nd-box ${active ? 'active' : ''}"/>
    <text x="${left + 10}" y="${top + 17}" class="nd-title">${pc.name}</text>
    <text x="${left + 10}" y="${top + 31}" class="nd-sub">${small ? `VLAN ${pc.vlan} · ${pc.port}` : `.${pc.mac} · VLAN ${pc.vlan} · ${pc.port}`}</text>
  </g>`;
}

function swBox(x, y, name, active = false) {
  return `<g>
    <rect x="${x - 58}" y="${y - 28}" width="116" height="56" rx="12" class="nd-box ${active ? 'active' : ''}"/>
    <text x="${x}" y="${y - 5}" text-anchor="middle" class="nd-title">${name}</text>
    <text x="${x}" y="${y + 11}" text-anchor="middle" class="nd-sub">${x < 380 ? 'Gi0/24 trunk' : 'Trunk · 802.1Q'}</text>
  </g>`;
}

export default {
  id: 'switch-vlan',
  num: '04',
  title: 'Switch & VLAN Laboratuvarı',
  short: 'Switch & VLAN Lab',
  desc: 'MAC tablosunun öğrenme, flood etme ve iletme davranışını izleyin; 802.1Q etiketinin trunk boyunca nasıl taşındığını ve VLAN’ların L2’de neden izole kaldığını görün.',
  category: 'Katman 2',
  chapters: ['ch04'],
  minutes: 12,
  difficulty: 'Orta',
  accent: '#0e8f7b',
  icon: 'network',
  mount(root, ctx) {
    let tab = 'mac';
    // MAC learning state
    const macTable = new Map(); // macId -> { port, age }
    let macLog = [];
    let macSrc = 'A';
    let macDst = 'B';
    let macHighlight = { active: [], flooded: [], packet: null, known: false };
    const did = { flood: false, forward: false, tag: false, drop: false };

    // VLAN state
    let vlanSrc = 'A';
    let vlanDst = 'B';
    let vlanResult = null;

    root.innerHTML = `<div class="lab-shell">
      ${labHeader('LAB 04', 'Switch & VLAN Laboratuvarı · Katman 2')}
      <div class="lab-body">
        <div class="lab-intro">
          <h2>Switch’in kafasının içinden bak</h2>
          <p>MAC sekmesinde çerçeve göndererek tablonun nasıl dolduğunu izle: ilk hedef bilinmiyorsa flood edilir, yanıt gelince öğrenilir; sonraki çerçeveler tek porta gider. VLAN sekmesinde aynı ve farklı VLAN’ler arasındaki farkı ve trunk’taki 802.1Q etiketini gör.</p>
        </div>
        <ul class="lab-missions" data-missions style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));margin-bottom:14px"></ul>
        <div class="lab-tabs" role="tablist">
          <button type="button" class="lab-tab active" data-tab="mac">MAC Öğrenme</button>
          <button type="button" class="lab-tab" data-tab="vlan">VLAN &amp; Trunk</button>
        </div>
        <div data-content></div>
      </div>
    </div>`;

    const $ = (s) => root.querySelector(s);
    const content = $('[data-content]');

    function renderMissions() {
      const defs = [
        ['flood', 'Bilinmeyen unicast flood’unu gör'],
        ['forward', 'Öğrenilmiş MAC’e tek porttan iletim gör'],
        ['tag', 'Trunk’tan geçen 802.1Q etiketli çerçeveyi gör'],
        ['drop', 'Farklı VLAN’ler arası çerçevenin düştüğünü gör'],
      ];
      $('[data-missions]').innerHTML = defs.map(([id, label]) => `<li class="lab-mission ${did[id] ? 'done' : ''}"><span class="box">${did[id] ? '✓' : ''}</span><span>${label}</span></li>`).join('');
    }

    function checkDone() {
      renderMissions();
      const done = Object.values(did).filter(Boolean).length;
      if (done === 4) {
        setLabStatus(root, 'Tamamlandı', true);
        markDone(root, ctx, 'Switch & VLAN Laboratuvarı tamamlandı: MAC öğrenme, flood, 802.1Q ve VLAN izolasyonunu gördün.');
      } else {
        setLabStatus(root, `${done} / 4 görev`, false);
      }
    }

    /* ------------------------------------------------------------ MAC sekmesi */
    function macSvg() {
      const swX = 380;
      const swY = 104;
      const links = PCS.map((pc) => {
        const isActive = macHighlight.active.includes(pc.id) || (macHighlight.flooded.includes(pc.id) && macHighlight.active.includes('flood'));
        return `<path d="M${pc.x} ${pc.y - 23} C${pc.x} ${pc.y - 62}, ${pc.x < 380 ? 260 : 500} ${swY + 28}, ${pc.x < 380 ? swX - 58 : swX + 58} ${swY + 20}" class="nd-link ${isActive ? 'active' : ''}"/>`;
      }).join('');
      let packet = '';
      if (macHighlight.packet) {
        const pc = PCS.find((p) => p.id === macHighlight.packet.to);
        if (macHighlight.packet.kind === 'flood') {
          packet = PCS.filter((p) => p.id !== macHighlight.packet.from && macHighlight.packet.to.includes(p.id))
            .map((p) => {
              const px = (p.x + swX) / 2;
              const py = (p.y + swY) / 2 - 12;
              return `<g class="pkt" style="transform:translate(${px}px,${py}px)"><circle r="5" fill="#ff8d66"/></g>`;
            })
            .join('');
        } else if (pc) {
          packet = `<g class="pkt" style="transform:translate(${pc.x}px,${pc.y - 30}px)"><circle r="6" fill="#ff8d66"/><circle r="10" fill="none" stroke="rgba(255,141,102,.45)" stroke-width="1.4"/></g>`;
        }
      }
      const boxes = PCS.map((pc) => pcBox(pc, macHighlight.active.includes(pc.id) || macHighlight.flooded.includes(pc.id))).join('');
      return `<svg class="net-svg" viewBox="0 0 760 238" role="img" aria-label="Dört PC'li tek switch topolojisi">
        ${links}
        ${swBox(swX, swY, 'SW1 · MAC tablosu', true)}
        <text x="${swX}" y="${swY + 44}" text-anchor="middle" class="zone-label">GİRİŞ PORTU KAYNAK MAC’İ ÖĞRENİR</text>
        ${boxes}${packet}
      </svg>`;
    }

    function renderMac() {
      const rows = [...macTable.entries()];
      content.innerHTML = `<div class="switch-wrap">
        <div>
          <div class="lab-panel" style="margin-bottom:12px">
            <h4>Çerçeve gönder</h4>
            <div class="lab-controls">
              <div class="field grow"><span>Kaynak (gönderen)</span><select class="select" data-mac-src>${PCS.map((p) => `<option value="${p.id}" ${p.id === macSrc ? 'selected' : ''}>${p.name} · VLAN ${p.vlan} · ${p.port}</option>`).join('')}</select></div>
              <div class="field grow"><span>Hedef (alıcı)</span><select class="select" data-mac-dst>${PCS.map((p) => `<option value="${p.id}" ${p.id === macDst ? 'selected' : ''}>${p.name} · MAC …${p.mac}</option>`).join('')}</select></div>
              <button type="button" class="btn btn-primary" data-mac-send>${icon('arrow-right', 15)} Gönder</button>
              <button type="button" class="btn-ghost" data-mac-clear title="Yaşlanma (aging)">${icon('refresh', 14)} Temizle</button>
            </div>
            <p class="lab-note" style="margin-top:9px">İpucu: Önce <strong>PC-A → PC-B</strong> gönder (tablo boşken hedef bilinmez → flood + öğrenme). Sonra aynı çerçeveyi tekrar gönder → artık tek porta iletilir! Farklı hedeflerle tabloyu büyüt.</p>
          </div>
          <div class="switch-stage">${macSvg()}</div>
          <div class="lab-panel solid" style="margin-top:12px">
            <h4>Olay kaydı</h4>
            <div class="switch-log" data-mac-log></div>
          </div>
        </div>
        <div class="pj-side">
          <div class="lab-panel solid">
            <h4>MAC Adres Tablosu (CAM)</h4>
            <table class="mac-table">
              <thead><tr><th>MAC</th><th>Port</th><th>VLAN</th><th>Yaş</th></tr></thead>
              <tbody>
                ${
                  rows.length
                    ? rows
                        .map(([id, info]) => {
                          const pc = PCS.find((p) => p.id === id);
                          return `<tr><td>00:1A:2B:00:00:${pc.mac}</td><td>${info.port}</td><td><span class="vlan-tag v${pc.vlan}">${pc.vlan}</span></td><td>${info.age} sn</td></tr>`;
                        })
                        .join('')
                    : `<tr><td colspan="4" class="empty-row">Tablo boş — ilk çerçeveyi gönder!</td></tr>`
                }
              </tbody>
            </table>
          </div>
          <div class="lab-panel accent">
            <h4>Nasıl çalışıyor?</h4>
            <p style="font-size:12.5px;color:var(--lab-muted);line-height:1.62">1) Switch gelen çerçevenin <strong>kaynak MAC</strong>’ini ve portunu öğrenir.<br>2) <strong>Hedef MAC</strong> tabloda varsa yalnızca o porta iletir.<br>3) Yoksa aynı VLAN’deki tüm portlara <strong>flood</strong> eder. Hedef cevap verince switch onun MAC’ini de öğrenir.<br>4) Uzun süre konuşmayan kayıtlar yaşlanınca silinir (Temizle).</p>
          </div>
        </div>
      </div>`;
      paintMacLog();
      bindMac();
    }

    function paintMacLog() {
      const el = $('[data-mac-log]');
      if (!el) return;
      el.innerHTML = macLog.length
        ? macLog.map((l) => `<div class="log-line ${l.type}"><span>${esc(l.text)}</span></div>`).join('')
        : `<div class="log-line"><span>Henüz çerçeve gönderilmedi. Bir kaynak ve hedef seçip “Gönder”e basın.</span></div>`;
    }

    function bindMac() {
      $('[data-mac-src]')?.addEventListener('change', (e) => (macSrc = e.target.value));
      $('[data-mac-dst]')?.addEventListener('change', (e) => (macDst = e.target.value));
      $('[data-mac-send]')?.addEventListener('click', () => {
        const src = PCS.find((p) => p.id === macSrc);
        const dst = PCS.find((p) => p.id === macDst);
        if (src.id === dst.id) {
          macLog = [{ type: '', text: `${src.name} kendine çerçeve gönderdi; switch çerçeveyi filtreler (aynı port).` }, ...macLog].slice(0, 8);
          macHighlight = { active: [src.id], flooded: [], packet: null, known: false };
          renderMac();
          return;
        }
        const entries = [];
        const known = macTable.get(dst.id);
        macTable.set(src.id, { port: src.port, age: 0 });
        entries.push({ type: 'learn', text: `ÖĞREN: ${src.name} → ${src.port} · kaynak MAC ${MAC_FULL(src.mac)} tabloya yazıldı.` });
        if (known) {
          entries.push({ type: 'fwd', text: `İLET: Hedef ${MAC_FULL(dst.mac)} tabloda ${known.port} portunda. Çerçeve YALNIZCA ${dst.name}’e iletildi.` });
          did.forward = true;
          macHighlight = { active: [src.id, dst.id], flooded: [], packet: { kind: 'unicast', from: src.id, to: dst.id }, known: true };
        } else {
          entries.push({ type: 'flood', text: `FLOOD: Hedef ${MAC_FULL(dst.mac)} tabloda yok. Çerçeve VLAN ${src.vlan}’deki tüm portlara (giriş hariç) yayıldı.` });
          entries.push({ type: 'learn', text: `YANIT: ${dst.name} cevap verdi; switch onun MAC’ini ${dst.port} portunda öğrendi.` });
          macTable.set(dst.id, { port: dst.port, age: 0 });
          did.flood = true;
          macHighlight = { active: ['flood'], flooded: PCS.filter((p) => p.vlan === src.vlan && p.id !== src.id).map((p) => p.id), packet: { kind: 'flood', from: src.id, to: PCS.filter((p) => p.vlan === src.vlan && p.id !== src.id).map((p) => p.id) } };
        }
        macLog = [...entries.reverse(), ...macLog].slice(0, 10);
        checkDone();
        renderMac();
      });
      $('[data-mac-clear]')?.addEventListener('click', () => {
        macTable.clear();
        macLog = [{ type: '', text: 'MAC tablosu temizlendi (yaşlanma / aging simülasyonu).' }];
        macHighlight = { active: [], flooded: [], packet: null, known: false };
        checkDone();
        renderMac();
      });
    }

    /* ------------------------------------------------------------ VLAN sekmesi */
    function vlanSimulate(srcId, dstId) {
      const src = PCS.find((p) => p.id === srcId);
      const dst = PCS.find((p) => p.id === dstId);
      if (src.id === dst.id) return { ok: false, reason: 'self', src, dst, logs: ['Kaynak ve hedef aynı cihaz; çerçeve switch’e girmez.'] };
      const sameVlan = src.vlan === dst.vlan;
      const crossSw = src.sw !== dst.sw;
      const logs = [];
      logs.push(`${src.name} (${src.port}, VLAN ${src.vlan}) çerçeveyi etiketsiz gönderir. SW${src.sw} giriş portunda VLAN ${src.vlan} ile etiketler.`);
      if (crossSw) {
        logs.push(`SW1 → SW2 trunk: çerçeve 802.1Q etiketiyle taşınır: [Hedef MAC][Kaynak MAC][TPID 0x8100 · VID ${src.vlan}][EtherType][Veri][FCS].`);
        logs.push(`SW2 trunk’tan alır, 802.1Q etiketini çıkarır ve VLAN ${src.vlan} üyeliğine bakar.`);
      }
      if (sameVlan) {
        logs.push(`Hedef ${dst.name} VLAN ${src.vlan}’de! Çerçeve access portundan etiketsiz olarak ${dst.name}’e teslim edilir.`);
      } else {
        logs.push(`Hedef ${dst.name} VLAN ${dst.vlan}’de; kaynak VLAN ${src.vlan}. L2 switch VLAN’lar arasında çerçeve iletmez — çerçeve DÜŞÜRÜLÜR. VLAN’lar arası iletişim için L3 yönlendirme (SVI veya router-on-a-stick) gerekir.`);
      }
      return { ok: sameVlan, src, dst, sameVlan, crossSw, logs };
    }

    function vlanSvg() {
      const r = vlanResult;
      const active = new Set();
      const doneLinks = new Set();
      if (r) {
        active.add(r.src.id);
        if (r.ok) active.add(r.dst.id);
        doneLinks.add(`src-${r.src.id}`);
        if (r.src.sw !== r.dst.sw) doneLinks.add('trunk');
        if (r.ok) doneLinks.add(`dst-${r.dst.id}`);
      }
      const trunkActive = doneLinks.has('trunk');
      const pcNodes = PCS.map((pc) => pcBox(pc, active.has(pc.id), true)).join('');
      const pcLink = (pc) => {
        const swX = pc.sw === 1 ? 248 : 512;
        const d = `M${pc.x} ${pc.y - 21} C${pc.x} ${pc.y - 58}, ${swX} 150, ${swX} 126`;
        const on = doneLinks.has(`src-${pc.id}`) || doneLinks.has(`dst-${pc.id}`);
        return `<path d="${d}" class="nd-link ${on ? 'active' : ''}"/>`;
      };
      const links = PCS.map(pcLink).join('');
      const trunkCls = trunkActive ? (r?.ok ? 'active' : 'drop') : '';
      const tag = trunkActive ? `<g><rect x="324" y="70" width="152" height="24" rx="7" fill="${r?.ok ? '#ffd28a' : '#ff8577'}"/><text x="400" y="86" text-anchor="middle" style="fill:#0c1626;font-size:9px;font-weight:700;font-family:'JetBrains Mono Variable',monospace">802.1Q · VID ${r?.src.vlan}</text></g>` : `<text x="380" y="78" text-anchor="middle" class="zone-label">TRUNK · 802.1Q ETİKETLİ</text>`;
      const packet = r && r.ok ? `<g class="pkt" style="transform:translate(${r.dst.x}px,${r.dst.y - 30}px)"><circle r="6" fill="#3fe0c4"/></g>` : r && !r.ok ? `<g class="pkt" style="transform:translate(380px,100px)"><circle r="6" fill="#ff8577"/></g>` : '';
      return `<svg class="net-svg" viewBox="0 0 760 236" role="img" aria-label="İki switch ve VLAN topolojisi">
        ${links}
        <path d="M306 96 H454" class="nd-link ${trunkActive ? 'active' : ''}" stroke-dasharray="${trunkActive ? '0' : '5 5'}"/>
        ${trunkCls}
        ${swBox(248, 98, 'SW1')}
        ${swBox(512, 98, 'SW2')}
        ${pcNodes}${tag}${packet}
      </svg>`;
    }

    function renderVlan(mark = false) {
      const r = vlanResult;
      content.innerHTML = `<div class="switch-wrap">
        <div>
          <div class="lab-panel" style="margin-bottom:12px">
            <h4>VLAN’ler arası çerçeve gönder</h4>
            <div class="lab-controls">
              <div class="field grow"><span>Kaynak</span><select class="select" data-vlan-src>${PCS.map((p) => `<option value="${p.id}" ${p.id === vlanSrc ? 'selected' : ''}>${p.name} · VLAN ${p.vlan} · SW${p.sw}</option>`).join('')}</select></div>
              <div class="field grow"><span>Hedef</span><select class="select" data-vlan-dst>${PCS.map((p) => `<option value="${p.id}" ${p.id === vlanDst ? 'selected' : ''}>${p.name} · VLAN ${p.vlan} · SW${p.sw}</option>`).join('')}</select></div>
              <button type="button" class="btn btn-primary" data-vlan-send>${icon('arrow-right', 15)} Gönder</button>
            </div>
            <div class="lab-controls" style="margin-top:9px">
              <button type="button" class="btn-ghost sm" data-vlan-preset="same">Aynı VLAN: PC-A → PC-B</button>
              <button type="button" class="btn-ghost sm" data-vlan-preset="cross">Farklı VLAN: PC-A → PC-D</button>
              <button type="button" class="btn-ghost sm" data-vlan-preset="local">Yerel VLAN: PC-A → PC-C (farklı VLAN, aynı switch)</button>
            </div>
          </div>
          <div class="switch-stage">${vlanSvg()}</div>
          <div class="lab-panel solid" style="margin-top:12px">
            <h4>Çerçeve görünümü</h4>
            ${
              r
                ? `<div class="frame-view">
                    <span class="frame-part dst">Hedef MAC</span>
                    <span class="frame-part src">Kaynak MAC</span>
                    ${r.crossSw ? `<span class="frame-part tagp">802.1Q · VID ${r.src.vlan}</span>` : ''}
                    <span class="frame-part type">EtherType 0x0800</span>
                    <span class="frame-part payload">IP paketi</span>
                    <span class="frame-part fcs">FCS</span>
                  </div>
                  <p class="lab-note" style="margin-top:8px">${r.crossSw ? `Trunk üzerinde 4 baytlık 802.1Q etiketi eklendi (VID ${r.src.vlan}). Access portunda etiket çıkarılır.` : 'Kaynak ve hedef aynı switch’te; trunk’a hiç çıkmadı, etiket eklenmedi.'}</p>`
                : `<p class="lab-note">Henüz çerçeve gönderilmedi. Bir senaryo seçip “Gönder”e basın; trunk’tan geçerken eklenen 802.1Q etiketini burada göreceksiniz.</p>`
            }
          </div>
        </div>
        <div class="pj-side">
          <div class="lab-panel accent">
            <h4>VLAN kuralları</h4>
            <p style="font-size:12.5px;line-height:1.62;color:var(--lab-muted)">• Access port tek VLAN’e aittir; uç cihazla etiketsiz konuşur.<br>• Trunk port 802.1Q etiketiyle birden fazla VLAN taşır.<br>• Aynı VLAN’deki cihazlar switch’ler arası trunk üzerinden konuşabilir.<br>• Farklı VLAN’ler L2’de birbirinden izole kalır; iletişim için router veya L3 switch SVI gerekir.</p>
          </div>
          <div class="lab-panel solid">
            <h4>Olay kaydı</h4>
            <div class="switch-log" data-vlan-log></div>
          </div>
        </div>
      </div>`;
      paintVlanLog();
      if (mark) {
        if (r.ok && r.crossSw) did.tag = true;
        if (!r.ok) did.drop = true;
        checkDone();
      }
      bindVlan();
    }

    function paintVlanLog() {
      const el = $('[data-vlan-log]');
      if (!el) return;
      if (!vlanResult) {
        el.innerHTML = `<div class="log-line"><span>Senaryo seçin: aynı VLAN’de trunk üzerinden teslim mi, yoksa farklı VLAN’de düşme mi?</span></div>`;
        return;
      }
      el.innerHTML = vlanResult.logs
        .map((line, i) => {
          const type = vlanResult.ok ? (i === vlanResult.logs.length - 1 ? 'fwd' : i === 0 ? 'learn' : 'tag') : i === vlanResult.logs.length - 1 ? 'drop' : 'tag';
          return `<div class="log-line ${type}"><span>${esc(line)}</span></div>`;
        })
        .join('');
    }

    function bindVlan() {
      $('[data-vlan-src]')?.addEventListener('change', (e) => (vlanSrc = e.target.value));
      $('[data-vlan-dst]')?.addEventListener('change', (e) => (vlanDst = e.target.value));
      $('[data-vlan-send]')?.addEventListener('click', () => {
        vlanResult = vlanSimulate(vlanSrc, vlanDst);
        renderVlan(true);
        if (!vlanResult.ok && vlanResult.reason !== 'self') ctx.toast('Farklı VLAN: çerçeve L2’de düştü. Yönlendirme gerekli.');
      });
      root.querySelectorAll('[data-vlan-preset]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const k = btn.dataset.vlanPreset;
          if (k === 'same') { vlanSrc = 'A'; vlanDst = 'B'; }
          if (k === 'cross') { vlanSrc = 'A'; vlanDst = 'D'; }
          if (k === 'local') { vlanSrc = 'A'; vlanDst = 'C'; }
          const s = $('[data-vlan-src]');
          const d = $('[data-vlan-dst]');
          if (s) s.value = vlanSrc;
          if (d) d.value = vlanDst;
          vlanResult = vlanSimulate(vlanSrc, vlanDst);
          renderVlan(true);
        });
      });
    }

    function render() {
      root.querySelectorAll('[data-tab]').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
      if (tab === 'mac') renderMac();
      else renderVlan(false);
    }

    root.addEventListener('click', (e) => {
      const tabBtn = e.target.closest('[data-tab]');
      if (tabBtn) {
        tab = tabBtn.dataset.tab;
        render();
      }
    });

    if (ctx.isDone()) {
      Object.keys(did).forEach((k) => (did[k] = true));
      setLabStatus(root, 'Tamamlandı', true);
    } else {
      setLabStatus(root, '4 görevden 0 tamam', false);
    }
    renderMissions();
    render();
  },
};
