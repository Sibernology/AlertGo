// ============================================
// CANLI KONUM TAKİP MODÜLÜ
// Sadece "Kaçırıldım" butonunda aktifleşir
// acilcagrı.js dosyasına ekle
// ============================================

let canliTakipId = null; // watchPosition ID'sini sakla
let konumGuncellemeAraligi = null; // Güncelleme aralığı

// Canlı konum takibini başlat
function canliKonumTakibiniBaslat(cagriId) {
    if (!navigator.geolocation) {
        console.warn("Tarayıcı konum desteklemiyor");
        return;
    }

    // Zaten aktif bir takip varsa durdur
    if (canliTakipId !== null) {
        canliKonumTakibiniDurdur();
    }

    console.log("📍 Canlı konum takibi başlatıldı:", cagriId);

    canliTakipId = navigator.geolocation.watchPosition(
        function (position) {
            const lat = position.coords.latitude.toFixed(6);
            const lon = position.coords.longitude.toFixed(6);
            const link = `https://www.google.com/maps?q=${lat},${lon}`;
            const timestamp = new Date().toISOString();

            // Konumu localStorage'a güncelle
            const konumVerisi = {
                lat: lat,
                lon: lon,
                link: link,
                timestamp: timestamp,
                cagriId: cagriId
            };

            localStorage.setItem('canliKonum_' + cagriId, JSON.stringify(konumVerisi));
            localStorage.setItem('currentLocation', JSON.stringify({
                lat: lat,
                lng: lon,
                address: `Canlı Konum: Enlem ${lat}, Boylam ${lon}`,
                timestamp: timestamp
            }));

            // Çağrı kartını güncelle
            konumKartiniGuncelle(cagriId, lat, lon, link);

            // Acil çağrılar listesinde de güncelle
            acilCagriKonumunuGuncelle(cagriId, lat, lon, link);

            console.log("📍 Konum güncellendi:", lat, lon);
        },
        function (error) {
            console.error("Konum alınamadı:", error.message);
        },
        {
            enableHighAccuracy: true,  // GPS kullan
            timeout: 10000,            // 10 saniye bekle
            maximumAge: 0              // Her seferinde taze konum al
        }
    );
}

// Canlı konum takibini durdur
function canliKonumTakibiniDurdur() {
    if (canliTakipId !== null) {
        navigator.geolocation.clearWatch(canliTakipId);
        canliTakipId = null;
        console.log("⏹️ Canlı konum takibi durduruldu");
    }

    if (konumGuncellemeAraligi !== null) {
        clearInterval(konumGuncellemeAraligi);
        konumGuncellemeAraligi = null;
    }
}

// Çağrı kartındaki konumu güncelle
function konumKartiniGuncelle(cagriId, lat, lon, link) {
    const kartlar = document.querySelectorAll('.call-card');
    kartlar.forEach(kart => {
        if (kart.dataset.cagriId === cagriId) {
            const konumSatiri = kart.querySelector('.canli-konum-satiri');
            if (konumSatiri) {
                konumSatiri.innerHTML = `
                    <b>📍 Canlı Konum:</b> 
                    <a href="${link}" target="_blank">${lat}, ${lon}</a>
                    <span style="color: #27ae60; font-size: 12px;"> ● Canlı</span>
                `;
            }
        }
    });
}

// localStorage'daki çağrı kaydının konumunu güncelle
function acilCagriKonumunuGuncelle(cagriId, lat, lon, link) {
    const calls = JSON.parse(localStorage.getItem('acilCagrilar') || '[]');
    const cagri = calls.find(c => c.id === cagriId);
    if (cagri) {
        cagri.lat = lat;
        cagri.lon = lon;
        cagri.link = link;
        cagri.sonKonumZamani = new Date().toISOString();
        localStorage.setItem('acilCagrilar', JSON.stringify(calls));
    }
}

// ============================================
// MEVCUT ekleCagriCard FONKSİYONUNU GÜNCELLE
// Orijinal fonksiyonun içindeki card.innerHTML'i şununla değiştir:
// ============================================

/*
    Kaçırıldım durumunda kart HTML'ine şunu ekle:

    ${durum.includes('Kaçırıldım') || durum.includes('Takip') ? `
        <p class="canli-konum-satiri">
            <b>📍 Canlı Konum:</b> 
            <a href="${link}" target="_blank">${lat}, ${lon}</a>
            <span style="color: #27ae60; font-size: 12px;"> ● Canlı</span>
        </p>
    ` : `
        <p><b>Konum:</b> <a href="${link}" target="_blank">${lat}, ${lon}</a></p>
    `}

    Ve kartı oluşturduktan sonra şunu ekle:

    card.dataset.cagriId = cagriId;

    Ayrıca save bloğunun içinde şunu ekle:

    if (durum.includes('Kaçırıldım') || durum.includes('Takip')) {
        canliKonumTakibiniBaslat(cagriId);
    }
*/

// ============================================
// İPTAL BUTONU GÜNCELLEMESİ
// Orijinal cancel-btn event listener'ını şununla değiştir:
// ============================================

/*
    card.querySelector(".cancel-btn").addEventListener("click", () => {
        // Kaçırıldım veya Takip ise canlı takibi durdur
        if (durum.includes('Kaçırıldım') || durum.includes('Takip')) {
            canliKonumTakibiniDurdur();
            localStorage.removeItem('canliKonum_' + cagriId);
        }
        callsContainer.removeChild(card);
        cagriyiSistemdenSil(cagriId);
    });
*/

// ============================================
// SAYFA KAPANIRKEN TAKİBİ DURDUR
// ============================================
window.addEventListener('beforeunload', function () {
    canliKonumTakibiniDurdur();
});
