import { icon } from '../ui/icons.js';
import { escapeHtml as esc } from '../ui/utils.js';
import { labHeader, setLabStatus, markDone } from './shared.js';
import { parseIPv4, ipToInt, prefixToMaskInt } from './shared.js';

const TABLE = [
  { code: 'S*', proto: 'Statik varsayılan', prefix: 0, net: '0.0.0.0', ad: 1, metric: 0, via: '203.0.113.1', iface: 'Gi0/0', kind: 'default' },
  { code: 'C', proto: 'Connected', prefix: 24, net: '10.20.10.0', ad: 0, metric: 0, via: 'Doğrudan bağlı', iface: 'Gi0/1', kind: 'connected' },
  { code: 'S', proto: 'Statik', prefix: 24, net: '10.20.30.0', ad: 1, metric: 0, via: '10.20.10.9', iface: 'Gi0/1', kind: 'static' },
  { code: 'S', proto: 'Statik', prefix: 25, net: '10.20.30.128', ad: 1, metric: 0, via: '10.20.10.9', iface: 'Gi0/1', kind: 'static' },
  { code: 'O', proto: 'OSPF', prefix: 8, net: '10.0.0.0', ad: 110, metric: 20, via: '10.20.10.2', iface: 'Gi0/1', kind: 'ospf' },
  { code: 'O', proto: 'OSPF', prefix: 16, net: '10.20.0.0', ad: 110, metric: 10, via: '10.20.10.2', iface: 'Gi0/1', kind: 'ospf' },
  { code: 'O', proto: 'OSPF', prefix: 24, net: '10.20.20.0', ad: 110, metric: 2, via: '10.20.10.2', iface: 'Gi0/1', kind: 'ospf' },
  { code: 'O', proto: 'OSPF', prefix: 24, net: '10.20.99.0', ad: 110, metric: 5, via: '10.20.10.2', iface: 'Gi0/1', kind: 'ospf' },
  { code: 'S', proto: 'Statik', prefix: 25, net: '10.20.99.128', ad: 1, metric: 0, via: '10.20.10.9', iface: 'Gi0/1', kind: 'static' },
  { code: 'O', proto: 'OSPF', prefix: 16, net: '10.30.0.0', ad: 110, metric: 30, via: '10.20.10.2', iface: 'Gi0/1', kind: 'ospf' },
  { code: 'D', proto: 'EIGRP', prefix: 24, net: '10.30.5.0', ad: 90, metric: 3072, via: '10.20.10.5', iface: 'Gi0/1', kind: 'eigrp' },
  { code: 'C', proto: 'Connected', prefix: 24, net: '192.168.1.0', ad: 0, metric: 0, via: 'Doğrudan bağlı', iface: 'Gi0/2', kind: 'connected' },
].map((r) => ({ ...r, netInt: ipToInt(parseIPv4(r.net)), maskInt: prefixToMaskInt(r.prefix) }));

const QUICK_TARGETS = ['10.20.99.200', '10.20.99.50', '10.20.30.200', '10.30.5.77', '192.168.1.42', '8.8.8.8'];

const PATH_ROUTERS = [
  { id: 'r1', name: 'R1', x: 220, y: 112, lines: ['10.10.1.0/24 → Gi0/1', '10.0.0.0/30 → Gi0/0', '172.16.5.0/24 → 10.0.0.2'], note: 'Doğrudan rota: 172.16.5.0/24 via 10.0.0.2' },
  { id: 'r2', name: 'R2', x: 385, y: 112, lines: ['10.0.0.0/30 → Gi0/0', '10.0.1.0/30 → Gi0/1', '172.16.5.0/24 → 10.0.1.2'], note: '172.16.5.0/24 via 10.0.1.2 (R3)' },
  { id: 'r3', name: 'R3', x: 550, y: 112, lines: ['10.0.1.0/30 → Gi0/0', '172.16.5.0/24 → Gi0/1'], note: 'Connected: 172.16.5.0/24 → Gi0/1' },
];

function pathSvg(nodes, activeIndex, packetIndex, dropped = false) {
  const links = [];
  for (let i = 0; i < nodes.length - 1; i += 1) {
    const a = nodes[i];
    const b = nodes[i + 1];
    links.push(`<path d="M${a.x + 50} ${a.y} H${b.x - 50}" class="nd-link ${i < activeIndex ? 'active' : ''}"/>`);
  }
  const boxes = nodes
    .map((n, i) => {
      const active = i === activeIndex;
      const label = n.title;
      return `<g>
        <rect x="${n.x - 50}" y="${n.y - 27}" width="100" height="54" rx="12" class="nd-box ${active ? 'active' : ''}"/>
        <text x="${n.x}" y="${n.y - 4}" text-anchor="middle" class="nd-title">${esc(label)}</text>
        <text x="${n.x}" y="${n.y + 11}" text-anchor="middle" class="nd-sub">${esc(n.sub)}</text>
      </g>`;
    })
    .join('');
  const p = nodes[packetIndex] || nodes[0];
  const packet = dropped
    ? `<g style="transform:translate(${p.x}px,${p.y - 32}px)"><circle r="6" fill="#ff8577"/><path d="M-5 -5 L5 5 M5 -5 L-5 5" stroke="#fff" stroke-width="2" stroke-linecap="round"/></g>`
    : `<g class="pkt" style="transform:translate(${p.x}px,${p.y - 34}px)"><circle r="6" fill="#ff8d66"/><circle r="11" fill="none" stroke="rgba(255,141,102,.45)" stroke-width="1.4"/></g>`;
  return `<svg class="net-svg" viewBox="0 0 760 190" role="img" aria-label="PC'den sunucuya yönlendirme yolu">${links.join('')}${boxes}${packet}</svg>`;
}

export default {
  id: 'yol-bulucu',
  num: '05',
  title: 'Yönlendirme Masası',
  short: 'Yönlendirme Masası',
  desc: 'Hedef IP yazın; yönlendirme tablosunda hangi rotaların eşleştiğini ve en uzun ön ekin neden kazandığını görün. Ardından paketin router’lar arasındaki yolculuğunu ve TTL’yi izleyin.',
  category: 'Yönlendirme',
  chapters: ['ch05'],
  minutes: 12,
  difficulty: 'Orta',
  accent: '#d9562c',
  icon: 'route',
  mount(root, ctx) {
    let tab = 'lpm';
    let target = '10.20.99.200';
    let lookup = null;
    const routeTasks = { lpm: false, path: false };

    // Path state
    const nodes = [
      { id: 'pc', title: 'PC-A', sub: '10.10.1.10', x: 74, y: 112 },
      ...PATH_ROUTERS.map((r) => ({ ...r, sub: 'Router' })),
      { id: 'srv', title: 'Sunucu', sub: '172.16.5.80', x: 684, y: 112 },
    ];
    let pathDest = '172.16.5.80';
    let packetIndex = 0; // current node where the packet is being processed
    let ttl = 64;
    let pathLog = [];
    let pathDone = false;
    let pathDropped = false;
    let pathHopCount = 0;

    root.innerHTML = `<div class="lab-shell">
      ${labHeader('LAB 05', 'Yönlendirme Masası · Katman 3')}
      <div class="lab-body">
        <div class="lab-intro">
          <h2>Router’ın karar anını izle</h2>
          <p>“LPM Laboratuvarı”nda hedef IP’yi yazın; tabloda eşleşen rotaları ve kazananı görün. “Yol İzleme”de paketin her router’da TTL’sini nasıl azalttığını ve yönlendirme tablosuna göre hangi yola saptığını adım adım takip edin.</p>
        </div>
        <ul class="lab-missions" data-missions style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));margin-bottom:14px"></ul>
        <div class="lab-tabs" role="tablist">
          <button type="button" class="lab-tab active" data-tab="lpm">LPM Laboratuvarı</button>
          <button type="button" class="lab-tab" data-tab="path">Yol İzleme</button>
        </div>
        <div data-content></div>
      </div>
    </div>`;
    const $ = (s) => root.querySelector(s);
    const content = $('[data-content]');

    function renderMissions() {
      const defs = [
        ['lpm', 'Bir hedef için en iyi rotayı bul'],
        ['path', 'Bir paketi hedefe kadar izle'],
      ];
      $('[data-missions]').innerHTML = defs.map(([id, label]) => `<li class="lab-mission ${routeTasks[id] ? 'done' : ''}"><span class="box">${routeTasks[id] ? '✓' : ''}</span><span>${label}</span></li>`).join('');
    }

    function checkDone() {
      renderMissions();
      const done = Object.values(routeTasks).filter(Boolean).length;
      if (done === 2) {
        setLabStatus(root, 'Tamamlandı', true);
        markDone(root, ctx, 'Yönlendirme Masası tamamlandı: LPM ve hop-by-hop yönlendirmeyi çözdün.');
      } else {
        setLabStatus(root, `${done} / 2 görev`, false);
      }
    }

    /* ------------------------------------------------------------ LPM */
    function evaluate(ipStr) {
      const parts = parseIPv4(ipStr);
      if (!parts) return null;
      const ipInt = ipToInt(parts);
      const matches = TABLE.map((r, idx) => ({ ...r, idx, match: (ipInt & r.maskInt) >>> 0 === r.netInt }));
      const matched = matches.filter((r) => r.match).sort((a, b) => b.prefix - a.prefix || a.ad - b.ad || a.metric - b.metric);
      const winner = matched[0] || null;
      return { ipStr, parts, ipInt, matches, matched, winner };
    }

    function lpmHtml() {
      const res = lookup;
      const matchSet = new Set(res ? res.matched.map((r) => r.idx) : []);
      const winIdx = res?.winner?.idx;
      const rows = TABLE.map((r, idx) => {
        const isMatch = matchSet.has(idx);
        const isWin = idx === winIdx;
        return `<tr class="${isWin ? 'winner' : isMatch ? 'match' : ''}">
          <td><span class="route-badge ${r.kind}">${r.code}</span></td>
          <td>${r.net}/${r.prefix}</td>
          <td>${r.via}${r.via !== 'Doğrudan bağlı' ? '' : ''}</td>
          <td>${r.iface}</td>
          <td>[${r.ad}/${r.metric}]</td>
          <td>${isWin ? '✓ KAZANAN' : isMatch ? 'eşleşti' : '—'}</td>
        </tr>`;
      }).join('');
      let side = `<div class="lab-panel accent"><h4>Sonuç</h4><p style="font-size:12.5px;color:var(--lab-muted)">Bir hedef IP yazıp “Rotayı Bul”a basın veya hazır hedeflerden birini seçin. Tabloda eşleşen tüm rotalar yeşil, kazanan turuncu işaretlenir.</p></div>`;
      if (res?.winner) {
        const w = res.winner;
        const others = res.matched.slice(1).map((r) => `${r.net}/${r.prefix} (${r.proto}, AD ${r.ad})`).join(', ');
        side = `<div class="lab-panel accent">
            <h4>Kazanan rota · ${res.ipStr}</h4>
            <div class="big" style="font-family:var(--font-mono);font-size:22px;font-weight:600;color:#fff;line-height:1.25">${w.net}/${w.prefix}</div>
            <div class="kv-list" style="margin-top:9px">
              <div class="kv-row"><span>Next-hop</span><b>${w.via}</b></div>
              <div class="kv-row"><span>Çıkış arayüzü</span><b>${w.iface}</b></div>
              <div class="kv-row"><span>Kaynak / AD / metrik</span><b>${w.proto} · [${w.ad}/${w.metric}]</b></div>
              <div class="kv-row"><span>Eşleşen ön ek</span><b>/${w.prefix} (${w.prefix} bit)</b></div>
              <div class="kv-row"><span>Toplam eşleşen rota</span><b>${res.matched.length}</b></div>
            </div>
            <div class="lab-divider"></div>
            <p style="font-size:12.4px;line-height:1.6;color:var(--lab-muted);margin:0">${res.matched.length > 1 ? `Eşleşen diğer rotalar: ${esc(others)}. En uzun ön ek /${w.prefix} olduğu için diğerlerini yener.` : 'Bu hedefe eşleşen tek rota bu (varsayılan rota dahil).'} ${w.prefix === 0 ? 'Hiçbir özel rota uymadığı için varsayılan rota (gateway of last resort) devreye girdi.' : ''}</p>
          </div>`;
      } else if (res) {
        side = `<div class="lab-panel accent"><h4>Sonuç</h4><p style="font-size:12.5px;color:var(--lab-muted)">Bu hedef için eşleşen rota bulunamadı.</p></div>`;
      }
      return `<div class="lab-grid sidebar-right">
        <div class="lab-panel solid">
          <div class="lab-controls" style="margin-bottom:11px">
            <div class="field grow"><span>Hedef IP adresi</span><input class="input ${lookup && !lookup.parts ? 'invalid' : ''}" data-target value="${esc(target)}" placeholder="10.20.99.200" inputmode="decimal" autocomplete="off" /></div>
            <button type="button" class="btn btn-primary" data-lookup>${icon('route', 15)} Rotayı Bul</button>
          </div>
          <div class="quick-prefixes" style="margin:0 0 12px">
            ${QUICK_TARGETS.map((t) => `<button type="button" class="quick-prefix ${lookup && lookup.ipStr === t ? 'active' : ''}" data-target-quick="${t}">${t}</button>`).join('')}
          </div>
          ${!parseIPv4(target) ? `<div class="lab-feedback is-bad" style="margin-bottom:11px">Geçerli bir IPv4 adresi girin (ör. 10.20.99.200).</div>` : ''}
          <div style="overflow-x:auto">
            <table class="route-table">
              <thead><tr><th>Kod</th><th>Hedef ön ek</th><th>Next-hop / Arayüz</th><th>Çıkış</th><th>[AD/Metrik]</th><th>Durum</th></tr></thead>
              <tbody>${rows}</tbody>
            </table>
          </div>
          <div class="lab-feedback is-info" style="margin-top:11px"><strong>Kural sırası:</strong> 1) En uzun ön ek (LPM) → 2) En düşük AD → 3) En düşük metrik → 4) ECMP. AD yalnızca aynı ön ek uzunluğundaki rotalar arasında karşılaştırılır; bu yüzden /25 statik rota, /24 OSPF rotasını ön ek uzunluğuyla yener.</div>
        </div>
        <div class="pj-side">${side}
          <div class="lab-panel solid">
            <h4>Hazır hedefleri dene</h4>
            <p class="lab-note" style="line-height:1.65"><strong>10.20.99.200</strong> → /24 OSPF ve /25 statik eşleşir; /25 kazanır.<br><strong>10.20.99.50</strong> → /25 kapsamına girmez; /24 OSPF kazanır.<br><strong>10.20.30.200</strong> → /25 statik kazanır.<br><strong>10.30.5.77</strong> → /24 EIGRP, /16 OSPF’yi yener.<br><strong>8.8.8.8</strong> → yalnızca /0 varsayılan rota uyar.</p>
          </div>
        </div>
      </div>`;
    }

    function bindLpm() {
      const run = (val, mark = true) => {
        target = val.trim();
        const input = $('[data-target]');
        if (input) input.value = target;
        lookup = evaluate(target);
        if (lookup?.winner && mark && !routeTasks.lpm) {
          routeTasks.lpm = true;
          checkDone();
        }
        renderLpm(false);
        if (lookup && !lookup.winner) ctx.toast('Bu hedef için rota bulunamadı.');
      };
      $('[data-lookup]')?.addEventListener('click', () => run($('[data-target]').value, true));
      $('[data-target]')?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') run(e.target.value, true);
      });
      root.querySelectorAll('[data-target-quick]').forEach((btn) => {
        btn.addEventListener('click', () => run(btn.dataset.targetQuick, true));
      });
    }

    function renderLpm(mark = false) {
      if (!lookup) lookup = evaluate(target);
      content.innerHTML = lpmHtml();
      bindLpm();
    }

    /* ------------------------------------------------------------ Yol izleme */
    function resetPath(dest, mark = false) {
      pathDest = dest;
      packetIndex = 0;
      ttl = 64;
      pathDone = false;
      pathDropped = false;
      pathHopCount = 0;
      pathLog = [{ type: 'learn', text: `PC-A (10.10.1.10) → ${dest} için paket oluşturuldu. Varsayılan ağ geçidi 10.10.1.1 (R1), TTL=64.` }];
      renderPath();
      if (mark) {
        // görev, hedefe ulaşınca tamamlanır
      }
    }

    function advancePath() {
      if (pathDone || pathDropped) return;
      const dest = pathDest;
      // node indices: 0 PC, 1 R1, 2 R2, 3 R3, 4 Server
      if (packetIndex === 0) {
        packetIndex = 1;
        pathHopCount += 1;
        pathLog.unshift({ type: 'learn', text: `PC-A paketi R1’e gönderdi (çerçevede hedef MAC = R1). R1 paketi aldı, TTL 64 → 63 olacak.` });
        // check reachability at R1: R1 has route for 172.16.5.0/24; for 10.99.99.99 uses default via R2
        renderPath();
        return;
      }
      if (packetIndex === 1) {
        ttl = 63;
        pathLog.unshift({ type: 'fwd', text: `R1: TTL 64 → 63. Hedef ${dest}. ${dest.startsWith('172.16.5.') ? '172.16.5.0/24 rotası → next-hop 10.0.0.2 (R2).' : 'Özel rota yok; varsayılan rota 0.0.0.0/0 → 10.0.0.2 (R2).'}` });
        packetIndex = 2;
        pathHopCount += 1;
        renderPath();
        return;
      }
      if (packetIndex === 2) {
        ttl = 62;
        if (dest.startsWith('172.16.5.')) {
          pathLog.unshift({ type: 'fwd', text: 'R2: TTL 63 → 62. 172.16.5.0/24 rotası → next-hop 10.0.1.2 (R3). Yeni L2 başlığı, aynı IP paketi.' });
          packetIndex = 3;
          pathHopCount += 1;
          renderPath();
        } else {
          pathDropped = true;
          pathDone = true;
          ttl = 0;
          pathLog.unshift({ type: 'drop', text: `R2: TTL 63 → 62. ${dest} için yönlendirme tablosunda eşleşen rota yok (varsayılan rota da tanımlı değil). Paket DÜŞÜRÜLDÜ; PC-A’ya ICMP “Destination Network Unreachable” döner.` });
          routeTasks.path = true;
          checkDone();
          renderPath();
        }
        return;
      }
      if (packetIndex === 3) {
        ttl = 61;
        pathLog.unshift({ type: 'fwd', text: 'R3: TTL 62 → 61. 172.16.5.0/24 connected rota → Gi0/1. Sunucu 172.16.5.80’in MAC’i ARP ile çözülür.' });
        packetIndex = 4;
        pathHopCount += 1;
        renderPath();
        return;
      }
      if (packetIndex === 4) {
        pathDone = true;
        pathLog.unshift({ type: 'fwd', text: 'Sunucu paketi aldı: hedef IP kendisi, hedef port 443 açık. HTTP yanıtı ters yönde döner. Toplam 3 router atlandı, TTL 64 → 61.' });
        routeTasks.path = true;
        checkDone();
        renderPath();
      }
    }

    function renderPath() {
      const isUnreach = !pathDest.startsWith('172.16.5.');
      const activeIdx = pathDropped ? 2 : packetIndex;
      const logHtml = pathLog.map((l) => `<div class="log-line ${l.type}"><span>${esc(l.text)}</span></div>`).join('');
      content.innerHTML = `<div class="lab-grid sidebar-right">
        <div>
          <div class="lab-panel" style="margin-bottom:12px">
            <div class="lab-controls">
              <div class="field grow"><span>Hedef seç</span><select class="select" data-path-dest>
                <option value="172.16.5.80" ${pathDest === '172.16.5.80' ? 'selected' : ''}>172.16.5.80 · Web sunucusu (ulaşılabilir)</option>
                <option value="10.99.99.99" ${pathDest === '10.99.99.99' ? 'selected' : ''}>10.99.99.99 · Ulaşılamayan hedef (rota yok)</option>
              </select></div>
              <button type="button" class="btn btn-primary" data-path-next ${pathDone || pathDropped ? 'disabled' : ''}>${icon('arrow-right', 15)} ${packetIndex === 0 ? 'Yolculuğu başlat' : 'Sonraki atlama'}</button>
              <button type="button" class="btn-ghost" data-path-reset>${icon('refresh', 14)} Baştan</button>
            </div>
          </div>
          <div class="switch-stage">${pathSvg(nodes, activeIdx, activeIdx, pathDropped)}</div>
          <div class="hop-path" style="margin-top:12px">
            ${nodes
              .map(
                (n, i) =>
                  `<div class="hop-node ${i === activeIdx && !pathDone ? 'current' : ''}"><span>${n.id === 'pc' || n.id === 'srv' ? 'Uç' : 'Atlatma'}</span><b>${esc(n.title)}${i > 0 && i < 4 ? ` · TTL ${pathDropped && i >= 2 ? 62 : 64 - i}` : ''}</b></div>${i < nodes.length - 1 ? '<span class="hop-arrow">→</span>' : ''}`,
              )
              .join('')}
          </div>
          <div class="lab-panel solid" style="margin-top:12px">
            <h4>TTL sayacı</h4>
            <div class="lab-controls" style="align-items:center;justify-content:space-between">
              <div class="ttl-visual">${Array.from({ length: 16 }, (_, i) => `<span class="ttl-pip ${i < 16 - Math.max(0, 64 - ttl) / 4 ? '' : 'dead'}" style="opacity:${i < 16 - (64 - ttl) * 4 ? 1 : 0.15}"></span>`).join('')}</div>
              <span class="pill ${ttl < 64 ? 'orange' : ''}">TTL = ${ttl}</span>
            </div>
            <p class="lab-note" style="margin-top:8px">Her router paketi alınca TTL’yi 1 azaltır; 0 olursa paket düşer ve ICMP Time Exceeded döner. <code>traceroute</code> bu mekanizmayı kullanır. Switch’te TTL değişmez.</p>
          </div>
        </div>
        <div class="pj-side">
          ${
            pathDone || pathDropped
              ? `<div class="pj-done">${icon(pathDropped ? 'alert-triangle' : 'check-circle', 17)}<span><strong>${pathDropped ? 'Paket R2’de düştü.' : 'Hedefe ulaşıldı!'}</strong> ${pathDropped ? 'R2’de 10.99.99.99 için rota yok; paket sessizce yutulmaz, kaynağa ICMP hata mesajı döner.' : '3 router atlandı, TTL 64 → 61 oldu. IP adresleri hiç değişmedi; her atlamada yalnızca L2 başlığı yenilendi.'}</span></div>`
              : `<div class="lab-panel accent"><h4>Görev</h4><p style="font-size:12.5px;color:var(--lab-muted);line-height:1.6">“Yolculuğu başlat”a basıp paketi adım adım ilerlet. Her adımda router’ın hangi rotayı seçtiğini ve TTL’nin nasıl azaldığını oku. Sonra ulaşılamayan hedefi dene ve R2’de ne olduğunu gör.</p></div>`
          }
          <div class="lab-panel solid">
            <h4>Yönlendirme kaydı</h4>
            <div class="switch-log" style="max-height:360px">${logHtml}</div>
          </div>
          ${
            isUnreach && !pathDropped && packetIndex === 0
              ? `<div class="lab-panel"><h4>İpucu</h4><p class="lab-note">10.99.99.99 için R1’in varsayılan rotası vardır, ancak R2’de ne özel ne de varsayılan rota tanımlı. Paket R2’ye kadar gider ve orada düşer.</p></div>`
              : ''
          }
        </div>
      </div>`;

      $('[data-path-next]')?.addEventListener('click', advancePath);
      $('[data-path-reset]')?.addEventListener('click', () => resetPath(pathDest));
      $('[data-path-dest]')?.addEventListener('change', (e) => resetPath(e.target.value));
    }

    function renderPathTab() {
      if (!pathLog.length) resetPath(pathDest);
      else renderPath();
    }

    function render() {
      root.querySelectorAll('[data-tab]').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
      if (tab === 'lpm') renderLpm(false);
      else renderPathTab();
    }

    root.addEventListener('click', (e) => {
      const tabBtn = e.target.closest('[data-tab]');
      if (tabBtn) {
        tab = tabBtn.dataset.tab;
        render();
      }
    });

    if (ctx.isDone()) {
      routeTasks.lpm = true;
      routeTasks.path = true;
      setLabStatus(root, 'Tamamlandı', true);
    } else {
      setLabStatus(root, '2 görevden 0 tamam', false);
    }
    renderMissions();
    render();
  },
};
