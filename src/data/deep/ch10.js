export default `
<p>Bir ağı kurmak işin yarısıdır; asıl mesele onu yedi gün yirmi dört saat sağlıklı, ölçülebilir ve yönetilebilir tutmaktır. Operasyon; <strong>dokümantasyon, değişiklik yönetimi, izleme, yedeklilik ve olay triyajı</strong> disiplinlerinin birleşimidir.</p>

<div class="key-grid">
  <div><strong>Dokümantasyon</strong><span>Topoloji, IPAM/IP planı, VLAN tablosu, envanter, kablo etiketleri, runbook.</span></div>
  <div><strong>Değişiklik yönetimi</strong><span>Plan, etki analizi, onay, yedek, bakım penceresi, geri alma, doğrulama.</span></div>
  <div><strong>Yapılandırma yedeği</strong><span>Sürüm karşılaştırma; cihaz değişiminde dakikalar kazandırır.</span></div>
  <div><strong>Nöbet devri</strong><span>Açık olaylar, planlanan işler ve riskler yazılı devredilir.</span></div>
</div>

<table>
  <thead><tr><th>Kaynak</th><th>Ne verir?</th><th>Tipik araç/protokol</th></tr></thead>
  <tbody>
    <tr><td>Metrikler</td><td>Anlık durum: arayüz hızı, hata, CPU, sıcaklık, oturum sayısı</td><td>SNMP polling, ajanlar; Zabbix/PRTG</td></tr>
    <tr><td>Olay kayıtları</td><td>Ne oldu, neden oldu; denetim izi</td><td>Syslog, NetFlow değil; yerel log + merkezî toplama</td></tr>
    <tr><td>Akış kayıtları</td><td>Kim kime ne kadar, hangi porttan konuştu?</td><td>NetFlow, sFlow, IPFIX</td></tr>
    <tr><td>İzler / problar</td><td>İstek yolculuğu, gecikme, uygulama katmanı</td><td>Dağıtık izleme, sentetik test, aktif ölçüm</td></tr>
  </tbody>
</table>

<h3>Yedeklilik, felaket kurtarma ve bulut</h3>
<p>Yüksek erişilebilirlik güç, bağlantı, cihaz ve yol düzeyinde yedeklilikle kurulur (çift PSU, LACP, FHRP, ECMP, yedekli omurga). <strong>RPO</strong> kabul edilebilir veri kaybını, <strong>RTO</strong> hizmetin geri dönme süresini tanımlar. Bulutta ağ; sanal ağ (VPC/VNet), alt ağlar, güvenlik grupları/NSG, rota tabloları ve eşleme (peering) ile tanımlanır; hibrit bağlantı için siteden siteye VPN veya özel hat (Direct Connect/ExpressRoute) kullanılır. Güvenlik <strong>paylaşılan sorumluluk</strong> modelidir: sağlayıcı fiziksel altyapıyı, müşteri kimlik, veri, yapılandırma ve erişim politikalarını korur.</p>

<h3>NOC, otomasyon ve AIOps</h3>
<p>NOC’ta alarmlar önem derecesine (P1–P4) göre sınıflandırılır; triyaj etki alanı, etkilenen kullanıcı sayısı, son değişiklik ve geçmiş benzer olay üzerinden yapılır. Tekrarlayan alarmlar kök nedene bağlanarak bastırılır. Otomasyon (Python, Ansible, Terraform, API’ler) yapılandırma tutarlılığı ve tekrarlanabilirlik sağlar. Yapay zekâ destekli operasyon araçları anomali tespiti ve olay korelasyonunda öne çıkıyor; <strong>Cisco &amp; Omdia 2026</strong> araştırmasına göre görüşülen BT/ağ liderlerinin %75’i operasyonlarda AI kullandığını, %51’i üretimde ajan tabanlı sistemler çalıştırdığını belirtiyor. Bu araçlar üretimde <strong>insan onayı, açıklanabilirlik, sınırlı yetki (guardrail) ve geri alma</strong> olmadan bırakılmamalıdır.</p>

<div class="callout warn"><strong>Sık karıştırılan:</strong> Bulut “sınırsız ve kurulum gerektirmeyen” bir yer değildir; sanal ağ, rota, güvenlik grubu ve çıkış ücretleri tasarlanmalıdır. RTO ile RPO karıştırılmamalıdır: RPO veri kaybına, RTO kesinti süresine bakar. İzleme kurmak tek başına yeterli değildir; taban çizgisi ve anlamlı eşikler olmadan alarm yorgunluğu (alert fatigue) üretir.</div>

<div class="callout field"><strong>Sahada not:</strong> Her değişiklikten önce “Geri alınamayan bir adım var mı? Etki alanı ne? Doğrulama nasıl yapılacak? Bakım penceresi kiminle koordine edildi?” sorularını yanıtlayın. Olay anında zaman çizelgesi tutun; kurtarma sonrası ders çıkarma toplantısı yapmadan kapatmayın.</div>
`;
