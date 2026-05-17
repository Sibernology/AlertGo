//! acilcagrı.js


// Elemanlar
const yanginBtn = document.getElementById("yanginBtn");
const acilDurumBtn = document.getElementById("acilDurumBtn");
const yanginModal = document.getElementById("yanginModal");
const yanginSendBtn = document.getElementById("yanginSendBtn");
const nedenButtons = document.querySelectorAll(".nedenButon");
const nedenModal = document.getElementById("nedenModal");
const nedenSendBtn = document.getElementById("nedenSendBtn");
const nedenText = document.getElementById("nedenText");
const nedenPhoto = document.getElementById("nedenPhoto");
const yanginPhoto = document.getElementById("yanginPhoto");
const callsContainer = document.getElementById("callsContainer");

let aktifDurum = "";

// LocalStorage'dan daha önce yapılmış çağrıları al
let yapilanCagrilar = JSON.parse(localStorage.getItem("yapilanCagrilar") || "[]");

// Özel durumlar - sadece canlı konum kullanacak
const OZEL_DURUMLAR = ["🕴 Kaçırıldım", "🚓 Takip Ediliyorum"];

// Kayıtlı adresleri al ve seçim yap
async function getKayitliAdresler(durum) {
    // Özel durumlarda sadece canlı konum kullan
    if (OZEL_DURUMLAR.includes(durum)) {
        return await getCanliKonum();
    }

    const kayitliAdresler = JSON.parse(localStorage.getItem('adresler') || '[]');

    if (kayitliAdresler.length === 0) {
        return await getCanliKonum(); // Kayıtlı adres yoksa canlı konum
    }

    // Birden fazla adres varsa veya sadece canlı konum istiyorsa modal ile seçim yaptır
    return await showAddressSelectionModal(kayitliAdresler, durum);
}

// Canlı konum al
function getCanliKonum() {
    return new Promise((resolve) => {
        const locationDiv = document.getElementById('currentLocation');

        if (!navigator.geolocation) {
            resolve("Canlı konum alınamadı - Tarayıcı desteklemiyor");
            return;
        }

        navigator.geolocation.getCurrentPosition(
            function (position) {
                const lat = position.coords.latitude;
                const lng = position.coords.longitude;
                const address = `Canlı Konum: Enlem ${lat.toFixed(6)}, Boylam ${lng.toFixed(6)}`;

                // Konumu localStorage'a kaydet
                localStorage.setItem('currentLocation', JSON.stringify({
                    lat: lat,
                    lng: lng,
                    address: address,
                    timestamp: new Date().toISOString()
                }));

                resolve(address);
            },
            function (error) {
                resolve("Canlı konum alınamadı: " + error.message);
            },
            { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
        );
    });
}

// Adres seçim modalı
function showAddressSelectionModal(adresler, durum) {
    return new Promise(async (resolve) => {
        // Canlı konumu da al
        const canliKonum = await getCanliKonum();

        // Modal oluştur
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.style.display = 'flex';
        modal.style.zIndex = '10000';
        modal.innerHTML = `
            <div class="modal-content" style="max-width: 550px; background: white; padding: 25px; border-radius: 12px; box-shadow: 0 10px 30px rgba(0,0,0,0.3);">
                <h2 style="color: #0D47A1; margin-bottom: 15px;">📍 Konum Seçin</h2>
                <p style="margin-bottom: 20px; color: #666;">"${durum}" için konum seçin:</p>
                
                <div id="addressSelectionList" style="max-height: 350px; overflow-y: auto; margin: 15px 0;">
                    <!-- Canlı Konum Seçeneği -->
                    <div class="address-option canli-konum" data-type="canli" 
                         style="border: 2px solid #2ecc71; padding: 15px; margin: 10px 0; border-radius: 10px; cursor: pointer; transition: all 0.3s; background: #f0fff4;">
                        <div style="display: flex; align-items: center; margin-bottom: 8px;">
                            <span style="font-size: 20px; margin-right: 10px;">🎯</span>
                            <strong style="color: #27ae60;">Canlı Konum (Anlık)</strong>
                        </div>
                        <span style="color: #666; font-size: 14px;">${canliKonum}</span>
                        <small style="color: #888; display: block; margin-top: 5px;">📍 Şu anki konumunuz</small>
                    </div>
                    
                    <!-- Kayıtlı Adresler -->
                    ${adresler.map((adres, index) => `
                        <div class="address-option kayitli-adres" data-type="kayitli" data-index="${index}" 
                             style="border: 2px solid #e0e0e0; padding: 15px; margin: 10px 0; border-radius: 10px; cursor: pointer; transition: all 0.3s; background: white;">
                            <div style="display: flex; align-items: center; margin-bottom: 8px;">
                                <span style="font-size: 20px; margin-right: 10px;">🏠</span>
                                <strong style="color: #333;">${adres.baslik} (${adres.tip})</strong>
                            </div>
                            <span style="color: #666; display: block; margin: 5px 0; font-size: 14px;">${adres.detay}</span>
                            <small style="color: #888;">SOS: ${adres.soslar.join(', ') || 'Yok'}</small>
                        </div>
                    `).join('')}
                </div>
                
                <button id="closeAddressSelection" style="padding: 12px 25px; background: #757575; color: white; border: none; border-radius: 8px; cursor: pointer; font-size: 14px; margin-top: 10px;">
                    İptal (Canlı Konum Kullanılacak)
                </button>
            </div>
        `;

        document.body.appendChild(modal);

        // Seçim event listener'ları
        modal.querySelectorAll('.address-option').forEach(option => {
            option.addEventListener('click', function () {
                const type = this.getAttribute('data-type');

                if (type === 'canli') {
                    // Canlı konum seçildi
                    document.body.removeChild(modal);
                    resolve(canliKonum);
                } else if (type === 'kayitli') {
                    // Kayıtlı adres seçildi
                    const index = parseInt(this.getAttribute('data-index'));
                    const selectedAdres = adresler[index];
                    const adresMetin = `${selectedAdres.baslik} (${selectedAdres.tip}): ${selectedAdres.detay}`;
                    document.body.removeChild(modal);
                    resolve(adresMetin);
                }
            });
        });

        // İptal butonu - canlı konum kullan
        modal.querySelector('#closeAddressSelection').addEventListener('click', function () {
            document.body.removeChild(modal);
            resolve(canliKonum);
        });

        // Modal dışına tıklayınca kapat - canlı konum kullan
        modal.addEventListener('click', function (e) {
            if (e.target === modal) {
                document.body.removeChild(modal);
                resolve(canliKonum);
            }
        });
    });
}

// Destek ekibi modalı
function showSupportModal(durum) {
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.style.display = 'flex';
    modal.style.zIndex = '10000';
    modal.innerHTML = `
        <div class="modal-content" style="max-width: 450px; background: white; padding: 30px; border-radius: 15px; box-shadow: 0 15px 40px rgba(0,0,0,0.2); text-align: center;">
            <div style="font-size: 60px; margin-bottom: 20px;">🚨</div>
            <h2 style="color: #e74c3c; margin-bottom: 20px; font-size: 24px;">Destek Ekibi Yolda!</h2>
            <p style="margin-bottom: 25px; line-height: 1.6; color: #555; font-size: 16px;">
                <strong style="color: #e74c3c;">"${durum}"</strong> için destek ekibi zaten yola çıktı.<br>
                Lütfen sakin kalın ve ekibimizin size ulaşmasını bekleyin.
            </p>
            <div style="background: #fff3cd; border: 2px solid #ffeaa7; border-radius: 10px; padding: 20px; margin: 20px 0; text-align: left;">
                <div style="display: flex; align-items: center; margin-bottom: 8px;">
                    <span style="font-size: 18px; margin-right: 10px;">📞</span>
                    <strong>112 Acil Çağrı Merkezi</strong>
                </div>
                <div style="display: flex; align-items: center;">
                    <span style="font-size: 18px; margin-right: 10px;">📍</span>
                    <strong>Konumunuz:</strong> Ekiplere otomatik iletildi
                </div>
            </div>
            <button class="modal-close-btn" style="padding: 15px 40px; background: #3498db; color: white; border: none; border-radius: 10px; font-size: 16px; cursor: pointer; font-weight: bold; transition: background 0.3s;">
                Tamam
            </button>
        </div>
    `;

    document.body.appendChild(modal);

    // Kapatma butonu
    modal.querySelector('.modal-close-btn').addEventListener('click', function () {
        document.body.removeChild(modal);
    });

    // Modal dışına tıklayınca kapat
    modal.addEventListener('click', function (e) {
        if (e.target === modal) {
            document.body.removeChild(modal);
        }
    });
}

// Güvenlik uyarı modalı
function showGuvenlikUyariModal(durum) {
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.style.display = 'flex';
    modal.style.zIndex = '10000';

    let icerik = '';

    if (durum.includes("Kaçırıldım")) {
        icerik = `
            <div style="font-size: 60px; margin-bottom: 20px;">🆘</div>
            <h2 style="color: #e74c3c; margin-bottom: 20px; font-size: 24px;">Kaçırılma Durumu</h2>
            <p style="margin-bottom: 25px; line-height: 1.6; color: #555; font-size: 16px;">
                <strong>Lütfen sakin kalın ve aşağıdaki talimatları uygulayın:</strong>
            </p>
            <div style="background: #ffeaa7; border: 2px solid #fdcb6e; border-radius: 10px; padding: 20px; margin: 20px 0; text-align: left;">
                <div style="margin-bottom: 15px;">
                    <strong>🔒 Güvenlik Önlemleri:</strong>
                </div>
                <div style="display: flex; align-items: flex-start; margin-bottom: 10px;">
                    <span style="font-size: 18px; margin-right: 10px;">🔇</span>
                    <span>Dikkat çekmeden çevrenize sinyal verin</span>
                </div>
                <div style="display: flex; align-items: flex-start; margin-bottom: 10px;">
                    <span style="font-size: 18px; margin-right: 10px;">📱</span>
                    <span>Telefonunuzu sessize alın ama kapatmayın</span>
                </div>
                <div style="display: flex; align-items: flex-start; margin-bottom: 10px;">
                    <span style="font-size: 18px; margin-right: 10px;">📍</span>
                    <span>Konumunuz ekiplere otomatik iletildi</span>
                </div>
                <div style="display: flex; align-items: flex-start;">
                    <span style="font-size: 18px; margin-right: 10px;">👁️</span>
                    <span>Çevrenizdeki araç/model/plaka bilgilerini hatırlamaya çalışın</span>
                </div>
            </div>
        `;
    } else if (durum.includes("Takip")) {
        icerik = `
            <div style="font-size: 60px; margin-bottom: 20px;">🚨</div>
            <h2 style="color: #e74c3c; margin-bottom: 20px; font-size: 24px;">Takip Ediliyorsunuz!</h2>
            <p style="margin-bottom: 25px; line-height: 1.6; color: #555; font-size: 16px;">
                <strong>Lütfen aşağıdaki güvenlik önlemlerini alın:</strong>
            </p>
            <div style="background: #ffeaa7; border: 2px solid #fdcb6e; border-radius: 10px; padding: 20px; margin: 20px 0; text-align: left;">
                <div style="margin-bottom: 15px;">
                    <strong>🏃‍♂️ Acil Eylem Planı:</strong>
                </div>
                <div style="display: flex; align-items: flex-start; margin-bottom: 10px;">
                    <span style="font-size: 18px; margin-right: 10px;">🏪</span>
                    <span>Hemen kalabalık ve aydınlık bir yere gidin</span>
                </div>
                <div style="display: flex; align-items: flex-start; margin-bottom: 10px;">
                    <span style="font-size: 18px; margin-right: 10px;">🚓</span>
                    <span>En yakın polis karakoluna veya güvenlik noktasına yönelin</span>
                </div>
                <div style="display: flex; align-items: flex-start; margin-bottom: 10px;">
                    <span style="font-size: 18px; margin-right: 10px;">📞</span>
                    <span>112'yi arayın ve durumu bildirin</span>
                </div>
                <div style="display: flex; align-items: flex-start; margin-bottom: 10px;">
                    <span style="font-size: 18px; margin-right: 10px;">📍</span>
                    <span>Konumunuz sürekli olarak ekiplere iletiliyor</span>
                </div>
                <div style="display: flex; align-items: flex-start;">
                    <span style="font-size: 18px; margin-right: 10px;">👥</span>
                    <span>Yanınızdaki kişilerden yardım isteyin</span>
                </div>
            </div>
        `;
    } else if (durum.includes("Hırsız")) {
        icerik = `
            <div style="font-size: 60px; margin-bottom: 20px;">🚨</div>
            <h2 style="color: #e74c3c; margin-bottom: 20px; font-size: 24px;">Hırsız Uyarısı!</h2>
            <p style="margin-bottom: 25px; line-height: 1.6; color: #555; font-size: 16px;">
                <strong>Lütfen aşağıdaki güvenlik önlemlerini alın:</strong>
            </p>
            <div style="background: #ffeaa7; border: 2px solid #fdcb6e; border-radius: 10px; padding: 20px; margin: 20px 0; text-align: left;">
                <div style="margin-bottom: 15px;">
                    <strong>🏠 Ev Güvenliği:</strong>
                </div>
                <div style="display: flex; align-items: flex-start; margin-bottom: 10px;">
                    <span style="font-size: 18px; margin-right: 10px;">🔒</span>
                    <span>Kapı ve pencereleri kilitleyin</span>
                </div>
                <div style="display: flex; align-items: flex-start; margin-bottom: 10px;">
                    <span style="font-size: 18px; margin-right: 10px;">🚫</span>
                    <span>Dışarı çıkmayın, kendinizi güvende tutun</span>
                </div>
                <div style="display: flex; align-items: flex-start; margin-bottom: 10px;">
                    <span style="font-size: 18px; margin-right: 10px;">📞</span>
                    <span>112'yi arayın ve durumu bildirin</span>
                </div>
                <div style="display: flex; align-items: flex-start; margin-bottom: 10px;">
                    <span style="font-size: 18px; margin-right: 10px;">📍</span>
                    <span>Konumunuz polis ekiplerine iletildi</span>
                </div>
                <div style="display: flex; align-items: flex-start;">
                    <span style="font-size: 18px; margin-right: 10px;">👁️</span>
                    <span>Hırsızın fiziksel özelliklerini gözlemleyin</span>
                </div>
            </div>
        `;
    }

    modal.innerHTML = `
        <div class="modal-content" style="max-width: 500px; background: white; padding: 30px; border-radius: 15px; box-shadow: 0 15px 40px rgba(0,0,0,0.2); text-align: center;">
            ${icerik}
            <button class="modal-close-btn" style="padding: 15px 40px; background: #3498db; color: white; border: none; border-radius: 10px; font-size: 16px; cursor: pointer; font-weight: bold; transition: background 0.3s; margin-top: 10px;">
                Anladım - Yardım Geliyor
            </button>
        </div>
    `;

    document.body.appendChild(modal);

    // Kapatma butonu
    modal.querySelector('.modal-close-btn').addEventListener('click', function () {
        document.body.removeChild(modal);
    });

    // Modal dışına tıklayınca kapat
    modal.addEventListener('click', function (e) {
        if (e.target === modal) {
            document.body.removeChild(modal);
        }
    });
}

// Konum çekme
function getKonum(callback) {
    if (!navigator.geolocation) {
        alert("⚠️ Tarayıcınız konum desteği vermiyor.");
        return;
    }
    navigator.geolocation.getCurrentPosition(
        pos => {
            const lat = pos.coords.latitude.toFixed(6);
            const lon = pos.coords.longitude.toFixed(6);
            const link = `https://www.google.com/maps?q=${lat},${lon}`;
            callback(lat, lon, link);
        },
        err => {
            alert("⚠️ Konum alınamadı: " + err.message);
        }
    );
}

// Kayıtlı çağrıları yükle
function loadCalls() {
    const calls = JSON.parse(localStorage.getItem("acilCagrilar") || "[]");
    callsContainer.innerHTML = "";
    calls.forEach(call => {
        ekleCagriCard(call.durum, call.adres, call.lat, call.lon, call.link, call.reason, call.photoURL, false);
    });
}

// Kart oluşturma ve kaydetme
// acilcagrı.js içinde ekleCagriCard fonksiyonunu GÜNCELLE:
function ekleCagriCard(durum, adres, lat, lon, link, reason = "", photoURL = "", save = true) {
    const cagriId = 'cagri_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);

    // POLİS SİSTEMİ İÇİN GEREKLİ ALANLARI EKLE
    const cagriData = {
        id: cagriId,
        durum: durum,
        adres: adres,
        lat: lat,
        lon: lon,
        link: link,
        reason: reason,
        photoURL: photoURL,
        timestamp: new Date().toISOString(),
        status: 'pending', // YENİ: çağrı durumu
        assignedTo: null,  // YENİ: atanan personel
        priority: getPriorityByType(durum) // YENİ: öncelik seviyesi
    };

    const card = document.createElement("div");
    card.className = "call-card";
    card.innerHTML = `
        <h3>${durum}</h3>
        <p><b>Adres:</b> ${adres}</p>
        <p><b>Konum:</b> <a href="${link}" target="_blank">${lat}, ${lon}</a></p>
        ${reason ? `<p><b>Neden:</b> ${reason}</p>` : ""}
        ${photoURL ? `<img src="${photoURL}" alt="Fotoğraf Önizleme" style="max-width: 200px; border-radius: 8px;">` : ""}
        <button class="cancel-btn">❌ İptal Et</button>
    `;

    card.querySelector(".cancel-btn").addEventListener("click", () => {
        callsContainer.removeChild(card);
        cagriyiSistemdenSil(cagriId);
    });

    callsContainer.prepend(card);

    if (save) {
        // LocalStorage'a kaydet
        const calls = JSON.parse(localStorage.getItem("acilCagrilar") || "[]");
        calls.push(cagriData);
        localStorage.setItem("acilCagrilar", JSON.stringify(calls));

        // Yapılan çağrılara ekle
        yapilanCagrilar.push({ id: cagriId, durum });
        localStorage.setItem("yapilanCagrilar", JSON.stringify(yapilanCagrilar));

        console.log('✅ Çağrı kaydedildi:', cagriData); // Debug için
    }
}

// Çağrı tipine göre öncelik belirle
function getPriorityByType(durum) {
    const durumLower = durum.toLowerCase();
    if (durumLower.includes('kaçırıldım') || durumLower.includes('takip') || durumLower.includes('acil durum')) {
        return 'emergency';
    } else if (durumLower.includes('yangın')) {
        return 'high';
    } else if (durumLower.includes('polis') || durumLower.includes('ambulans')) {
        return 'medium';
    } else {
        return 'low';
    }
}

// Çağrıyı sistemden sil
function cagriyiSistemdenSil(cagriId) {
    let calls = JSON.parse(localStorage.getItem("acilCagrilar") || "[]");
    calls = calls.filter(c => c.id !== cagriId);
    localStorage.setItem("acilCagrilar", JSON.stringify(calls));

    const idx = yapilanCagrilar.findIndex(c => c.id === cagriId);
    if (idx > -1) {
        yapilanCagrilar.splice(idx, 1);
        localStorage.setItem("yapilanCagrilar", JSON.stringify(yapilanCagrilar));
    }
}

// Acil durum bildirimi
async function acilDurumBildir(durum, reason = "", photoFile = null) {
    // Daha önce yapılmışsa uyar
    if (yapilanCagrilar.find(c => c.durum === durum)) {
        showSupportModal(durum);
        return;
    }

    let kayitliAdres;

    // "Genel Acil Durum" için direkt canlı konum kullan
    if (durum === "Genel Acil Durum") {
        kayitliAdres = await getCanliKonum();
    } else {
        // Diğer durumlar için normal konum seçim süreci
        kayitliAdres = await getKayitliAdresler(durum);
    }

    getKonum((lat, lon, link) => {
        let photoURL = "";
        if (photoFile) photoURL = URL.createObjectURL(photoFile);
        ekleCagriCard(durum, kayitliAdres, lat, lon, link, reason, photoURL);

        // Özel durumlarda güvenlik uyarısı göster
        if (OZEL_DURUMLAR.includes(durum) || durum.includes("Hırsız")) {
            setTimeout(() => {
                showGuvenlikUyariModal(durum);
            }, 1000);
        }
    });
}

// Sayfa yüklendiğinde kayıtları yükle
window.addEventListener("load", loadCalls);

// 🚨 Acil Durum
acilDurumBtn.addEventListener("click", () => acilDurumBildir("Genel Acil Durum"));

// 🔥 Yangın
yanginBtn.addEventListener("click", () => yanginModal.style.display = "flex");
yanginSendBtn.addEventListener("click", async () => {
    if (yanginPhoto.files.length === 0) {
        alert("⚠️ Lütfen yangının fotoğrafını ekleyin!");
        return;
    }
    await acilDurumBildir("🔥 Yangın", "", yanginPhoto.files[0]);
    closeModal(yanginModal);
    yanginPhoto.value = "";
});

// ❓ Neden modal
nedenButtons.forEach(btn => {
    btn.addEventListener("click", () => {
        aktifDurum = btn.innerText.trim();

        // Özel veya normal fark etmez, daha önce basılmışsa uyar
        if (yapilanCagrilar.find(c => c.durum === aktifDurum)) {
            showSupportModal(aktifDurum);
            return;
        }

        // Özel durum mu? (Sadece canlı konum)
        if (OZEL_DURUMLAR.includes(aktifDurum) || aktifDurum.includes("Hırsız")) {
            acilDurumBildir(aktifDurum);
            return;
        }

        // Normal durum modal (Yangın, Ambulans, Polis)
        nedenModal.style.display = "flex";
    });
});

// Neden modal gönderme
nedenSendBtn.addEventListener("click", async () => {
    const reason = nedenText.value.trim();
    const hasPhoto = nedenPhoto.files.length > 0;

    if (!reason && !hasPhoto) {
        alert("⚠️ Lütfen en az bir neden yazın veya fotoğraf ekleyin!");
        return;
    }

    await acilDurumBildir(aktifDurum, reason, hasPhoto ? nedenPhoto.files[0] : null);
    closeModal(nedenModal);
    nedenText.value = "";
    nedenPhoto.value = "";
});

// Modal kapatma
document.querySelectorAll(".modal").forEach(modal => {
    modal.addEventListener("click", e => {
        if (e.target === modal) closeModal(modal);
    });
});

function closeModal(modal) {
    modal.style.display = "none";
}

// acilcagrı.js dosyasının EN SONUNA ekle:

//! GERÇEK ZAMANLI GÜNCELLEME SİSTEMİ
function initRealTimeUpdates() {
    // Her 3 saniyede bir çağrıları kontrol et
    setInterval(() => {
        checkCompletedCalls();
    }, 3000);
}

// Tamamlanan çağrıları kontrol et ve ekrandan kaldır
function checkCompletedCalls() {
    const calls = JSON.parse(localStorage.getItem('acilCagrilar') || '[]');
    const completedCalls = calls.filter(c => c.status === 'completed');

    // Eğer tamamlanan çağrı varsa, ekrandan kaldır
    completedCalls.forEach(call => {
        removeCallFromDisplay(call.id);
    });
}

// Çağrıyı ekrandan kaldır
function removeCallFromDisplay(callId) {
    // callsContainer'dan kaldır
    if (typeof callsContainer !== 'undefined') {
        const card = document.querySelector(`[data-cagri-id="${callId}"]`);
        if (card) {
            card.style.animation = 'fadeOut 0.5s ease';
            setTimeout(() => {
                if (card.parentNode) {
                    card.parentNode.removeChild(card);
                    console.log('✅ Çağrı ekrandan kaldırıldı:', callId);
                }
            }, 500);
        }
    }

    // Yapılan çağrılar listesinden kaldır
    let yapilanCagrilar = JSON.parse(localStorage.getItem('yapilanCagrilar') || '[]');
    yapilanCagrilar = yapilanCagrilar.filter(c => c.id !== callId);
    localStorage.setItem('yapilanCagrilar', JSON.stringify(yapilanCagrilar));
}

// Sayfa yüklendiğinde gerçek zamanlı güncellemeyi başlat
if (typeof callsContainer !== 'undefined') {
    setTimeout(() => {
        initRealTimeUpdates();
        console.log('🔄 Vatandaş gerçek zamanlı güncelleme başlatıldı');
    }, 2000);
}

// Fade out animasyonu için CSS ekle
const style = document.createElement('style');
style.textContent = `
    @keyframes fadeOut {
        from { opacity: 1; transform: translateY(0); }
        to { opacity: 0; transform: translateY(-20px); }
    }
`;
document.head.appendChild(style);