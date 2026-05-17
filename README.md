# AlertGo 

İstediğin gibi, projeyi inceleyecek kişilerin (veya kod kopyalamaya niyetlenebilecek olanların) sayfaya girer girmez yasal uyarıyla karşılaşması için Telif Hakkı ve Koruma bölümünü en başa çektim.

GitHub deponuzun açıklama kısmına doğrudan yapıştırabileceğiniz yeni metin:
🚨 AlertGo — Merkezi Acil Çağrı ve Yönetim Sistemi
📄 ÖNEMLİ: Telif Hakkı ve Yasal Uyarı (Lisans Politikası)

Telif Hakkı (C) 2026 sibernology. Tüm Hakları Saklıdır. (All Rights Reserved)

    Açık Kaynak Değildir: Bu yazılım "Açık Kaynak Kodlu" bir lisansa (MIT, Apache, GPL vb.) sahip değildir. Projenin tüm kaynak kodları, özgün mimari tasarımları, arayüz bileşenleri ve algoritmaları fikri mülkiyet hukuku kapsamında tamamen koruma altındadır.

    Kullanım Kısıtlamaları: Yazarın (sibernology) yazılı izni olmaksızın kaynak kodların kısmen veya tamamen kopyalanması, değiştirilmesi, üçüncü şahıslarla paylaşılması kesinlikle yasaktır.

    Yarışma ve Ödev Yasağı: Kodların ticari/ticari olmayan projelerde, akademik ödevlerde, turnuvalarda veya yarışmalarda (Teknofest vb.) hazır proje/kaynak kod olarak kullanılması yasal olarak kesinlikle yasaktır. * İzin Verilen Durum: Bu çalışma GitHub üzerinde yalnızca portfolyo incelemesi, kod kalitesi değerlendirmesi ve eğitim amacıyla sergilenmektedir.

🛠️ Proje Hakkında ve Sistem İşleyişi

AlertGo; acil durumlarda vatandaşlar, operasyon sahasındaki görevliler (polis, ambulans, itfaiye) ve sistem yöneticileri arasındaki koordinasyonu uçtan uca simüle eden güvenlik odaklı bir yönetim sistemidir. Proje, harici bir backend sunucu bağımlılığı olmadan tüm senaryoları ve kullanıcı rolleri arasındaki veri akışını tarayıcı tabanlı bir prototip mimarisi (localStorage) üzerinde kararlı bir şekilde koşturmaktadır.

Sistem, birbirleriyle entegre çalışan üç temel yönetim katmanından oluşur:
1. Vatandaş Yönetim Paneli

    Hızlı İhbar Altyapısı: Yangın, deprem, sağlık gibi acil durumlarda vatandaşların tek tıkla konum bilgisi içeren acil durum çağrıları oluşturmasını sağlar.

    Canlı Konum Takip Sistemi: Kaçırılma veya takip edilme gibi yüksek hayati risk taşıyan senaryolarda, tarayıcı servislerini sarmalayarak arka planda sürekli ve hareketli GPS koordinatı üretir.

    Veri Kaybı Güvencesi: Vatandaşın form doldurma esnasında yaşayabileceği olası elektrik, internet veya tarayıcı kesintilerine karşı, girilen verileri anlık olarak hafızaya yedekleyen otomatik bir motor barındırır.

    SOS Rehberi ve Adres Yönetimi: Kullanıcıların acil durumlarda resmi ekiplere iletilecek ikamet adreslerini ve öncelikli aranacak yakınlarının telefon rehberini güvenle saklamasına olanak tanır.

2. Operatör ve Polis Komuta Paneli

    Canlı Vaka Dashboard Ekranı: Vatandaş katmanından gelen acil durum ihbarlarını, varsa sisteme yüklenen kanıt dosyalarını ve harita konum linklerini anlık olarak yakalayıp ekrana yansıtır.

    Operasyon Kontrolü: Gelen vakaların durumunu; beklemede, ekip atandı veya tamamlandı olarak güncelleyerek sahadaki kriz yönetim sürecini simüle eder.

3. Sistem Yöneticisi Paneli

    Merkezi Denetim: Sistemde kayıtlı olan tüm sivil kullanıcıları, aktif acil durum ekiplerini, çalışma vardiyalarını ve gelen kurumsal sorun bildirimlerini tek bir merkezden izler.

    Felaket Kurtarma Protokolü: Olası bir veri bozulması senaryosuna karşı, tüm sistem verilerini tek tıkla şifreli bir dosya formatında dışarı aktararak yedekleme alır veya sistemi tamamen güvenli fabrika ayarlarına sıfırlar.

🔐 Uygulanan Siber Güvenlik Katmanları

Proje, temel bir arayüz çalışması olmanın ötesinde, defansif programlama ve temel siber güvenlik prensiplerine uygun olarak tasarlanmıştır:

    Kriptografik Şifre Koruma: Kullanıcı ve görevli şifreleri sistem hafızasında asla düz metin olarak saklanmaz. Güvenlik standartlarına uygun olarak en üst düzey hashleme algoritması (SHA-256) ile şifrelenerek doğrulanır.

    İçerik Güvenliği Politikası: Uygulama çalışmaya başladığı andan itibaren sisteme dinamik olarak sıkı güvenlik etiketleri (CSP) enjekte eder; böylece kötü niyetli kod çalıştırma ve harici veri sızdırma saldırı yüzeylerini engeller.

    İstek Sınırlama: Sahte ihbar bombardımanlarını ve kötü niyetli buton manipülasyonlarını engellemek adına, tarayıcı tarafında çalışan bir hız sınırlama (Rate-Limit) algoritması barındırır.

    Girdi ve Dosya Güvenliği: Form alanlarına girilen veriler zararlı karakter filtrelerinden geçirilir. Dosya yükleme alanlarında ise katı boyut sınırlandırmaları ve uzantı doğrulamaları yapılarak sistem güvenliği korunur.
