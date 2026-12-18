import { icon } from '../ui/icons.js';
import { escapeHtml as esc } from '../ui/utils.js';
import { labHeader, setLabStatus, markDone } from './shared.js';

const SCEN = {
  ofis: {
    label: 'Vaka 1 · Ofis Ağı: İsim çözümlenmiyor',
    short: 'Ofis Ağı',
    prompt: 'saha@pc-satis:~$',
    banner: [
      'Bu bir simüle edilmiş saha terminalidir. Gerçek sistemlere bağlanmaz.',
      'Senaryo: Satış ekibindeki bir kullanıcı intranet uygulamasına "intranet.corp" adıyla erişemiyor.',
      'İpucu: "help" yazabilir veya sağdaki komut önerilerine tıklayabilirsin.',
    ].join('\n'),
    tasks: {
      ip: 'IP yapılandırmasını oku (ip addr / ipconfig)',
      net: 'Gateway’e ve dış adrese ping at (192.168.10.1 ve 1.1.1.1)',
      dns: 'intranet.corp için DNS sorgusu yap (nslookup / dig)',
      http: 'Sunucuya IP ile erişimi doğrula (curl http://10.20.20.15)',
      diag: 'Doğru kök neden teşhisini gönder',
    },
    hints: ['ip addr', 'ip route', 'cat /etc/resolv.conf', 'ping 192.168.10.1', 'ping 1.1.1.1', 'nslookup intranet.corp', 'dig intranet.corp', 'ping 10.20.20.15', 'curl -I http://10.20.20.15', 'curl -I http://intranet.corp', 'traceroute 10.20.20.15', 'help'],
    diag: {
      options: [
        'Kullanıcı PC’sinin ağ kablosu kopuk; link yok',
        'İç DNS sunucusunda intranet.corp kaydı eksik/yanlış (iç zone sorunu)',
        'Varsayılan ağ geçidi 192.168.10.1 arızalı',
        'Sunucu 10.20.20.15 tamamen kapalı; ping bile gitmiyor',
      ],
      correct: 1,
      explain: 'IP, gateway, dış erişim ve sunucuya IP ile erişim çalışıyor; yalnızca intranet.corp ismi iç DNS’te NXDOMAIN dönüyor. Sorun iç DNS zone’undaki kayıtta (eksik/yanlış A kaydı veya yanlış zone/forwarder). Çözüm: DNS sunucusunda kaydı doğrulayıp düzeltmek, TTL ve istemci önbelleğini kontrol etmek.',
    },
  },
  sunucu: {
    label: 'Vaka 2 · Sunucu Odası: HTTPS servisi yanıt vermiyor',
    short: 'Sunucu Odası',
    prompt: 'saha@app-srv-02:~$',
    banner: [
      'Bu bir simüle edilmiş sunucu terminalidir. Gerçek sistemlere bağlanmaz.',
      'Senaryo: Uygulama sunucusuna https://app.corp adresinden erişilemiyor; kullanıcılar "bağlantı kurulamadı" hatası alıyor.',
      'İpucu: Ağ yapılandırmasını, dinlenen portları ve servis durumunu kontrol et. "help" komutları listeler.',
    ].join('\n'),
    tasks: {
      ip: 'IP ve rota bilgisini doğrula (ip addr / ip route)',
      ports: 'Dinlenen portları incele (ss -tulpn)',
      svc: 'nginx servis durumunu kontrol et (systemctl status nginx)',
      port: '443 portunu / HTTPS’i test et (nc -zv 127.0.0.1 443 veya curl -I https://localhost)',
      fix: 'Servisi yeniden başlat ve HTTPS’i doğrula (sudo systemctl restart nginx → curl)',
      diag: 'Doğru kök neden teşhisini gönder',
    },
    hints: ['ip addr', 'ip route', 'ss -tulpn', 'systemctl status nginx', 'journalctl -u nginx -n 8', 'curl -I https://localhost', 'nc -zv 127.0.0.1 443', 'nc -zv 127.0.0.1 22', 'sudo systemctl restart nginx', 'curl -I https://localhost', 'dig app.corp', 'help'],
    diag: {
      options: [
        'Varsayılan ağ geçidi 10.20.20.1 yanlış yapılandırılmış',
        'DNS’te app.corp kaydı silinmiş',
        'nginx servisi durmuş; 443 portunda dinleyen servis yok',
        'TLS sertifikasının süresi dolmuş; bu yüzden port kapanmış',
      ],
      correct: 2,
      explain: 'Sunucu ağı sağlam (IP, rota, ping, DNS çalışıyor) ancak 443 portunda dinleyici yok; systemctl nginx servisinin başarısız (failed) olduğunu gösteriyor. Çözüm: servisi yeniden başlatmak, durumunu ve loglarını doğrulamak, HTTPS yanıtını test etmek; kalıcı çözüm için çökme nedenini (uygulama/konfigürasyon/sertifika) incelemek.',
    },
  },
};

const HELP = {
  ofis: [
    ['ip addr | ipconfig /all', 'Arayüz IP/maske/MAC bilgisi'],
    ['ip route | route -n', 'Varsayılan ağ geçidi ve rotalar'],
    ['cat /etc/resolv.conf', 'Yapılandırılmış DNS sunucusu'],
    ['ping -c 3 <hedef>', 'ICMP erişim testi (IP veya isim)'],
    ['traceroute <hedef>', 'Hedefe giden atlamalar'],
    ['nslookup <isim> [sunucu]', 'DNS sorgusu (Windows tarzı çıktı)'],
    ['dig [@sunucu] <isim>', 'DNS sorgusu (ayrıntılı)'],
    ['curl -I <URL>', 'HTTP/HTTPS başlık testi'],
    ['nc -zv <host> <port>', 'TCP port testi'],
    ['ss -tulpn', 'Yerel dinlenen portlar'],
    ['clear', 'Ekranı temizle'],
  ],
  sunucu: [
    ['ip addr | ip route', 'Arayüz ve rota bilgisi'],
    ['ping -c 3 <hedef>', 'Erişim testi (gateway, DNS, kendisi)'],
    ['ss -tulpn | netstat -tulpn', 'Dinlenen TCP/UDP portları ve süreçler'],
    ['systemctl status nginx', 'nginx servis durumu'],
    ['journalctl -u nginx -n 8', 'nginx servis logları'],
    ['nginx -t', 'nginx konfigürasyon testi'],
    ['curl -I <URL>', 'HTTPS yanıt testi'],
    ['nc -zv <host> <port>', 'TCP port testi'],
    ['dig <isim>', 'DNS sorgusu'],
    ['sudo systemctl restart nginx', 'Servisi yeniden başlat'],
    ['clear', 'Ekranı temizle'],
  ],
};

function pingOutput(host, ip, ttl, ms) {
  const t = ms.toFixed(2);
  return `PING ${host} (${ip}) 56(84) bytes of data.
64 bytes from ${ip}: icmp_seq=1 ttl=${ttl} time=${t} ms
64 bytes from ${ip}: icmp_seq=2 ttl=${ttl} time=${(ms + 0.3).toFixed(2)} ms
64 bytes from ${ip}: icmp_seq=3 ttl=${ttl} time=${(Math.max(0.2, ms - 0.2)).toFixed(2)} ms

--- ${host} ping statistics ---
3 packets transmitted, 3 received, 0% packet loss, time 2003ms
rtt min/avg/max/mdev = ${(Math.max(0.2, ms - 0.4)).toFixed(2)}/${t}/${(ms + 0.5).toFixed(2)}/0.15 ms`;
}

function extractTarget(low) {
  const tokens = low.split(' ').filter(Boolean);
  for (let i = 1; i < tokens.length; i += 1) {
    const t = tokens[i];
    if (t.startsWith('-')) {
      if (/^-\w+$/.test(t) && ['-c', '-w', '-W', '-i', '-s', '-t', '-n'].includes(t)) i += 1; // flag with numeric arg
      continue;
    }
    if (/^\d+$/.test(t)) continue;
    return t;
  }
  return '';
}

export default {
  id: 'terminal',
  num: '11',
  title: 'Saha Terminali',
  short: 'Saha Terminali',
  desc: 'İki gerçekçi vakada komutları kendiniz çalıştırın: IP/rota, ping, DNS, port, servis ve HTTP testleriyle kanıt toplayıp teşhisi doğrulayın.',
  category: 'Saha / Arıza',
  chapters: ['ch11'],
  minutes: 14,
  difficulty: 'Orta → İleri',
  accent: '#d9562c',
  icon: 'terminal',
  mount(root, ctx) {
    let scenarioId = 'ofis';
    const state = {
      ofis: { pingGw: false, pingExt: false },
      sunucu: { nginxRunning: false, restarted: false },
    };
    const tasks = {
      ofis: { ip: false, net: false, dns: false, http: false, diag: false },
      sunucu: { ip: false, ports: false, svc: false, port: false, fix: false, diag: false },
    };
    const doneScenarios = new Set();
    const transcripts = { ofis: '', sunucu: '' };
    const histories = { ofis: [], sunucu: [] };
    const histPtr = { ofis: -1, sunucu: -1 };
    let diagChoice = { ofis: null, sunucu: null };
    let diagFeedback = { ofis: '', sunucu: '' };

    root.innerHTML = `<div class="lab-shell">
      ${labHeader('LAB 11', 'Saha Terminali · Teşhis ve Komut')}
      <div class="lab-body">
        <div class="lab-intro">
          <h2>Komutları sen çalıştır, kanıtı sen topla</h2>
          <p>İki vaka arasında geçiş yapabilirsin. Her vakada sağdaki görevleri tamamla: yapılandırmayı oku, ağ/servis testlerini yap, kanıtları gör ve doğru teşhisi gönder. Komutları yazıp Enter’a bas veya önerilere tıkla. <strong>↑ / ↓</strong> tuşları komut geçmişini getirir.</p>
        </div>
        <div class="term-layout">
          <div class="terminal">
            <div class="term-bar">
              <div class="term-bar-left"><span class="dots"><i></i><i></i><i></i></span><span>ssh · saha@netlab</span></div>
              <select data-scen-select aria-label="Vaka seç">
                <option value="ofis">Vaka 1 · Ofis Ağı</option>
                <option value="sunucu">Vaka 2 · Sunucu Odası</option>
              </select>
            </div>
            <div class="term-output" data-term-out tabindex="0" aria-live="polite" aria-label="Terminal çıktısı"></div>
            <div class="term-input-row">
              <span class="term-prompt" data-prompt></span>
              <input class="term-input" data-term-in type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="komut yaz veya 'help'…" aria-label="Komut girin" />
            </div>
          </div>
          <div class="term-side" data-side></div>
        </div>
      </div>
    </div>`;
    const $ = (s) => root.querySelector(s);
    const outEl = $('[data-term-out]');
    const inputEl = $('[data-term-in]');
    const sideEl = $('[data-side]');
    const scenSelect = $('[data-scen-select]');

    function currentTasks() {
      return tasks[scenarioId];
    }

    function allTasksDone(id) {
      return Object.values(tasks[id]).every(Boolean);
    }

    function scenarioCount() {
      return doneScenarios.size;
    }

    function updateStatus() {
      const n = scenarioCount();
      if (n === 2) {
        setLabStatus(root, 'Tamamlandı', true);
        markDone(root, ctx, 'Saha Terminali tamamlandı: iki vakada kanıt toplayıp doğru teşhisi koydun.');
      } else {
        setLabStatus(root, `${n} / 2 vaka`, false);
      }
    }

    function pushTranscript(linesHtml) {
      transcripts[scenarioId] += linesHtml;
      if (scenarioId === SCENARIO_ACTIVE()) {
        outEl.innerHTML = transcripts[scenarioId];
        outEl.scrollTop = outEl.scrollHeight;
      }
    }

    function SCENARIO_ACTIVE() {
      return scenarioId;
    }

    function appendEntry(cmd, outputHtml = '', cls = '') {
      const sc = SCEN;
      const entry = `<div class="t-cmd-entry"><span class="t-prompt">${esc(sc[scenarioId].prompt)}</span> <span class="t-cmd">${esc(cmd)}</span></div>${outputHtml ? `<div class="${cls}">${outputHtml}</div>` : ''}\n`;
      pushTranscript(entry);
    }

    function fmt(text) {
      return esc(text);
    }

    function taskLabels(id) {
      return SCEN[id].tasks;
    }

    function markTask(key) {
      if (tasks[scenarioId][key]) return;
      tasks[scenarioId][key] = true;
    }

    function checkScenarioComplete(id) {
      if (!allTasksDone(id) || doneScenarios.has(id)) return;
      doneScenarios.add(id);
      if (scenarioId === id) {
        const msg = `\n<span class="t-ok">✔ Vaka tamamlandı: ${esc(SCEN[id].label)}</span>\n`;
        pushTranscript(msg);
      }
      updateStatus();
      renderSide();
      if (doneScenarios.size < 2) ctx.toast(`${SCEN[id].short} vakası tamamlandı! Diğer vakayı da çözebilirsin.`);
    }

    /* ------------------------------------------------------------ komut yorumlayıcı */
    function runOfis(low, raw) {
      const st = state.ofis;
      // ortak komutlar
      const common = runCommon(low);
      if (common) return common;
      if (/^(ip addr|ip a|ip -br addr|ipconfig(\s+\/all)?|ifconfig)$/.test(low)) {
        markTask('ip');
        return { html: fmt(`1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536
    inet 127.0.0.1/8 scope host lo
2: eth0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 state UP
    link/ether 00:1a:2b:00:00:57 brd ff:ff:ff:ff:ff:ff
    inet 192.168.10.57/24 brd 192.168.10.255 scope global dynamic eth0
       valid_lft 28120sec preferred_lft 28120sec
    default via 192.168.10.1 dev eth0 proto dhcp src 192.168.10.57 metric 100`) };
      }
      if (/^(ip route|route -n|route print)$/.test(low)) {
        markTask('ip');
        return { html: fmt(`default via 192.168.10.1 dev eth0 proto dhcp src 192.168.10.57 metric 100
192.168.10.0/24 dev eth0 proto kernel scope link src 192.168.10.57 metric 100`) };
      }
      if (low === 'cat /etc/resolv.conf') {
        return { html: fmt(`# Generated by NetworkManager (DHCP)
search corp
nameserver 192.168.10.53`) };
      }
      if (low === 'cat /etc/hosts') {
        return { html: fmt(`127.0.0.1       localhost
127.0.1.1       pc-satis
# intranet.corp için statik kayıt yok — isimler DNS'ten çözülür`) };
      }
      if (low.startsWith('ping')) {
        const target = extractTarget(low);
        if (!target) return { html: '<span class="t-err">Kullanım: ping -c 3 &lt;hedef&gt;</span>' };
        if (target === '192.168.10.1') {
          st.pingGw = true;
          if (st.pingGw && st.pingExt) markTask('net');
          return { html: fmt(pingOutput('192.168.10.1', '192.168.10.1', 64, 1.2)) };
        }
        if (target === '1.1.1.1' || target === '8.8.8.8') {
          st.pingExt = true;
          if (st.pingGw && st.pingExt) markTask('net');
          return { html: fmt(pingOutput(target, target, 57, target === '8.8.8.8' ? 15.4 : 13.8)) };
        }
        if (target === '10.20.20.15') return { html: fmt(pingOutput('10.20.20.15', '10.20.20.15', 62, 2.4)) };
        if (target === 'intranet.corp') return { html: '<span class="t-err">ping: intranet.corp: Name or service not known</span>' };
        return { html: '<span class="t-err">ping: ' + esc(target) + ': Name or service not known (veya yanıt yok)</span>' };
      }
      if (low.startsWith('traceroute') || low.startsWith('tracert')) {
        const target = extractTarget(low);
        if (target === '10.20.20.15') {
          return { html: fmt(`traceroute to 10.20.20.15 (10.20.20.15), 30 hops max, 60 byte packets
 1  _gateway (192.168.10.1)  1.104 ms  1.012 ms  0.978 ms
 2  core-r1 (10.0.0.2)  2.410 ms  2.280 ms  2.190 ms
 3  intranet-srv (10.20.20.15)  2.870 ms  2.612 ms  2.530 ms`) };
        }
        if (target === 'intranet.corp') return { html: '<span class="t-err">traceroute: intranet.corp: Name or service not known</span>' };
        return { html: `<span class="t-warn">traceroute: ${esc(target || 'hedef')} için yanıt alınamadı.</span>` };
      }
      if (low.startsWith('nslookup')) {
        const tokens = raw.split(/\s+/).slice(1).filter(Boolean);
        const name = tokens[0] || '';
        const server = tokens[1] || '192.168.10.53';
        if (!name) return { html: '<span class="t-err">Kullanım: nslookup &lt;isim&gt; [sunucu]</span>' };
        if (name.toLowerCase() === 'intranet.corp') {
          markTask('dns');
          const srvLabel = server === '1.1.1.1' ? '1.1.1.1 (public resolver)' : '192.168.10.53 (iç DNS)';
          return { html: `<span class="t-warn">Server:  ${esc(srvLabel)}\nAddress: ${esc(server)}#53\n\n** server can't find intranet.corp: NXDOMAIN</span>\n<span class="t-comment">Not: ${server === '1.1.1.1' ? '1.1.1.1 iç alan adını bilemez; iç isimler için iç DNS kullanılmalı.' : 'İç DNS "bu isim corp zone’unda yok" diyor. Kayıt eksik veya yanlış zone/forwarder olabilir.'}</span>` };
        }
        if (name.toLowerCase() === 'example.com' || name.toLowerCase() === 'www.example.com') {
          return { html: fmt(`Server:  192.168.10.53
Address: 192.168.10.53#53

Non-authoritative answer:
Name:    ${name.toLowerCase()}
Address: 203.0.113.80`) };
        }
        return { html: `<span class="t-warn">Server:  ${esc(server)}\nAddress: ${esc(server)}#53\n\n** server can't find ${esc(name)}: NXDOMAIN</span>` };
      }
      if (low.startsWith('dig') || low.startsWith('host ')) {
        const tokens = raw.split(/\s+/).slice(1).filter(Boolean);
        let server = '192.168.10.53';
        let name = '';
        tokens.forEach((t) => {
          if (t.startsWith('@')) server = t.slice(1);
          else if (t.startsWith('-')) return;
          else if (['A', 'AAAA', 'MX', 'TXT', 'NS', 'CNAME', 'PTR', 'ANY', '+short', '+trace'].includes(t.toUpperCase()) || t.startsWith('+')) return;
          else if (!name) name = t;
        });
        if (!name) return { html: '<span class="t-err">Kullanım: dig [@sunucu] &lt;isim&gt;</span>' };
        const nm = name.toLowerCase();
        if (nm === 'intranet.corp') {
          markTask('dns');
          return { html: `<span class="t-warn">; &lt;&lt;&gt;&gt; DiG 9.18.28 &lt;&lt;&gt;&gt; ${esc(nm)} A
;; global options: +cmd
;; -&gt;&gt;HEADER&lt;&lt;- opcode: QUERY, status: NXDOMAIN, id: 41821
;; flags: qr aa rd; QUERY: 1, ANSWER: 0, AUTHORITY: 1, ADDITIONAL: 0

;; QUESTION SECTION:
;${esc(nm)}.                    IN      A

;; AUTHORITY SECTION:
corp.                   300     IN      SOA     ns1.corp. hostmaster.corp. (
                                      2026121801 ; serial
                                      3600       ; refresh
                                      900        ; retry
                                      604800     ; expire
                                      300 )      ; minimum TTL

;; Query time: 2 msec
;; SERVER: ${esc(server)}#53(${esc(server)}) (UDP)</span>
<span class="t-comment">Yorum: NXDOMAIN = bu isim zone’da yok. example.com gibi dış isimler çalışıyorsa sorun yalnızca iç kayıttadır.</span>` };
        }
        if (nm === 'example.com' || nm === 'www.example.com') {
          return { html: fmt(`;; ->>HEADER<<- opcode: QUERY, status: NOERROR, id: 31822
;; QUESTION SECTION:
;${nm}.                    IN      A
;; ANSWER SECTION:
${nm}.             300     IN      A       203.0.113.80
;; Query time: 3 msec
;; SERVER: ${server}#53(${server}) (UDP)`) };
        }
        return { html: `<span class="t-warn">;; -&gt;&gt;HEADER&lt;&lt;- opcode: QUERY, status: NXDOMAIN, id: 51102\n;; SERVER: ${esc(server)}#53(${esc(server)}) (UDP)\n;; QUESTION SECTION:\n;${esc(nm)}. IN A\n;; Query time: 2 msec</span>` };
      }
      if (low.startsWith('curl')) {
        const m = raw.match(/(https?:\/\/[^\s'"]+)/i);
        if (!m) return { html: '<span class="t-err">Kullanım: curl -I &lt;URL&gt; (ör. curl -I http://10.20.20.15)</span>' };
        const url = m[1];
        const host = (url.match(/^https?:\/\/([^\/:\s]+)/i) || [])[1]?.toLowerCase() || '';
        if (host === 'intranet.corp') {
          return { html: '<span class="t-err">curl: (6) Could not resolve host: intranet.corp</span>\n<span class="t-comment">İsim çözümlenemediği için TCP bağlantısı hiç başlamadı.</span>' };
        }
        if (host === '10.20.20.15') {
          markTask('http');
          return { html: `<span class="t-ok">HTTP/1.1 200 OK
Date: Fri, 18 Dec 2026 09:42:11 GMT
Server: nginx/1.24.0
Content-Type: text/html; charset=utf-8
Content-Length: 1842
Connection: keep-alive</span>\n<span class="t-comment">Sunucu IP ile sağlıklı yanıt veriyor → sorun sunucuda veya ağda değil, isim çözümlemede.</span>` };
        }
        if (host === 'example.com' || host === 'www.example.com') {
          return { html: '<span class="t-ok">HTTP/1.1 200 OK\nServer: edge\nContent-Type: text/html</span>' };
        }
        return { html: `<span class="t-err">curl: (6) Could not resolve host: ${esc(host || 'hedef')}</span>` };
      }
      if (low.startsWith('nc ')) {
        const tokens = raw.split(/\s+/).slice(1).filter((t) => !t.startsWith('-'));
        const host = tokens[0];
        const port = tokens[1];
        if (!host || !port) return { html: '<span class="t-err">Kullanım: nc -zv &lt;host&gt; &lt;port&gt;</span>' };
        if (host === '10.20.20.15' && port === '80') return { html: `<span class="t-ok">Connection to 10.20.20.15 80 port [tcp/http] succeeded!</span>` };
        if (host === '10.20.20.15' && port === '443') return { html: '<span class="t-err">nc: connect to 10.20.20.15 port 443 (tcp) failed: Connection refused</span>' };
        return { html: `<span class="t-ok">Connection to ${esc(host)} ${esc(port)} port [tcp/*] succeeded!</span>` };
      }
      if (/^(ss -tulpn|netstat -tulpn|netstat -ano)$/.test(low)) {
        return { html: fmt(`Netid State  Recv-Q Send-Q Local Address:Port   Peer Address:Port  Process
udp   UNCONN 0      0      127.0.0.53:53        0.0.0.0:*          users:(("systemd-resolve",pid=612,fd=14))
tcp   LISTEN 0      128    0.0.0.0:22           0.0.0.0:*          users:(("sshd",pid=745,fd=3))
tcp   LISTEN 0      4096   127.0.0.1:631        0.0.0.0:*          users:(("cupsd",pid=901,fd=7))`) };
      }
      if (low.startsWith('systemctl')) {
        return { html: '<span class="t-err">Bu istemci makinesinde yönetilen bir nginx servisi yok. Sunucu vakasına geçmeyi dene.</span>' };
      }
      return null;
    }

    function runSunucu(low, raw) {
      const st = state.sunucu;
      const common = runCommon(low);
      if (common) return common;
      if (/^(ip addr|ip a|ip -br addr|ipconfig(\s+\/all)?|ifconfig)$/.test(low)) {
        markTask('ip');
        return { html: fmt(`1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536
    inet 127.0.0.1/8 scope host lo
2: eth0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 state UP
    link/ether 52:54:00:12:34:56 brd ff:ff:ff:ff:ff:ff
    inet 10.20.20.30/24 brd 10.20.20.255 scope global eth0
       valid_lft forever preferred_lft forever`) };
      }
      if (/^(ip route|route -n|route print)$/.test(low)) {
        markTask('ip');
        return { html: fmt(`default via 10.20.20.1 dev eth0 proto static
10.20.20.0/24 dev eth0 proto kernel scope link src 10.20.20.30`) };
      }
      if (low === 'cat /etc/resolv.conf') return { html: fmt(`nameserver 10.20.20.10\nsearch corp`) };
      if (low === 'cat /etc/hosts') return { html: fmt(`127.0.0.1 localhost\n127.0.1.1 app-srv-02\n10.20.20.30 app.corp`) };
      if (low.startsWith('ping')) {
        const target = extractTarget(low);
        if (!target) return { html: '<span class="t-err">Kullanım: ping -c 3 &lt;hedef&gt;</span>' };
        if (target === '10.20.20.1') return { html: fmt(pingOutput('10.20.20.1', '10.20.20.1', 64, 0.7)) };
        if (target === '10.20.20.10') return { html: fmt(pingOutput('10.20.20.10', '10.20.20.10', 64, 1.1)) };
        if (target === '10.20.20.30' || target === 'localhost' || target === '127.0.0.1') return { html: fmt(pingOutput(target, '127.0.0.1', 64, 0.05)) };
        if (target === 'app.corp') return { html: fmt(pingOutput('10.20.20.30', '10.20.20.30', 64, 0.08)) };
        if (target === '10.20.20.15') return { html: fmt(pingOutput('10.20.20.15', '10.20.20.15', 62, 1.9)) };
        return { html: `<span class="t-err">ping: ${esc(target)}: Name or service not known (veya yanıt yok)</span>` };
      }
      if (/^(ss -tulpn|netstat -tulpn|netstat -ano|ss -tan)$/.test(low)) {
        markTask('ports');
        if (st.nginxRunning) {
          if (st.restarted) markTask('fix');
          return { html: `<span class="t-ok">Netid State  Recv-Q Send-Q Local Address:Port   Peer Address:Port  Process
tcp   LISTEN 0      511    0.0.0.0:443         0.0.0.0:*          users:(("nginx",pid=2241,fd=6))
tcp   LISTEN 0      511    0.0.0.0:80          0.0.0.0:*          users:(("nginx",pid=2241,fd=7))
tcp   LISTEN 0      128    0.0.0.0:22          0.0.0.0:*          users:(("sshd",pid=812,fd=3))</span>` };
        }
        return { html: fmt(`Netid State  Recv-Q Send-Q Local Address:Port   Peer Address:Port  Process
udp   UNCONN 0      0      127.0.0.53:53       0.0.0.0:*          users:(("systemd-resolve",pid=604,fd=14))
tcp   LISTEN 0      128    0.0.0.0:22          0.0.0.0:*          users:(("sshd",pid=812,fd=3))
# Dikkat: 443 (HTTPS) portunu dinleyen bir süreç YOK.`) + '\n<span class="t-warn">443 portu dinlenmiyor — uygulama servisi çalışmıyor olabilir.</span>' };
      }
      if (low.startsWith('systemctl status nginx')) {
        markTask('svc');
        if (st.nginxRunning) {
          return { html: `<span class="t-ok">● nginx.service - A high performance web server and a reverse proxy server
     Loaded: loaded (/lib/systemd/system/nginx.service; enabled; preset: enabled)
     Active: active (running) since Fri 2026-12-18 09:47:02 UTC; 12s ago
       Docs: man:nginx(8)
   Main PID: 2241 (nginx)
      Tasks: 2 (limit: 4588)
     Memory: 4.8M
        CPU: 18ms
     CGroup: /system.slice/nginx.service
             ├─2241 "nginx: master process /usr/sbin/nginx -g daemon on; master_process on;"
             └─2242 "nginx: worker process"</span>` };
        }
        return { html: `<span class="t-err">× nginx.service - A high performance web server and a reverse proxy server
     Loaded: loaded (/lib/systemd/system/nginx.service; enabled; preset: enabled)
     Active: failed (Result: exit-code) since Fri 2026-12-18 09:02:11 UTC; 38min ago
   Duration: 4.812s
       Docs: man:nginx(8)
    Process: 2188 ExecStart=/usr/sbin/nginx -g "daemon on; master_process on;" (code=exited, status=1/FAILURE)
   Main PID: 2188 (code=exited, status=1/FAILURE)
        CPU: 42ms

Dec 18 09:02:11 app-srv-02 systemd[1]: nginx.service: Start request repeated too quickly.
Dec 18 09:02:11 app-srv-02 systemd[1]: Failed to start nginx.service.</span>\n<span class="t-comment">Servis failed durumda; bu yüzden 443 portunda dinleyici yok.</span>` };
      }
      if (low.startsWith('journalctl')) {
        markTask('svc');
        const base = `Dec 18 09:01:58 app-srv-02 systemd[1]: Starting nginx.service - A high performance web server...
Dec 18 09:01:58 app-srv-02 nginx[2140]: nginx: [warn] "ssl_stapling" ignored, no OCSP responder URL
Dec 18 09:01:59 app-srv-02 nginx[2140]: worker process 2142 exited on signal 11 (core dumped)
Dec 18 09:02:00 app-srv-02 systemd[1]: nginx.service: Main process exited, code=exited, status=1/FAILURE
Dec 18 09:02:00 app-srv-02 systemd[1]: nginx.service: Failed with result 'exit-code'.
Dec 18 09:02:01 app-srv-02 systemd[1]: nginx.service: Scheduled restart job, restart counter is at 5.
Dec 18 09:02:11 app-srv-02 systemd[1]: nginx.service: Start request repeated too quickly.
Dec 18 09:02:11 app-srv-02 systemd[1]: Failed to start nginx.service.`;
        if (st.nginxRunning) return { html: `<span class="t-ok">Dec 18 09:47:01 app-srv-02 systemd[1]: Starting nginx.service...
Dec 18 09:47:02 app-srv-02 nginx[2238]: nginx: configuration file /etc/nginx/nginx.conf test is successful
Dec 18 09:47:02 app-srv-02 systemd[1]: Started nginx.service.</span>` };
        return { html: fmt(base) };
      }
      if (low === 'nginx -t' || low === 'sudo nginx -t') {
        return { html: '<span class="t-ok">nginx: the configuration file /etc/nginx/nginx.conf syntax is ok\nnginx: configuration file /etc/nginx/nginx.conf test is successful</span>' };
      }
      if (/^(sudo )?systemctl (restart|start) nginx(\.service)?$/.test(low)) {
        if (st.nginxRunning) {
          st.restarted = true;
          return { html: '<span class="t-ok">nginx.service is already active; restart completed. Doğrulamak için curl -I https://localhost çalıştır.</span>' };
        }
        st.nginxRunning = true;
        st.restarted = true;
        markTask('svc');
        return { html: '<span class="t-ok">nginx.service restarted successfully.</span>\n<span class="t-comment">Şimdi doğrula: curl -I https://localhost ve/veya ss -tulpn çalıştır.</span>' };
      }
      if (low.startsWith('curl')) {
        const m = raw.match(/(https?:\/\/[^\s'"]+)/i);
        if (!m) return { html: '<span class="t-err">Kullanım: curl -I https://localhost</span>' };
        const url = m[1];
        const isHttps = /^https:\/\//i.test(url);
        const host = (url.match(/^https?:\/\/([^\/:\s]+)/i) || [])[1]?.toLowerCase() || '';
        const localHosts = ['localhost', '127.0.0.1', '10.20.20.30', 'app.corp'];
        if (localHosts.includes(host)) {
          if (!isHttps) {
            return { html: '<span class="t-err">curl: (7) Failed to connect to ' + esc(host) + ' port 80: Couldn\'t connect to server (80 portu kapalı; HTTPS için https:// kullanın)</span>' };
          }
          if (!st.nginxRunning) {
            markTask('port');
            return { html: `<span class="t-err">curl: (7) Failed to connect to ${esc(host)} port 443 after 0 ms: Couldn't connect to server\n<span class="t-comment">443 portunda dinleyen servis yok. Ağ yolu değil, uygulama/servis katmanı sorunu gibi görünüyor.</span></span>` };
          }
          if (st.restarted) markTask('fix');
          return { html: `<span class="t-ok">HTTP/1.1 200 OK
Date: Fri, 18 Dec 2026 09:47:15 GMT
Server: nginx/1.24.0 (Ubuntu)
Content-Type: text/html; charset=utf-8
Content-Length: 612
Connection: keep-alive</span>` };
        }
        return { html: `<span class="t-err">curl: (6) Could not resolve host: ${esc(host || 'hedef')}</span>` };
      }
      if (low.startsWith('nc ')) {
        const tokens = raw.split(/\s+/).slice(1).filter((t) => !t.startsWith('-'));
        const host = tokens[0];
        const port = tokens[1];
        if (!host || !port) return { html: '<span class="t-err">Kullanım: nc -zv &lt;host&gt; &lt;port&gt;</span>' };
        const local = ['127.0.0.1', 'localhost', '10.20.20.30', 'app.corp'];
        if (local.includes(host)) {
          if (port === '443') {
            markTask('port');
            if (!st.nginxRunning) return { html: `<span class="t-err">nc: connect to ${esc(host)} port 443 (tcp) failed: Connection refused</span>` };
            if (st.restarted) markTask('fix');
            return { html: `<span class="t-ok">Connection to ${esc(host)} 443 port [tcp/https] succeeded!</span>` };
          }
          if (port === '22') return { html: `<span class="t-ok">Connection to ${esc(host)} 22 port [tcp/ssh] succeeded!</span>` };
          if (port === '80') return { html: st.nginxRunning ? `<span class="t-ok">Connection to ${esc(host)} 80 port [tcp/http] succeeded!</span>` : `<span class="t-err">nc: connect to ${esc(host)} port 80 (tcp) failed: Connection refused</span>` };
        }
        return { html: `<span class="t-err">nc: connect to ${esc(host)} port ${esc(port)} (tcp) failed: Connection timed out</span>` };
      }
      if (low.startsWith('dig ') || low.startsWith('nslookup ') || low.startsWith('host ')) {
        const tokens = raw.split(/\s+/).slice(1).filter((t) => !t.startsWith('-') && !t.startsWith('@'));
        const name = (tokens[0] || '').toLowerCase();
        if (name === 'app.corp' || name === '10.20.20.30') {
          return { html: fmt(`;; ANSWER SECTION:
app.corp.           300     IN      A       10.20.20.30
;; SERVER: 10.20.20.10#53 (UDP)`) };
        }
        return { html: `<span class="t-warn">;; status: NXDOMAIN\n;; SERVER: 10.20.20.10#53 (UDP)\n;; ${esc(name || 'isim')} bu zone’da bulunamadı.</span>` };
      }
      return null;
    }

    function runCommon(low) {
      if (low === 'help' || low === '?' || low === 'yardim') {
        const rows = HELP[scenarioId];
        return { html: `<span class="t-comment">Kullanılabilir komutlar (${esc(SCEN[scenarioId].short)}):</span>\n` + rows.map(([c, d]) => `  <span class="t-ok">${esc(c.padEnd(34))}</span> ${esc(d)}`).join('\n') + `\n  <span class="t-ok">${esc('whoami · hostname · date · history'.padEnd(34))}</span> Oturum bilgileri / komut geçmişi\n  <span class="t-ok">${esc('clear'.padEnd(34))}</span> Ekranı temizle` };
      }
      if (low === 'clear' || low === 'cls') return { clear: true };
      if (low === 'whoami') return { html: 'saha' };
      if (low === 'hostname') return { html: scenarioId === 'ofis' ? 'pc-satis' : 'app-srv-02' };
      if (low === 'date') return { html: 'Fri Dec 18 09:44:17 UTC 2026' };
      if (low === 'history') {
        const h = histories[scenarioId];
        return { html: h.length ? h.map((c, i) => `  ${String(i + 1).padStart(3)}  ${esc(c)}`).join('\n') : '<span class="t-comment">Henüz komut geçmişi yok.</span>' };
      }
      return null;
    }

    function executeCommand(rawValue) {
      const raw = rawValue.trim();
      if (!raw) return;
      histories[scenarioId].push(raw);
      histPtr[scenarioId] = histories[scenarioId].length;
      if (histPtr[scenarioId] > 20) {
        // çok uzun geçmişi kırp (opsiyonel)
      }
      const low = raw.toLowerCase().replace(/\s+/g, ' ');
      // Komutu önce geçici olarak ekrana yaz (clear haricinde)
      if (low === 'clear' || low === 'cls') {
        transcripts[scenarioId] = '';
        outEl.innerHTML = '';
        return;
      }
      let res = scenarioId === 'ofis' ? runOfis(low, raw) : runSunucu(low, raw);
      if (!res) {
        res = { html: `<span class="t-err">komut bulunamadı: ${esc(raw.split(/\s+/)[0])}. Desteklenen komutlar için 'help' yazın.</span>` };
      }
      const html = res.html || '';
      const entryHtml = `<div class="t-cmd-entry"><span class="t-prompt">${esc(SCEN[scenarioId].prompt)}</span> <span class="t-cmd">${esc(raw)}</span></div>${html ? `<div class="t-out">${html}</div>` : ''}\n`;
      pushTranscript(entryHtml);
      // Görev tamamlanma kontrolü: komut sonrası hangi task'lar işaretlendiyse renderSide yap
      renderSide();
      checkScenarioComplete(scenarioId);
    }

    /* ------------------------------------------------------------ yan panel */
    function renderSide() {
      const sc = SCEN[scenarioId];
      const t = tasks[scenarioId];
      const doneCount = Object.values(t).filter(Boolean).length;
      const total = Object.keys(t).length;
      const isDone = doneScenarios.has(scenarioId);
      sideEl.innerHTML = `
        <div class="lab-panel solid">
          <h4>Vaka görevleri · ${doneCount} / ${total}</h4>
          <ul class="lab-missions">
            ${Object.entries(sc.tasks).map(([key, label]) => `<li class="lab-mission ${t[key] ? 'done' : ''}"><span class="box">${t[key] ? '✓' : ''}</span><span>${esc(label)}</span></li>`).join('')}
          </ul>
        </div>
        <div class="lab-panel">
          <h4>Komut önerileri</h4>
          <div class="term-hint-list">
            ${sc.hints.map((h) => `<button type="button" class="term-hint" data-hint="${esc(h)}">${esc(h)}</button>`).join('')}
          </div>
        </div>
        <div class="lab-panel ${isDone ? 'accent' : 'solid'}">
          <h4>Teşhis</h4>
          ${
            isDone
              ? `<div class="lab-feedback is-ok"><strong>Vaka çözüldü.</strong> ${esc(sc.diag.explain)}</div>`
              : `<div class="term-diagnosis">
                  <select class="select" data-diag-select aria-label="Kök neden teşhisi">
                    <option value="">Kök nedeni seç…</option>
                    ${sc.diag.options.map((o, i) => `<option value="${i}" ${diagChoice[scenarioId] === i ? 'selected' : ''}>${esc(o)}</option>`).join('')}
                  </select>
                  <button type="button" class="btn btn-primary btn-sm" data-diag-submit>${icon('target', 14)} Teşhisi gönder</button>
                  ${diagFeedback[scenarioId] ? `<div class="lab-feedback ${t.diag ? 'is-info' : 'is-bad'}">${esc(diagFeedback[scenarioId])}</div>` : `<p class="lab-note" style="margin:0">Kanıtları topladıktan sonra doğru kök nedeni seç. Teşhisin doğruysa tüm görevler tamamlandığında vaka kapanır.</p>`}
                </div>`
          }
        </div>
        ${
          isDone
            ? ''
            : `<div class="lab-panel"><h4>Kalan görevler</h4><p class="lab-note" style="margin:0">${Object.entries(sc.tasks)
                .filter(([key]) => !t[key])
                .map(([, label]) => '• ' + esc(label))
                .join('<br>')}</p></div>`
        }`;

      // olaylar
      sideEl.querySelectorAll('[data-hint]').forEach((btn) => {
        btn.addEventListener('click', () => {
          inputEl.value = btn.dataset.hint;
          executeCommand(btn.dataset.hint);
          inputEl.value = '';
          inputEl.focus();
        });
      });
      const sel = sideEl.querySelector('[data-diag-select]');
      if (sel) {
        sel.addEventListener('change', () => {
          diagChoice[scenarioId] = sel.value === '' ? null : Number(sel.value);
        });
      }
      const submit = sideEl.querySelector('[data-diag-submit]');
      if (submit) {
        submit.addEventListener('click', () => {
          if (diagChoice[scenarioId] === null) {
            diagFeedback[scenarioId] = 'Önce bir kök neden seç.';
            renderSide();
            return;
          }
          if (diagChoice[scenarioId] !== sc.diag.correct) {
            diagFeedback[scenarioId] = 'Bu seçim topladığın kanıtlarla uyuşmuyor. IP/gateway/DNS/port testlerinin sonuçlarını tekrar oku.';
            renderSide();
            return;
          }
          markTask('diag');
          diagFeedback[scenarioId] = '';
          const missing = Object.entries(sc.tasks).filter(([key]) => !tasks[scenarioId][key]).map(([, label]) => label);
          if (missing.length) {
            diagFeedback[scenarioId] = 'Teşhis doğru! Ancak kapatmadan önce şu kanıtları da tamamla: ' + missing.join('; ');
          }
          renderSide();
          checkScenarioComplete(scenarioId);
        });
      }
    }

    function switchScenario(id) {
      scenarioId = id;
      scenSelect.value = id;
      $('[data-prompt]').textContent = SCEN[id].prompt;
      if (!transcripts[id]) {
        transcripts[id] = `<span class="t-comment">${esc(SCEN[id].banner)}</span>\n\n`;
      }
      outEl.innerHTML = transcripts[id];
      outEl.scrollTop = outEl.scrollHeight;
      inputEl.value = '';
      inputEl.focus();
      renderSide();
    }

    inputEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        const val = inputEl.value;
        if (val.trim()) {
          executeCommand(val);
          inputEl.value = '';
        }
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        const h = histories[scenarioId];
        if (!h.length) return;
        histPtr[scenarioId] = Math.max(0, (histPtr[scenarioId] ?? h.length) - 1);
        inputEl.value = h[histPtr[scenarioId]] || '';
        setTimeout(() => inputEl.setSelectionRange(inputEl.value.length, inputEl.value.length), 0);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        const h = histories[scenarioId];
        if (!h.length) return;
        histPtr[scenarioId] = Math.min(h.length, (histPtr[scenarioId] ?? 0) + 1);
        inputEl.value = histPtr[scenarioId] >= h.length ? '' : h[histPtr[scenarioId]];
      }
    });

    scenSelect.addEventListener('change', () => switchScenario(scenSelect.value));

    if (ctx.isDone()) {
      Object.keys(tasks.ofis).forEach((k) => (tasks.ofis[k] = true));
      Object.keys(tasks.sunucu).forEach((k) => (tasks.sunucu[k] = true));
      doneScenarios.add('ofis');
      doneScenarios.add('sunucu');
      state.sunucu.nginxRunning = true;
      state.sunucu.restarted = true;
      diagChoice = { ofis: SCEN.ofis.diag.correct, sunucu: SCEN.sunucu.diag.correct };
      setLabStatus(root, 'Tamamlandı', true);
    } else {
      setLabStatus(root, '0 / 2 vaka', false);
    }
    switchScenario('ofis');
  },
};
