import { icon } from '../ui/icons.js';
import { escapeHtml as esc } from '../ui/utils.js';
import { labHeader, setLabStatus, markDone } from './shared.js';
import { parseIPv4, ipToInt, prefixToMaskInt } from './shared.js';

let nextRuleId = 1;
const cloneRules = (arr) => arr.map((r) => ({ ...r, id: nextRuleId++ }));

const PRESETS = {
  guest: {
    label: 'Misafir Ağı İzolasyonu',
    goal: 'Misafir ağı (10.20.99.0/24) iç DNS sunucusu 10.20.10.5’e (UDP 53) ve İnternet’e (443) erişebilsin; iç dosya sunucusu 10.20.20.20’ye (SMB 445) erişemesin. İnternet’ten iç ağa erişim de kapalı kalmalı.',
    rules: [
      { action: 'deny', proto: 'ip', src: '10.20.99.0/24', dst: '10.20.0.0/16', port: 'any' },
      { action: 'allow', proto: 'udp', src: '10.20.99.0/24', dst: '10.20.10.5', port: '53' },
      { action: 'allow', proto: 'tcp', src: '10.20.99.0/24', dst: 'any', port: '443' },
      { action: 'allow', proto: 'ip', src: '10.20.99.0/24', dst: 'any', port: 'any' },
    ],
    tests: [
      { label: 'Misafir → iç DNS (UDP 53)', pkt: { src: '10.20.99.15', dst: '10.20.10.5', proto: 'udp', port: 53 }, expect: 'allow' },
      { label: 'Misafir → İnternet web (TCP 443)', pkt: { src: '10.20.99.15', dst: '203.0.113.80', proto: 'tcp', port: 443 }, expect: 'allow' },
      { label: 'Misafir → iç dosya sunucusu (TCP 445)', pkt: { src: '10.20.99.15', dst: '10.20.20.20', proto: 'tcp', port: 445 }, expect: 'deny' },
      { label: 'İnternet → iç web sunucusu (TCP 443)', pkt: { src: '203.0.113.50', dst: '10.20.20.20', proto: 'tcp', port: 443 }, expect: 'deny' },
    ],
  },
  dmz: {
    label: 'DMZ Web Sunucusu',
    goal: 'İnternet’ten yalnızca DMZ’deki web sunucusu 10.10.10.10’un 443 portuna erişilebilsin. İç ağ (10.20.0.0/16) İnternet’ten erişilemez kalsın; kullanıcılar (10.20.10.0/24) web sunucusuna erişebilsin. DMZ’deki diğer sunucular (10.10.10.11) 443’te dışarıya açık olmasın.',
    rules: [
      { action: 'deny', proto: 'ip', src: 'any', dst: '10.20.0.0/16', port: 'any' },
      { action: 'allow', proto: 'ip', src: '10.20.10.0/24', dst: 'any', port: 'any' },
    ],
    tests: [
      { label: 'İnternet → DMZ web (TCP 443)', pkt: { src: '203.0.113.50', dst: '10.10.10.10', proto: 'tcp', port: 443 }, expect: 'allow' },
      { label: 'İnternet → iç ağ RDP (TCP 3389)', pkt: { src: '203.0.113.50', dst: '10.20.20.20', proto: 'tcp', port: 3389 }, expect: 'deny' },
      { label: 'İnternet → iç ağ web (TCP 443)', pkt: { src: '203.0.113.50', dst: '10.20.20.20', proto: 'tcp', port: 443 }, expect: 'deny' },
      { label: 'İç kullanıcı → DMZ web (TCP 443)', pkt: { src: '10.20.10.25', dst: '10.10.10.10', proto: 'tcp', port: 443 }, expect: 'allow' },
      { label: 'İnternet → DMZ diğer sunucu (TCP 443)', pkt: { src: '203.0.113.50', dst: '10.10.10.11', proto: 'tcp', port: 443 }, expect: 'deny' },
    ],
  },
  mgmt: {
    label: 'Yönetim Erişimi',
    goal: 'Yönetim sunucusu 10.20.30.10’a yalnızca yönetim ağından (10.20.30.0/24) SSH (TCP 22) ile erişilebilsin. Kullanıcı ağı (10.20.10.0/24) ve İnternet SSH deneyemessin; yönetim ağından RDP (3389) gibi gereksiz portlar da kapalı olsun.',
    rules: [
      { action: 'deny', proto: 'tcp', src: 'any', dst: '10.20.30.10', port: '22' },
      { action: 'allow', proto: 'ip', src: '10.20.30.0/24', dst: 'any', port: 'any' },
    ],
    tests: [
      { label: 'Yönetim ağı → SSH (TCP 22)', pkt: { src: '10.20.30.25', dst: '10.20.30.10', proto: 'tcp', port: 22 }, expect: 'allow' },
      { label: 'Kullanıcı ağı → SSH (TCP 22)', pkt: { src: '10.20.10.25', dst: '10.20.30.10', proto: 'tcp', port: 22 }, expect: 'deny' },
      { label: 'İnternet → SSH (TCP 22)', pkt: { src: '203.0.113.50', dst: '10.20.30.10', proto: 'tcp', port: 22 }, expect: 'deny' },
      { label: 'Yönetim ağı → RDP (TCP 3389)', pkt: { src: '10.20.30.25', dst: '10.20.30.10', proto: 'tcp', port: 3389 }, expect: 'deny' },
    ],
  },
};

function parseSpec(str) {
  const s = String(str || '').trim().toLowerCase();
  if (s === 'any' || s === '*') return { any: true };
  const m = s.match(/^(\d{1,3}(?:\.\d{1,3}){3})(?:\/(\d{1,2}))?$/);
  if (!m) return null;
  const parts = parseIPv4(m[1]);
  if (!parts) return null;
  const prefix = m[2] === undefined ? 32 : Number(m[2]);
  if (!Number.isInteger(prefix) || prefix < 0 || prefix > 32) return null;
  const maskInt = prefixToMaskInt(prefix);
  return { any: false, netInt: ((ipToInt(parts) & maskInt) >>> 0), maskInt, prefix };
}

function specMatches(spec, ipStr) {
  const parts = parseIPv4(ipStr);
  if (!parts) return false;
  if (spec.any) return true;
  return (((ipToInt(parts) & spec.maskInt) >>> 0) === spec.netInt);
}

function parsePort(str, proto) {
  if (proto === 'ip') return { any: true };
  const s = String(str || '').trim().toLowerCase();
  if (s === 'any' || s === '*') return { any: true };
  if (!/^\d{1,5}$/.test(s)) return null;
  const n = Number(s);
  if (n < 1 || n > 65535) return null;
  return { any: false, port: n };
}

function validateRules(rules) {
  const fieldErrors = {};
  const messages = [];
  rules.forEach((r, i) => {
    const err = {};
    if (!parseSpec(r.src)) {
      err.src = true;
      messages.push(`Kural ${i + 1}: kaynak adres geçersiz (“${r.src}”). “any”, tek IP (10.0.0.5) veya CIDR (10.0.0.0/24) yazın.`);
    }
    if (!parseSpec(r.dst)) {
      err.dst = true;
      messages.push(`Kural ${i + 1}: hedef adres geçersiz (“${r.dst}”). “any”, tek IP veya CIDR yazın.`);
    }
    if (!parsePort(r.port, r.proto)) {
      err.port = true;
      messages.push(`Kural ${i + 1}: port geçersiz (“${r.port}”). “any” veya 1–65535 arası bir sayı yazın.`);
    }
    if (Object.keys(err).length) fieldErrors[i] = err;
  });
  return { ok: messages.length === 0, fieldErrors, messages };
}

function evaluatePacket(rules, pkt) {
  const srcSpecs = rules.map((r) => parseSpec(r.src));
  const dstSpecs = rules.map((r) => parseSpec(r.dst));
  const portSpecs = rules.map((r) => parsePort(r.port, r.proto));
  const trace = [];
  for (let i = 0; i < rules.length; i += 1) {
    const r = rules[i];
    let reason = '';
    if (r.proto !== 'ip' && r.proto !== pkt.proto) reason = `protokol farklı (${r.proto} ≠ ${pkt.proto})`;
    else if (!specMatches(srcSpecs[i], pkt.src)) reason = 'kaynak eşleşmiyor';
    else if (!specMatches(dstSpecs[i], pkt.dst)) reason = 'hedef eşleşmiyor';
    else if (r.proto !== 'ip' && !portSpecs[i].any && portSpecs[i].port !== pkt.port) reason = `port farklı (${portSpecs[i].port} ≠ ${pkt.port})`;
    if (reason) {
      trace.push({ idx: i, matched: false, text: `atla — ${reason}` });
    } else {
      trace.push({ idx: i, matched: true, text: `EŞLEŞTİ → ${r.action.toUpperCase()}`, action: r.action });
      return { action: r.action, hitIdx: i, implicit: false, trace };
    }
  }
  return { action: 'deny', hitIdx: -1, implicit: true, trace };
}

function validatePacket(pkt) {
  const err = { fields: {} };
  if (!parseIPv4(pkt.src)) err.fields.src = true;
  if (!parseIPv4(pkt.dst)) err.fields.dst = true;
  if (!['tcp', 'udp'].includes(pkt.proto)) err.fields.proto = true;
  if (!/^\d{1,5}$/.test(String(pkt.port)) || Number(pkt.port) < 1 || Number(pkt.port) > 65535) err.fields.port = true;
  err.ok = !Object.keys(err.fields).length;
  return err;
}

export default {
  id: 'acl-atolye',
  num: '09',
  title: 'ACL & Firewall Atölyesi',
  short: 'ACL & Firewall Atölyesi',
  desc: 'Kural ekleyin, silin, sıralayın ve test paketleri gönderin. İlk-eşleşme kuralını, gölgelenen (shadowed) kuralları ve örtük deny any any’yi canlı görün.',
  category: 'Güvenlik',
  chapters: ['ch09'],
  minutes: 13,
  difficulty: 'Orta → İleri',
  accent: '#cf3d3d',
  icon: 'shield',
  mount(root, ctx) {
    let presetId = 'guest';
    let rules = cloneRules(PRESETS[presetId].rules);
    let solved = new Set();
    let validation = { ok: true, fieldErrors: {}, messages: [] };
    let presetRun = null;
    let customPkt = { ...PRESETS[presetId].tests[0].pkt };
    let customPktErrors = {};
    let customVerdict = null;
    let customError = '';

    root.innerHTML = `<div class="lab-shell">
      ${labHeader('LAB 09', 'ACL & Firewall Atölyesi · Güvenlik')}
      <div class="lab-body">
        <div class="lab-intro">
          <h2>Kuralları yaz, paketleri sına</h2>
          <p>Üç gerçek senaryodan birini seç, kuralları düzenle (ekle, sil, yukarı/aşağı taşı) ve “Hedef testleri çalıştır”a bas. Tüm testler beklendiği gibi sonuçlanınca senaryo çözülür. Kendi test paketini de gönderip kural kural izini görebilirsin.</p>
        </div>
        <div class="acl-presets" data-presets></div>
        <div class="lab-panel accent" data-preset-info style="margin-bottom:12px"></div>
        <div class="acl-layout">
          <div>
            <div class="lab-panel" style="margin-bottom:12px">
              <div class="lab-controls" style="justify-content:space-between;margin-bottom:10px">
                <h4 style="margin:0">Kural listesi (yukarıdan aşağı ilk eşleşen uygulanır)</h4>
                <button type="button" class="btn-ghost sm" data-acl-add>${icon('plus', 13)} Kural ekle</button>
              </div>
              <div class="acl-rule-head"><span># / Sıra</span><span>Aksiyon</span><span>Kaynak (IP/CIDR)</span><span>Hedef (IP/CIDR)</span><span>Protokol</span><span>Port</span><span></span></div>
              <div class="acl-rules" data-rules></div>
              <div class="acl-rule-head" style="margin-top:6px"><span></span><span>Aksiyon</span><span>* any · 10.0.0.0/24 · 10.0.0.5</span><span>* any · 10.0.0.0/24 · 10.0.0.5</span><span>IP=hepsi</span><span>any / 443</span><span></span></div>
              <div data-validation></div>
              <div class="lab-feedback" style="margin-top:11px"><strong>Örtük kural:</strong> Listede eşleşmeyen tüm paketler en sonda otomatik olarak <code>DENY ANY ANY</code> ile reddedilir. Bu yüzden “hepsine izin ver” kuralı eklemek diğer kuralları anlamsızlaştırabilir.</div>
            </div>
            <div class="lab-panel solid" data-custom>
              <h4>Kendi test paketini gönder</h4>
              <div class="lab-grid cols-2" style="gap:8px;margin-top:8px">
                <div class="field"><span>Kaynak IP</span><input class="input input-sm" data-pkt="src" value="${esc(customPkt.src)}" autocomplete="off" /></div>
                <div class="field"><span>Hedef IP</span><input class="input input-sm" data-pkt="dst" value="${esc(customPkt.dst)}" autocomplete="off" /></div>
                <div class="field"><span>Protokol</span><select class="select input-sm" data-pkt="proto"><option value="tcp" ${customPkt.proto === 'tcp' ? 'selected' : ''}>TCP</option><option value="udp" ${customPkt.proto === 'udp' ? 'selected' : ''}>UDP</option></select></div>
                <div class="field"><span>Hedef port</span><input class="input input-sm" data-pkt="port" value="${esc(customPkt.port)}" inputmode="numeric" autocomplete="off" /></div>
              </div>
              <div class="lab-controls" style="margin-top:10px"><button type="button" class="btn btn-primary btn-sm" data-pkt-run>${icon('play', 13)} Paketi değerlendir</button><button type="button" class="btn-ghost sm" data-pkt-clear>${icon('refresh', 13)} Temizle</button></div>
              <div data-custom-verdict></div>
            </div>
          </div>
          <div class="pj-side">
            <div class="lab-panel solid" data-tests>
              <h4>Senaryo hedef testleri</h4>
              <div data-tests-body></div>
              <div class="lab-controls" style="margin-top:11px">
                <button type="button" class="btn btn-primary btn-sm" data-run-tests>${icon('play', 13)} Hedef testleri çalıştır</button>
                <button type="button" class="btn-ghost sm" data-acl-reset>${icon('refresh', 13)} Senaryoyu sıfırla</button>
              </div>
            </div>
            <div class="lab-panel">
              <h4>İpuçları</h4>
              <p class="lab-note" style="line-height:1.65">• Özel izin kuralları genel engelleme kurallarının <strong>üstünde</strong> olmalı.<br>• Bir kuralı ↑ ↓ ile taşıyabilir, ✕ ile silebilirsin.<br>• Kaynak/hedef için <code>any</code>, tek IP (<code>10.20.10.5</code>) veya CIDR (<code>10.20.99.0/24</code>) kullan.<br>• Protokol <code>IP</code> seçilirse port alanı yok sayılır (tüm TCP/UDP/ICMP).<br>• Aynı hedefe birden çok kural yazmak yerine en dar kuralı yaz, gerisini örtük deny’ye bırak.</p>
            </div>
          </div>
        </div>
      </div>
    </div>`;
    const $ = (s) => root.querySelector(s);

    function checkDone() {
      if (solved.size === Object.keys(PRESETS).length) {
        setLabStatus(root, 'Tamamlandı', true);
        markDone(root, ctx, 'ACL & Firewall Atölyesi tamamlandı: üç senaryonun kurallarını da doğru tasarladın.');
      } else {
        setLabStatus(root, `${solved.size} / ${Object.keys(PRESETS).length} senaryo`, false);
      }
    }

    function ruleRowHtml(r, i) {
      const fe = validation.fieldErrors?.[i] || {};
      const hit = customVerdict && customVerdict.hitIdx === i ? `hit ${customVerdict.action}` : '';
      const isIp = r.proto === 'ip';
      return `<div class="acl-rule ${hit}" data-rule-row="${i}">
        <div class="rnum">
          <span>${i + 1}</span>
          <span class="moves">
            <button type="button" class="rule-act ${i === 0 ? 'off' : ''}" data-move="up" data-idx="${i}" title="Yukarı taşı" aria-label="Kural ${i + 1} yukarı">↑</button>
            <button type="button" class="rule-act ${i === rules.length - 1 ? 'off' : ''}" data-move="down" data-idx="${i}" title="Aşağı taşı" aria-label="Kural ${i + 1} aşağı">↓</button>
          </span>
        </div>
        <select class="select" data-field="action" data-idx="${i}" aria-label="Kural ${i + 1} aksiyonu">
          <option value="allow" ${r.action === 'allow' ? 'selected' : ''}>ALLOW</option>
          <option value="deny" ${r.action === 'deny' ? 'selected' : ''}>DENY</option>
        </select>
        <input class="input ${fe.src ? 'invalid' : ''}" data-field="src" data-idx="${i}" value="${esc(r.src)}" placeholder="any" autocomplete="off" spellcheck="false" aria-label="Kural ${i + 1} kaynak" />
        <input class="input ${fe.dst ? 'invalid' : ''}" data-field="dst" data-idx="${i}" value="${esc(r.dst)}" placeholder="any" autocomplete="off" spellcheck="false" aria-label="Kural ${i + 1} hedef" />
        <select class="select" data-field="proto" data-idx="${i}" aria-label="Kural ${i + 1} protokol">
          <option value="ip" ${r.proto === 'ip' ? 'selected' : ''}>IP</option>
          <option value="tcp" ${r.proto === 'tcp' ? 'selected' : ''}>TCP</option>
          <option value="udp" ${r.proto === 'udp' ? 'selected' : ''}>UDP</option>
        </select>
        <input class="input ${fe.port ? 'invalid' : ''}" data-field="port" data-idx="${i}" value="${isIp ? 'any' : esc(r.port)}" ${isIp ? 'disabled' : ''} placeholder="any" autocomplete="off" aria-label="Kural ${i + 1} port" />
        <button type="button" class="rule-act del" data-del="${i}" title="Kuralı sil" aria-label="Kural ${i + 1} sil">✕</button>
      </div>`;
    }

    function renderPresets() {
      $('[data-presets]').innerHTML = Object.entries(PRESETS)
        .map(([id, p]) => `<button type="button" class="chip ${id === presetId ? 'active' : ''}" data-preset="${id}" style="background:${id === presetId ? 'var(--lab-ink)' : 'rgba(255,255,255,.05)'};color:${id === presetId ? '#0a1424' : 'var(--lab-muted)'};border-color:rgba(160,190,230,.18);font-size:11.5px;padding:6px 11px">${solved.has(id) ? '✓ ' : ''}${esc(p.label)}</button>`)
        .join('');
      const p = PRESETS[presetId];
      $('[data-preset-info]').innerHTML = `<h4 style="margin-bottom:5px">Senaryo hedefi · ${esc(p.label)} ${solved.has(presetId) ? '<span class="lab-status on" style="margin-left:6px"><i></i> Çözüldü</span>' : ''}</h4><p style="margin:0;font-size:12.8px;line-height:1.62;color:var(--lab-muted)">${esc(p.goal)}</p>`;
    }

    function renderRules() {
      $('[data-rules]').innerHTML = rules.length ? rules.map(ruleRowHtml).join('') : `<div class="lab-feedback" style="min-width:300px">Kural yok — tüm paketler örtük <strong>DENY ANY ANY</strong> ile reddedilir. “Kural ekle” ile başlayın.</div>`;
      $('[data-validation]').innerHTML = validation.ok ? '' : `<div class="lab-feedback is-bad" style="margin-top:10px"><strong>Kural hatası:</strong> ${validation.messages.map(esc).join(' ')}</div>`;
    }

    function renderTests() {
      const p = PRESETS[presetId];
      const body = $('[data-tests-body]');
      const results = presetRun?.presetId === presetId ? presetRun.results : null;
      body.innerHTML = `<ul class="lab-missions" style="margin-top:6px">
        ${p.tests
          .map((t, i) => {
            const r = results?.[i];
            const cls = r ? (r.pass ? 'done' : '') : '';
            const detail = r ? `<span style="display:block;color:${r.pass ? '#8fe9c6' : '#ffb0a6'};font-family:var(--font-mono);font-size:10px;margin-top:2px">Beklenen ${t.expect.toUpperCase()} · Sonuç ${r.actual.toUpperCase()} · ${esc(r.info)}</span>` : '';
            return `<li class="lab-mission ${cls}" style="${r && !r.pass ? 'border-color:rgba(255,133,119,.35);background:rgba(255,133,119,.07)' : ''}"><span class="box">${r ? (r.pass ? '✓' : '✕') : ''}</span><span style="flex:1"><strong style="color:#e8f0fa;font-weight:650">${esc(t.label)}</strong>${detail}</span></li>`;
          })
          .join('')}
      </ul>
      ${presetRun?.presetId === presetId && presetRun.allPass ? `<div class="lab-feedback is-ok" style="margin-top:10px"><strong>Senaryo çözüldü!</strong> Tüm testler beklendiği gibi sonuçlandı. Diğer senaryolara geçebilir veya kuralları daha da sıkılaştırabilirsin.</div>` : ''}`;
    }

    function traceHtml(trace) {
      return `<div class="acl-trace">${trace.map((t) => `<div class="${t.matched ? 'hit' : ''}"><span class="n">${t.idx + 1}.</span><span>${esc(t.text)}</span></div>`).join('')}<div class="${trace.length === 0 ? 'hit' : ''}"><span class="n">∅</span><span>Örtük kural: DENY ANY ANY (tüm paketleri reddeder)</span></div></div>`;
    }

    function renderCustomVerdict() {
      const el = $('[data-custom-verdict]');
      if (customError) {
        el.innerHTML = `<div class="lab-feedback is-bad" style="margin-top:11px">${esc(customError)}</div>`;
        return;
      }
      if (!customVerdict) {
        el.innerHTML = `<div class="lab-feedback" style="margin-top:11px">Paket gönderilmedi. Kaynak/hedef IP, protokol ve port girip “Paketi değerlendir”e basın; hangi kuralın neden eşleştiğini/atlandığını adım adım görün.</div>`;
        return;
      }
      const v = customVerdict;
      const info = v.implicit ? 'örtük deny any any' : `Kural ${v.hitIdx + 1} (${rules[v.hitIdx]?.action})`;
      el.innerHTML = `<div class="acl-verdict ${v.action}" style="margin-top:12px">
        <div class="vd"><i></i>${v.action === 'allow' ? 'ALLOW · Paket geçer' : 'DENY · Paket düşer'} <span class="pill ${v.action === 'allow' ? 'teal' : 'orange'}" style="margin-left:auto;font-size:9px">${esc(info)}</span></div>
        ${traceHtml(v.trace)}
      </div>`;
    }

    function renderPktFields() {
      root.querySelectorAll('[data-pkt]').forEach((el) => {
        const k = el.dataset.pkt;
        el.classList.toggle('invalid', Boolean(customPktErrors[k]));
      });
    }

    function clearTransient() {
      validation = { ok: true, fieldErrors: {}, messages: [] };
      presetRun = null;
      customVerdict = null;
      customError = '';
      customPktErrors = {};
    }

    function renderAll() {
      renderPresets();
      renderRules();
      renderTests();
      renderPktFields();
      renderCustomVerdict();
    }

    // Preset chips
    root.addEventListener('click', (e) => {
      const presetBtn = e.target.closest('[data-preset]');
      if (presetBtn) {
        presetId = presetBtn.dataset.preset;
        rules = cloneRules(PRESETS[presetId].rules);
        customPkt = { ...PRESETS[presetId].tests[0].pkt };
        clearTransient();
        Object.entries(customPkt).forEach(([k, v]) => {
          const el = root.querySelector(`[data-pkt="${k}"]`);
          if (el) el.value = String(v);
        });
        renderAll();
        return;
      }
      const addBtn = e.target.closest('[data-acl-add]');
      if (addBtn) {
        rules.push({ id: nextRuleId++, action: 'allow', proto: 'tcp', src: 'any', dst: 'any', port: '443' });
        clearTransient();
        renderAll();
        return;
      }
      const delBtn = e.target.closest('[data-del]');
      if (delBtn) {
        rules.splice(Number(delBtn.dataset.del), 1);
        clearTransient();
        renderAll();
        return;
      }
      const moveBtn = e.target.closest('[data-move]');
      if (moveBtn) {
        const i = Number(moveBtn.dataset.idx);
        const j = moveBtn.dataset.move === 'up' ? i - 1 : i + 1;
        if (j >= 0 && j < rules.length) {
          [rules[i], rules[j]] = [rules[j], rules[i]];
          clearTransient();
          renderAll();
        }
        return;
      }
      if (e.target.closest('[data-run-tests]')) {
        validation = validateRules(rules);
        if (!validation.ok) {
          renderAll();
          ctx.toast('Önce kural hatalarını düzelt.');
          return;
        }
        const p = PRESETS[presetId];
        const results = p.tests.map((t) => {
          const res = evaluatePacket(rules, t.pkt);
          const info = res.implicit ? 'örtük deny any any' : `Kural ${res.hitIdx + 1} (${rules[res.hitIdx].action})`;
          return { label: t.label, expect: t.expect, actual: res.action, pass: res.action === t.expect, info };
        });
        const allPass = results.every((r) => r.pass);
        presetRun = { presetId, results, allPass };
        if (allPass && !solved.has(presetId)) {
          solved.add(presetId);
          checkDone();
          ctx.toast(`“${p.label}” senaryosu çözüldü!`);
        } else if (!allPass) {
          ctx.toast('Bazı testler başarısız. Kural sırasını ve kapsamını kontrol et.');
        }
        renderAll();
        return;
      }
      if (e.target.closest('[data-acl-reset]')) {
        rules = cloneRules(PRESETS[presetId].rules);
        clearTransient();
        renderAll();
        return;
      }
      if (e.target.closest('[data-pkt-run]')) {
        customVerdict = null;
        customError = '';
        customPktErrors = {};
        // read packet fields from DOM
        root.querySelectorAll('[data-pkt]').forEach((el) => {
          const k = el.dataset.pkt;
          customPkt[k] = k === 'port' ? el.value.trim() : el.value.trim();
        });
        const pv = validatePacket(customPkt);
        validation = validateRules(rules);
        if (!pv.ok || !validation.ok) {
          customPktErrors = pv.fields;
          renderAll();
          ctx.toast('Paket veya kural alanlarında hata var.');
          return;
        }
        const pkt = { src: customPkt.src, dst: customPkt.dst, proto: customPkt.proto, port: Number(customPkt.port) };
        customVerdict = evaluatePacket(rules, pkt);
        renderRules();
        renderCustomVerdict();
        return;
      }
      if (e.target.closest('[data-pkt-clear]')) {
        customVerdict = null;
        customError = '';
        customPktErrors = {};
        validation = { ok: true, fieldErrors: {}, messages: [] };
        renderRules();
        renderPktFields();
        renderCustomVerdict();
      }
    });

    // Rule field edits + custom packet field edits
    root.addEventListener('change', (e) => {
      const fieldEl = e.target.closest('[data-field]');
      if (fieldEl) {
        const i = Number(fieldEl.dataset.idx);
        const field = fieldEl.dataset.field;
        rules[i][field] = fieldEl.value;
        if (field === 'proto' && fieldEl.value === 'ip') rules[i].port = 'any';
        if (field === 'proto' && fieldEl.value !== 'ip' && (!rules[i].port || rules[i].port === 'any')) rules[i].port = 'any';
        clearTransient();
        renderAll();
        return;
      }
      const pktEl = e.target.closest('[data-pkt]');
      if (pktEl) {
        customPkt[pktEl.dataset.pkt] = pktEl.value;
        customVerdict = null;
        customError = '';
        renderCustomVerdict();
        // highlight satırlarını temizle
        root.querySelectorAll('[data-rule-row]').forEach((row) => row.classList.remove('hit', 'allow', 'deny'));
      }
    });

    if (ctx.isDone()) {
      solved = new Set(Object.keys(PRESETS));
      setLabStatus(root, 'Tamamlandı', true);
    } else {
      setLabStatus(root, '0 / 3 senaryo', false);
    }
    renderAll();
  },
};
