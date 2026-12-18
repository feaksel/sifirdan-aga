import { icon } from '../ui/icons.js';
import { escapeHtml as esc } from '../ui/utils.js';
import { labHeader, setLabStatus, markDone } from './shared.js';
import { parseIPv4, calcSubnet, sameSubnet, maskPrefixToDotted, ipToBinary, toBinary8, intToIp, pick, shuffle } from './shared.js';

const QUICK = [8, 16, 20, 22, 24, 25, 26, 27, 28, 29, 30];
const ALL_PREFIXES = Array.from({ length: 25 }, (_, i) => i + 8);

function prefixOptions(selected) {
  return ALL_PREFIXES.map((p) => `<option value="${p}" ${p === selected ? 'selected' : ''}>/${p} · ${maskPrefixToDotted(p)}</option>`).join('');
}

function magicText(sub, ipParts) {
  if (!sub) return '';
  if (sub.prefix < 8) return `Ön ek /${sub.prefix}: blok boyutu ${sub.total.toLocaleString('tr-TR')} adres; tüm adres uzayı tek blok.`;
  if (sub.prefix === 32) return `Ön ek /32: tek bir host rotası. Ağ adresi = IP’nin kendisi (${sub.network}).`;
  const idx = sub.blockOctet;
  const ipOct = ipParts[idx];
  const lower = Math.floor(ipOct / sub.blockSize) * sub.blockSize;
  const upper = lower + sub.blockSize - 1;
  return `Sihirli sayı: 256 − ${sub.mask.split('.')[idx]} = ${sub.blockSize}. ${idx + 1}. oktet ${ipOct}; ${sub.blockSize}’ün katları arasında ${lower}–${upper} aralığına düşer. Ağ adresi ${sub.network}, yayın adresi ${sub.broadcast}.`;
}

function subnetExplanationHtml(sub) {
  return `<ol>
    <li><strong>Ön ek /${sub.prefix}</strong> → maske <code>${sub.mask}</code>; ${sub.hostBits} host biti var (2<sup>${sub.hostBits}</sup> = ${sub.total.toLocaleString('tr-TR')} toplam adres).</li>
    <li><strong>Blok boyutu:</strong> ${sub.blockSize.toLocaleString('tr-TR')}${sub.prefix >= 8 ? ` (${sub.blockOctet + 1}. oktette)` : ''}. Ağ adresi blok boyutunun katı olmalıdır.</li>
    <li><strong>Ağ adresi:</strong> <code>${sub.network}/${sub.prefix}</code> — host bitleri 0.</li>
    <li><strong>Yayın adresi:</strong> <code>${sub.broadcast}</code> — host bitleri 1. ${sub.isP2P ? '/31 noktadan noktaya bağlantıda iki adres de kullanılabilir (RFC 3021).' : sub.isHost ? '/32 tek host rotasıdır.' : `Kullanılabilir host: 2<sup>${sub.hostBits}</sup> − 2 = ${sub.usable}.`}</li>
  </ol>`;
}

/* ---------------------------------------------------------------- alıştırma üretici */

function rand(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function uniqueOptions(correct, pool) {
  const out = [correct];
  const seen = new Set(out);
  for (const p of shuffle(pool)) {
    if (!seen.has(p)) {
      out.push(p);
      seen.add(p);
    }
    if (out.length === 4) break;
  }
  return shuffle(out);
}

function makePractice() {
  const type = pick(['network', 'broadcast', 'hosts', 'same', 'prefix']);
  if (type === 'network' || type === 'broadcast') {
    const prefix = pick([20, 21, 22, 23, 24, 25, 26, 27, 28, 29]);
    const baseKind = rand(1, 3);
    let ipStr;
    if (baseKind === 1) ipStr = `10.${rand(0, 60)}.${rand(0, 255)}.${rand(1, 254)}`;
    else if (baseKind === 2) ipStr = `172.${rand(16, 31)}.${rand(0, 255)}.${rand(1, 254)}`;
    else ipStr = `192.168.${rand(0, 255)}.${rand(1, 254)}`;
    const tries = calcSubnet(ipStr, prefix);
    if (tries.network === tries.ip || tries.broadcast === tries.ip) {
      ipStr = intToIp(tries.netInt + 1);
    }
    const sub = calcSubnet(ipStr, prefix);
    const nextNet = intToIp((sub.bcastInt + 1) >>> 0);
    const isNet = type === 'network';
    const correct = isNet ? `${sub.network}/${sub.prefix}` : sub.broadcast;
    const secondNext = intToIp((sub.bcastInt + 1 + sub.total) >>> 0);
    const pool = isNet
      ? [`${sub.broadcast}/${sub.prefix}`, `${ipStr}/${sub.prefix}`, `${nextNet}/${sub.prefix}`, `${secondNext}/${sub.prefix}`]
      : [sub.network, ipStr, nextNet, secondNext, sub.firstHost, sub.lastHost];
    const options = uniqueOptions(correct, pool);
    return {
      tag: isNet ? 'Ağ adresi' : 'Yayın adresi',
      q: `<code>${ipStr}/${sub.prefix}</code> adresinin ${isNet ? 'ağ adresi' : 'yayın (broadcast) adresi'} nedir?`,
      options,
      answer: correct,
      solution: `<b>${ipStr}/${sub.prefix}</b> — maske ${sub.mask}, blok ${sub.blockSize}. ${magicText(sub, parseIPv4(ipStr))}<br>Ağ: <b>${sub.network}</b> · Yayın: <b>${sub.broadcast}</b> · Host aralığı: ${sub.firstHost} – ${sub.lastHost} (${sub.usable} adet).`,
    };
  }
  if (type === 'hosts') {
    const prefix = pick([24, 25, 26, 27, 28, 29, 30]);
    const sub = calcSubnet('10.0.0.0', prefix);
    const correct = String(sub.usable);
    const pool = [String(sub.total), String(Math.max(sub.usable - 2, 0)), String(sub.usable + 2), String(Math.floor(sub.usable / 2) || 1), String(sub.total - 1)];
    return {
      tag: 'Host sayısı',
      q: `Bir <code>/${prefix}</code> alt ağında kaç <strong>kullanılabilir host</strong> adresi vardır?`,
      options: uniqueOptions(correct, pool),
      answer: correct,
      solution: `<b>/${prefix}</b> → host biti h = 32 − ${prefix} = ${sub.hostBits}. Toplam adres 2<sup>${sub.hostBits}</sup> = ${sub.total}; ağ ve yayın adresi çıkarılınca <b>${sub.total} − 2 = ${sub.usable}</b> kullanılabilir host kalır. (Maske: ${sub.mask})`,
    };
  }
  if (type === 'same') {
    const prefix = pick([24, 25, 26, 27, 28]);
    const sub0 = calcSubnet(`192.168.${rand(1, 30)}.1`, prefix);
    const total = sub0.total;
    const ip1 = intToIp(sub0.netInt + rand(1, Math.max(1, total - 2)));
    const same = Math.random() < 0.5;
    const offset2 = same ? rand(1, Math.max(1, total - 2)) : total + rand(1, Math.max(1, total - 2));
    const ip2 = intToIp(sub0.netInt + offset2);
    const a = calcSubnet(ip1, prefix);
    const b = calcSubnet(ip2, prefix);
    const isSame = a.netInt === b.netInt;
    const correct = isSame ? 'Evet — aynı alt ağdalar' : 'Hayır — farklı alt ağlarda';
    return {
      tag: 'Aynı alt ağ mı?',
      q: `<code>${ip1}/${prefix}</code> ile <code>${ip2}/${prefix}</code> aynı alt ağda mıdır?`,
      options: [correct, isSame ? 'Hayır — farklı alt ağlarda' : 'Evet — aynı alt ağdalar'],
      answer: correct,
      solution: `Maske ${a.mask}, blok ${a.blockSize}. <code>${ip1}/${prefix}</code> → ağ <b>${a.network}</b> (${a.firstHost}–${a.lastHost}). <code>${ip2}/${prefix}</code> → ağ <b>${b.network}</b> (${b.firstHost}–${b.lastHost}). ${isSame ? 'Ağ adresleri aynı olduğu için doğrudan ARP ile konuşurlar.' : 'Ağ adresleri farklı olduğu için paket varsayılan ağ geçidine gider.'}`,
    };
  }
  // prefix for required hosts
  const need = pick([6, 10, 12, 14, 20, 25, 30, 50, 60, 100, 120, 200]);
  let h = 0;
  while (2 ** h - 2 < need) h += 1;
  const correctPrefix = 32 - h;
  const correct = `/${correctPrefix}`;
  const pool = [`/${correctPrefix - 2}`, `/${correctPrefix - 1}`, `/${correctPrefix + 1}`, `/${correctPrefix + 2}`, `/${correctPrefix + 3}`].filter((p) => {
    const n = Number(p.slice(1));
    return n >= 8 && n <= 30;
  });
  return {
    tag: 'Ön ek seçimi',
    q: `<strong>${need} host</strong> barındıracak bir alt ağ için kullanılabilecek <strong>en küçük ön ek</strong> (en çok host veren) hangisidir?`,
    options: uniqueOptions(correct, pool),
    answer: correct,
    solution: `Gereken toplam adres: ${need} host + ağ + yayın = ${need + 2}. 2<sup>${h}</sup> = ${2 ** h} ≥ ${need + 2} (2<sup>${h - 1}</sup> = ${2 ** (h - 1)} yetersiz). Host biti h = ${h}; ön ek = 32 − ${h} = <b>/${correctPrefix}</b>. Kullanılabilir host: 2<sup>${h}</sup> − 2 = ${2 ** h - 2}.`,
  };
}

/* ---------------------------------------------------------------- laboratuvar */

export default {
  id: 'ikili-ip',
  num: '03',
  title: 'IP & Alt Ağ Laboratuvarı',
  short: 'IP & Alt Ağ Lab',
  desc: 'Alt ağ hesaplayıcı, “aynı ağda mı?” kontrolü, tıklanabilir ikili dönüştürücü ve adım adım çözümlü rastgele subnetting alıştırmaları.',
  category: 'Adresleme',
  chapters: ['ch03'],
  minutes: 14,
  difficulty: 'Başlangıç → Orta',
  accent: '#2f5bea',
  icon: 'subnet',
  mount(root, ctx) {
    let tab = 'calc';
    const tasks = { calc: false, same: false, bits: false, practice: false };

    const calc = { ip: '192.168.10.45', prefix: 26 };
    const same = { ipA: '192.168.1.20', pA: 26, ipB: '192.168.1.60', pB: 26, checked: false };
    const bits = Array.from(ipToBinary(parseIPv4('192.168.10.45')).replaceAll('.', ''));
    const practice = { score: 0, total: 0, q: makePractice(), answered: false, selected: null };

    root.innerHTML = `<div class="lab-shell">
      ${labHeader('LAB 03', 'IP & Alt Ağ Laboratuvarı · Katman 3')}
      <div class="lab-body">
        <div class="lab-intro">
          <h2>Subnetting: korkuyu beceriye çevir</h2>
          <p>Hesaplayıcıda kendi IP/ön ekini dene, iki adresin aynı ağda olup olmadığını kontrol et, ikili dönüştürücüde bitlere tıkla ve alıştırmalarla hız kazan. Dört görevi tamamlayınca laboratuvar işaretlenir.</p>
        </div>
        <ul class="lab-missions" data-missions style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));margin-bottom:14px"></ul>
        <div class="lab-tabs" role="tablist">
          <button type="button" class="lab-tab active" data-tab="calc">Alt Ağ Hesaplayıcı</button>
          <button type="button" class="lab-tab" data-tab="same">Aynı Ağda mı?</button>
          <button type="button" class="lab-tab" data-tab="bits">İkili Dönüştürücü</button>
          <button type="button" class="lab-tab" data-tab="practice">Alıştırma</button>
        </div>
        <div data-content></div>
      </div>
    </div>`;

    const $ = (s) => root.querySelector(s);
    const content = $('[data-content]');

    function renderMissions() {
      const defs = [
        ['calc', 'Hesaplayıcıyı kullan'],
        ['same', 'Aynı ağ kontrolü yap'],
        ['bits', 'İkili sistemde bir bit değiştir'],
        ['practice', 'Alıştırmada 1 doğru cevap ver'],
      ];
      $('[data-missions]').innerHTML = defs.map(([id, label]) => `<li class="lab-mission ${tasks[id] ? 'done' : ''}"><span class="box">${tasks[id] ? '✓' : ''}</span><span>${label}</span></li>`).join('');
    }

    function checkTasks() {
      renderMissions();
      const done = Object.values(tasks).filter(Boolean).length;
      if (done === 4) {
        setLabStatus(root, 'Tamamlandı', true);
        markDone(root, ctx, 'IP & Alt Ağ Laboratuvarı tamamlandı: subnetting araçlarını ve temel hesapları çözdün.');
      } else {
        setLabStatus(root, `${done} / 4 görev`, false);
      }
    }

    /* ---------------- Hesaplayıcı ---------------- */
    function calcOutputHtml() {
      const parts = parseIPv4(calc.ip);
      const sub = parts ? calcSubnet(calc.ip, calc.prefix) : null;
      if (!sub) return `<div class="lab-feedback is-bad">Geçerli bir IPv4 adresi girin (ör. 192.168.10.45). Her oktet 0–255 arasında olmalı.</div>`;
      const total = sub.total;
      let segs = '';
      if (sub.prefix <= 30) {
        const netPct = Math.max((1 / total) * 100, 0.6);
        const hostPct = 100 - 2 * ((1 / total) * 100);
        segs = `<span class="seg net" style="width:${netPct}%"></span><span class="seg hosts" style="left:${netPct}%;width:${Math.max(hostPct, 0)}%"></span><span class="seg bcast" style="left:${100 - netPct}%;width:${netPct}%"></span>`;
      } else {
        segs = `<span class="seg hosts" style="width:100%">${sub.prefix === 31 ? 'Noktadan noktaya: iki adres de kullanılabilir (RFC 3021)' : 'Tek host rotası (/32)'}</span>`;
      }
      return `
        <div class="subnet-hero">
          <div>
            <div class="big">${sub.network}<small>/${sub.prefix}</small></div>
            <div class="sub">Maske ${sub.mask} · Wildcard ${sub.wildcard} · Blok ${sub.blockSize.toLocaleString('tr-TR')}</div>
          </div>
          <span class="pill ${sub.cls.tone}">${esc(sub.cls.label)}</span>
        </div>
        <div class="result-tiles">
          <div class="result-tile"><span>Ağ adresi</span><b class="teal">${sub.network}</b></div>
          <div class="result-tile"><span>Yayın adresi</span><b class="orange">${sub.broadcast}</b></div>
          <div class="result-tile"><span>İlk host</span><b>${sub.firstHost}</b></div>
          <div class="result-tile"><span>Son host</span><b>${sub.lastHost}</b></div>
        </div>
        <div class="range-track" aria-hidden="true">${segs}</div>
        <div class="range-legend"><span><i class="n"></i>Ağ adresi</span><span><i class="h"></i>Kullanılabilir host aralığı</span><span><i class="b"></i>Yayın adresi</span></div>
        <div class="lab-grid cols-2" style="margin-top:14px">
          <div class="lab-panel solid">
            <h4>Özet</h4>
            <div class="kv-list">
              <div class="kv-row"><span>Kullanılabilir host</span><b>${sub.usable.toLocaleString('tr-TR')} ${sub.isP2P ? '(RFC 3021)' : sub.isHost ? '(host rotası)' : ''}</b></div>
              <div class="kv-row"><span>Toplam adres</span><b>${sub.total.toLocaleString('tr-TR')}</b></div>
              <div class="kv-row"><span>Ağ / host biti</span><b>${sub.networkBits} ağ · ${sub.hostBits} host</b></div>
              <div class="kv-row"><span>İkili (IP)</span><b>${ipToBinary(parts)}</b></div>
              <div class="kv-row"><span>İkili (maske)</span><b>${ipToBinary(parseIPv4(sub.mask))}</b></div>
            </div>
          </div>
          <div class="lab-panel solid">
            <h4>Adım adım mantık</h4>
            <p style="font-size:12.8px;line-height:1.65;color:var(--lab-muted);margin:0">${esc(magicText(sub, parts))}</p>
            <div class="lab-divider"></div>
            <p style="font-size:12.8px;line-height:1.65;color:var(--lab-muted);margin:0">${sub.prefix <= 30 ? `Kullanılabilir host = 2<sup>${sub.hostBits}</sup> − 2 = ${sub.usable.toLocaleString('tr-TR')}. Ağ adresi host bitleri 0, yayın adresi host bitleri 1 yapılarak bulunur.` : sub.prefix === 31 ? 'Noktadan noktaya WAN bağlantılarında /31 iki adresi de kullanır.' : 'Tek bir IP’yi temsil eden host rotasıdır.'}</p>
          </div>
        </div>`;
    }

    function renderCalc() {
      content.innerHTML = `<div class="lab-panel">
        <div class="ip-calc-top">
          <div class="field ip-field">
            <span>IPv4 adresi</span>
            <input class="input" data-ip-input value="${esc(calc.ip)}" placeholder="192.168.10.45" inputmode="decimal" autocomplete="off" spellcheck="false" aria-label="IPv4 adresi" />
          </div>
          <div class="field prefix-field">
            <span>Ön ek / maske</span>
            <select class="select" data-prefix-input aria-label="Ön ek">${prefixOptions(calc.prefix)}</select>
          </div>
          <button type="button" class="btn-ghost" data-calc-btn>${icon('subnet', 15)} Hesapla</button>
        </div>
        <div class="quick-prefixes">
          ${QUICK.map((p) => `<button type="button" class="quick-prefix ${p === calc.prefix ? 'active' : ''}" data-quick="${p}">/${p}</button>`).join('')}
        </div>
        <div data-calc-out>${calcOutputHtml()}</div>
      </div>`;

      const ipInput = $('[data-ip-input]');
      const prefixInput = $('[data-prefix-input]');
      const out = $('[data-calc-out]');

      const apply = (markTask = true) => {
        const valid = Boolean(parseIPv4(ipInput.value));
        ipInput.classList.toggle('invalid', !valid);
        out.innerHTML = calcOutputHtml();
        if (valid && markTask && !tasks.calc) {
          tasks.calc = true;
          checkTasks();
        }
      };
      ipInput.addEventListener('input', () => {
        calc.ip = ipInput.value.trim();
        apply();
      });
      prefixInput.addEventListener('change', () => {
        calc.prefix = Number(prefixInput.value);
        root.querySelectorAll('[data-quick]').forEach((b) => b.classList.toggle('active', Number(b.dataset.quick) === calc.prefix));
        apply();
      });
      $('[data-calc-btn]').addEventListener('click', () => {
        calc.ip = ipInput.value.trim();
        apply(true);
        if (parseIPv4(calc.ip)) ctx.toast('Hesaplandı: ' + calcSubnet(calc.ip, calc.prefix).network + '/' + calc.prefix);
      });
      root.querySelectorAll('[data-quick]').forEach((btn) => {
        btn.addEventListener('click', () => {
          calc.prefix = Number(btn.dataset.quick);
          prefixInput.value = String(calc.prefix);
          root.querySelectorAll('[data-quick]').forEach((b) => b.classList.toggle('active', b === btn));
          apply(true);
        });
      });
    }

    /* ---------------- Aynı ağda mı? ---------------- */
    function sameVerdictHtml() {
      const res = sameSubnet(same.ipA, same.pA, same.ipB, same.pB);
      if (!res) return `<div class="lab-feedback is-bad">İki geçerli IPv4 adresi girin. Boş veya hatalı oktetleri kontrol edin.</div>`;
      const { a, b, same: isSame } = res;
      return `<div class="same-result">
        <div class="verdict-bar ${isSame ? 'ok' : 'bad'}">
          <span class="v-icon">${isSame ? '✓' : '≠'}</span>
          <div>
            <b>${isSame ? 'Aynı alt ağdalar — doğrudan konuşurlar' : 'Farklı alt ağlarda — router (gateway) gerekli'}</b>
            <p>${isSame ? 'İki adresin de ağ adresi aynı: <code>' + a.network + '/' + a.prefix + '</code>. Paket ARP ile doğrudan hedefe gider; varsayılan ağ geçidi kullanılmaz.' : '<code>' + same.ipA + '/' + same.pA + '</code> → <code>' + a.network + '/' + a.prefix + '</code> · <code>' + same.ipB + '/' + same.pB + '</code> → <code>' + b.network + '/' + b.prefix + '</code>. Paket önce varsayılan ağ geçidine gider.'}</p>
          </div>
        </div>
        <div class="lab-grid cols-2" style="margin-top:10px">
          <div class="lab-panel solid">
            <h4>Cihaz A · ${esc(same.ipA)}/${same.pA}</h4>
            <div class="kv-list">
              <div class="kv-row"><span>Ağ adresi</span><b>${a.network}</b></div>
              <div class="kv-row"><span>Host aralığı</span><b>${a.firstHost} – ${a.lastHost}</b></div>
              <div class="kv-row"><span>Yayın adresi</span><b>${a.broadcast}</b></div>
            </div>
          </div>
          <div class="lab-panel solid">
            <h4>Cihaz B · ${esc(same.ipB)}/${same.pB}</h4>
            <div class="kv-list">
              <div class="kv-row"><span>Ağ adresi</span><b>${b.network}</b></div>
              <div class="kv-row"><span>Host aralığı</span><b>${b.firstHost} – ${b.lastHost}</b></div>
              <div class="kv-row"><span>Yayın adresi</span><b>${b.broadcast}</b></div>
            </div>
          </div>
        </div>
      </div>`;
    }

    function renderSame() {
      const pOpts = (sel) => ALL_PREFIXES.filter((p) => p >= 16).map((p) => `<option value="${p}" ${p === sel ? 'selected' : ''}>/${p}</option>`).join('');
      content.innerHTML = `<div class="lab-panel">
        <h3 style="margin-bottom:4px">İki cihaz aynı alt ağda mı?</h3>
        <p style="margin-bottom:13px">IP ve ön ekleri girin. Ağ adresleri (IP AND maske) aynıysa cihazlar router olmadan doğrudan ARP ile konuşur; farklıysa paket varsayılan ağ geçidine gider. Maske uyuşmazlıklarını da deneyin: ör. <code>192.168.1.10/24</code> ile <code>192.168.1.200/25</code>.</p>
        <div class="lab-grid cols-2">
          <div class="lab-panel solid">
            <h4>Cihaz A</h4>
            <div class="lab-controls">
              <div class="field grow"><span>IP adresi</span><input class="input" data-same="ipA" value="${esc(same.ipA)}" placeholder="192.168.1.20" inputmode="decimal" autocomplete="off" /></div>
              <div class="field" style="flex:0 0 90px"><span>Ön ek</span><select class="select" data-same="pA">${pOpts(same.pA)}</select></div>
            </div>
          </div>
          <div class="lab-panel solid">
            <h4>Cihaz B</h4>
            <div class="lab-controls">
              <div class="field grow"><span>IP adresi</span><input class="input" data-same="ipB" value="${esc(same.ipB)}" placeholder="192.168.1.60" inputmode="decimal" autocomplete="off" /></div>
              <div class="field" style="flex:0 0 90px"><span>Ön ek</span><select class="select" data-same="pB">${pOpts(same.pB)}</select></div>
            </div>
          </div>
        </div>
        <div data-same-out style="margin-top:12px">${sameVerdictHtml()}</div>
        <div class="lab-controls" style="margin-top:12px">
          <button type="button" class="btn-ghost sm" data-same-quick="same26">Örnek: aynı /26</button>
          <button type="button" class="btn-ghost sm" data-same-quick="diff26">Örnek: farklı /26</button>
          <button type="button" class="btn-ghost sm" data-same-quick="mask">Örnek: maske uyuşmazlığı /24 vs /25</button>
        </div>
      </div>`;

      const out = $('[data-same-out]');
      const updateSame = (markTask = true) => {
        same.ipA = root.querySelector('[data-same="ipA"]').value.trim();
        same.ipB = root.querySelector('[data-same="ipB"]').value.trim();
        same.pA = Number(root.querySelector('[data-same="pA"]').value);
        same.pB = Number(root.querySelector('[data-same="pB"]').value);
        const res = sameSubnet(same.ipA, same.pA, same.ipB, same.pB);
        root.querySelectorAll('[data-same="ipA"],[data-same="ipB"]').forEach((inp) => inp.classList.toggle('invalid', !parseIPv4(inp.value)));
        out.innerHTML = sameVerdictHtml();
        if (res && markTask && !tasks.same) {
          tasks.same = true;
          checkTasks();
        }
      };
      root.querySelectorAll('[data-same]').forEach((el) => {
        el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', () => updateSame(true));
      });
      root.querySelectorAll('[data-same-quick]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const kind = btn.dataset.sameQuick;
          if (kind === 'same26') Object.assign(same, { ipA: '192.168.1.20', pA: 26, ipB: '192.168.1.60', pB: 26 });
          if (kind === 'diff26') Object.assign(same, { ipA: '192.168.1.20', pA: 26, ipB: '192.168.1.70', pB: 26 });
          if (kind === 'mask') Object.assign(same, { ipA: '192.168.1.10', pA: 24, ipB: '192.168.1.200', pB: 25 });
          root.querySelector('[data-same="ipA"]').value = same.ipA;
          root.querySelector('[data-same="ipB"]').value = same.ipB;
          root.querySelector('[data-same="pA"]').value = String(same.pA);
          root.querySelector('[data-same="pB"]').value = String(same.pB);
          updateSame(true);
        });
      });
    }

    /* ---------------- İkili dönüştürücü ---------------- */
    function bitValue(octetIndex) {
      return parseInt(bits.slice(octetIndex * 8, octetIndex * 8 + 8).join(''), 2);
    }

    function renderBits() {
      const weights = [128, 64, 32, 16, 8, 4, 2, 1];
      content.innerHTML = `<div class="lab-panel">
        <h3 style="margin-bottom:4px">İkili dönüştürücü</h3>
        <p style="margin-bottom:13px">Bitlere tıklayarak 0/1 değiştirin veya onluk değeri yazın; diğer taraf anında güncellenir. 128 + 64 + 32 + 16 + 8 + 4 + 2 + 1 ağırlıklarını aklınızda tutun.</p>
        <div class="octet-bits" data-octets></div>
        <div class="lab-grid cols-2" style="margin-top:12px">
          <div class="lab-panel solid">
            <h4>Onluk / ikili karşılığı</h4>
            <div class="kv-list" data-bit-io></div>
          </div>
          <div class="lab-panel solid">
            <h4>Nasıl okunur?</h4>
            <p style="font-size:12.8px;line-height:1.65;color:var(--lab-muted);margin:0">Örnek: <code>192</code> = 128 + 64 → <code>11000000</code>. <code>168</code> = 128 + 32 + 8 → <code>10101000</code>. Bir IP’nin ağ adresini bulmak için ikiliyi maske ile bit bit AND işlemine sokmak yeterlidir: 1 AND 1 = 1, diğer tüm durumlar 0.</p>
          </div>
        </div>
      </div>`;

      function paint() {
        const octetsEl = $('[data-octets]');
        octetsEl.innerHTML = [0, 1, 2, 3]
          .map((o) => {
            const val = bitValue(o);
            return `<div class="octet-group">
              <div class="oct-head"><span>${o + 1}. oktet</span><b data-dec>${val}</b></div>
              <div class="bit-row">
                ${weights
                  .map((w, b) => {
                    const idx = o * 8 + b;
                    return `<button type="button" class="bit-cell ${bits[idx] === '1' ? 'on' : ''}" data-bit="${idx}" aria-label="${o + 1}. oktet ${w} biti"><span class="bit-val">${bits[idx]}</span><span class="bit-w">${w}</span></button>`;
                  })
                  .join('')}
              </div>
              <div class="oct-head" style="margin:8px 0 0"><span>Onluk değer</span><input class="input input-sm input-mono" style="width:68px;height:28px;text-align:center" data-octet-input="${o}" value="${val}" inputmode="numeric" aria-label="${o + 1}. oktet onluk değeri" /></div>
            </div>`;
          })
          .join('');
        const ipStr = [0, 1, 2, 3].map(bitValue).join('.');
        const binStr = [0, 1, 2, 3].map((o) => bits.slice(o * 8, o * 8 + 8).join('')).join('.');
        const hexStr = [0, 1, 2, 3].map((o) => bitValue(o).toString(16).toUpperCase().padStart(2, '0')).join(' ');
        $('[data-bit-io]').innerHTML = `
          <div class="kv-row"><span>Onluk IP</span><b>${ipStr}</b></div>
          <div class="kv-row"><span>İkili</span><b>${binStr}</b></div>
          <div class="kv-row"><span>Onaltılık (hex)</span><b>${hexStr}</b></div>
          <div class="kv-row"><span>Toplam 1 biti</span><b>${bits.filter((b) => b === '1').length} / 32</b></div>`;

        octetsEl.querySelectorAll('[data-bit]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const idx = Number(btn.dataset.bit);
            bits[idx] = bits[idx] === '1' ? '0' : '1';
            paint();
            if (!tasks.bits) {
              tasks.bits = true;
              checkTasks();
            }
          });
        });
        octetsEl.querySelectorAll('[data-octet-input]').forEach((inp) => {
          inp.addEventListener('change', () => {
            let n = Number(inp.value);
            if (!Number.isInteger(n) || n < 0 || n > 255) n = 0;
            n = Math.max(0, Math.min(255, n));
            const o = Number(inp.dataset.octetInput);
            const bin = toBinary8(n);
            for (let b = 0; b < 8; b += 1) bits[o * 8 + b] = bin[b];
            paint();
            if (!tasks.bits) {
              tasks.bits = true;
              checkTasks();
            }
          });
        });
      }
      paint();
    }

    /* ---------------- Alıştırma ---------------- */
    function renderPractice() {
      const q = practice.q;
      const letters = ['A', 'B', 'C', 'D', 'E'];
      const isCorrect = practice.answered && practice.selected === q.answer;
      content.innerHTML = `<div class="practice-card">
        <div class="practice-top">
          <span class="tag">${esc(q.tag)}</span>
          <div class="practice-score"><span>Doğru: <b>${practice.score}</b></span><span>Toplam: ${practice.total}</span></div>
        </div>
        <div class="practice-q">${q.q}</div>
        <div class="practice-options" data-practice-options>
          ${q.options
            .map((opt, i) => {
              let cls = '';
              if (practice.answered) {
                if (opt === q.answer) cls = 'correct';
                else if (opt === practice.selected) cls = 'wrong';
                else cls = 'dim';
              }
              return `<button type="button" class="practice-opt ${cls}" data-practice-opt="${esc(opt)}" ${practice.answered ? 'disabled' : ''}><span class="k">${letters[i]}</span><span>${esc(opt)}</span></button>`;
            })
            .join('')}
        </div>
        ${
          practice.answered
            ? `<div class="lab-feedback ${isCorrect ? 'is-ok' : 'is-bad'}" style="margin-top:12px"><strong>${isCorrect ? 'Doğru!' : 'Doğru cevap: ' + esc(q.answer)}</strong></div>
               <div class="practice-solution">${q.solution}</div>
               <div class="practice-actions">
                 <span></span>
                 <button type="button" class="btn btn-primary btn-sm" data-new-q>Yeni soru ${icon('arrow-right', 14)}</button>
               </div>`
            : `<div class="lab-feedback" style="margin-top:12px">Bir seçenek seçin. Her cevaptan sonra adım adım çözümü göreceksin; yanlışsan üzülme, çözümü okuyup yeni soruya geç.</div>`
        }
      </div>`;

      if (!practice.answered) {
        content.querySelectorAll('[data-practice-opt]').forEach((btn) => {
          btn.addEventListener('click', () => {
            practice.selected = btn.dataset.practiceOpt;
            practice.answered = true;
            practice.total += 1;
            if (practice.selected === q.answer) {
              practice.score += 1;
              if (!tasks.practice) {
                tasks.practice = true;
                checkTasks();
              }
            }
            renderPractice();
            content.querySelector('[data-new-q]')?.focus();
          });
        });
      } else {
        content.querySelector('[data-new-q]')?.addEventListener('click', () => {
          practice.q = makePractice();
          practice.answered = false;
          practice.selected = null;
          renderPractice();
        });
      }
    }

    function render() {
      root.querySelectorAll('[data-tab]').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
      if (tab === 'calc') renderCalc();
      else if (tab === 'same') renderSame();
      else if (tab === 'bits') renderBits();
      else renderPractice();
    }

    root.addEventListener('click', (e) => {
      const tabBtn = e.target.closest('[data-tab]');
      if (tabBtn) {
        tab = tabBtn.dataset.tab;
        render();
      }
    });

    if (ctx.isDone()) {
      Object.keys(tasks).forEach((k) => (tasks[k] = true));
      setLabStatus(root, 'Tamamlandı', true);
    } else {
      setLabStatus(root, '4 görevden 0 tamam', false);
    }
    renderMissions();
    render();
  },
};
