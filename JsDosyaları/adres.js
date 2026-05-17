//! adres.js

const sosContainer = document.getElementById("sosContainer");
const adresList = document.getElementById("adresList");
const emptyState = document.getElementById("emptyState");

// SOS numarası ekle
function addSos() {
    const div = document.createElement("div");
    div.className = "sos-item";
    div.innerHTML = `
        <input type="text" placeholder="+90 5XX XXX XX XX" class="sosInput">
        <button type="button" class="btn btn-danger btn-small" onclick="removeSos(this)">
            <i class="fas fa-trash"></i> Sil
        </button>
    `;
    sosContainer.appendChild(div);

    // Yeni eklenen inputa focus ol
    const inputs = div.querySelectorAll('input');
    if (inputs.length > 0) {
        inputs[inputs.length - 1].focus();
    }
}

function removeSos(btn) {
    if (document.querySelectorAll('.sos-item').length > 1) {
        btn.parentElement.remove();
    } else {
        showModal('Uyarı', 'En az bir SOS numarası girişi bulunmalıdır!', 'warning');
    }
}

// Telefon numarası formatlama
function formatPhoneNumber(phone) {
    // Sadece rakamları al
    const cleaned = phone.replace(/\D/g, '');

    // Türkiye numarası formatı
    if (cleaned.length === 10 && cleaned.startsWith('5')) {
        return '+90 ' + cleaned.replace(/(\d{3})(\d{3})(\d{2})(\d{2})/, '$1 $2 $3 $4');
    }

    return phone;
}

// Modal göster
function showModal(baslik, mesaj, tip = 'info') {
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.style.display = 'flex';
    modal.style.zIndex = '10000';
    
    let renk = '#3498db';
    let icon = 'ℹ️';
    
    if (tip === 'success') {
        renk = '#2ecc71';
        icon = '✅';
    } else if (tip === 'warning') {
        renk = '#f39c12';
        icon = '⚠️';
    } else if (tip === 'error') {
        renk = '#e74c3c';
        icon = '❌';
    }
    
    modal.innerHTML = `
        <div class="modal-content" style="max-width: 400px; background: white; padding: 25px; border-radius: 12px; box-shadow: 0 10px 30px rgba(0,0,0,0.3); text-align: center;">
            <div style="font-size: 48px; margin-bottom: 15px;">${icon}</div>
            <h2 style="color: ${renk}; margin-bottom: 15px; font-size: 22px;">${baslik}</h2>
            <p style="margin-bottom: 25px; line-height: 1.5; color: #555; font-size: 16px;">${mesaj}</p>
            <button class="modal-close-btn" style="padding: 12px 30px; background: ${renk}; color: white; border: none; border-radius: 8px; font-size: 16px; cursor: pointer; font-weight: bold;">
                Tamam
            </button>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Kapatma butonu
    modal.querySelector('.modal-close-btn').addEventListener('click', function() {
        document.body.removeChild(modal);
    });
    
    // Modal dışına tıklayınca kapat
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            document.body.removeChild(modal);
        }
    });
}

// Onay modalı
function showConfirmModal(baslik, mesaj, onayFonksiyonu) {
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.style.display = 'flex';
    modal.style.zIndex = '10000';
    
    modal.innerHTML = `
        <div class="modal-content" style="max-width: 450px; background: white; padding: 25px; border-radius: 12px; box-shadow: 0 10px 30px rgba(0,0,0,0.3); text-align: center;">
            <div style="font-size: 48px; margin-bottom: 15px;">❓</div>
            <h2 style="color: #e74c3c; margin-bottom: 15px; font-size: 22px;">${baslik}</h2>
            <p style="margin-bottom: 25px; line-height: 1.5; color: #555; font-size: 16px;">${mesaj}</p>
            <div style="display: flex; gap: 15px; justify-content: center;">
                <button class="modal-cancel-btn" style="padding: 12px 25px; background: #95a5a6; color: white; border: none; border-radius: 8px; font-size: 16px; cursor: pointer; font-weight: bold;">
                    İptal
                </button>
                <button class="modal-confirm-btn" style="padding: 12px 25px; background: #e74c3c; color: white; border: none; border-radius: 8px; font-size: 16px; cursor: pointer; font-weight: bold;">
                    Sil
                </button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Onay butonu
    modal.querySelector('.modal-confirm-btn').addEventListener('click', function() {
        document.body.removeChild(modal);
        onayFonksiyonu();
    });
    
    // İptal butonu
    modal.querySelector('.modal-cancel-btn').addEventListener('click', function() {
        document.body.removeChild(modal);
    });
    
    // Modal dışına tıklayınca kapat
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            document.body.removeChild(modal);
        }
    });
}

// Adres kaydet
function kaydetAdres() {
    const baslik = document.getElementById("adresBaslik").value.trim();
    const detay = document.getElementById("adresDetay").value.trim();
    const tip = document.getElementById("adresTip").value;
    const soslar = Array.from(document.querySelectorAll(".sosInput"))
        .map(i => formatPhoneNumber(i.value.trim()))
        .filter(i => i);

    if (!baslik || !detay) {
        showModal('Eksik Bilgi', 'Lütfen adres başlığı ve detayını giriniz!', 'warning');
        return;
    }

    if (soslar.length === 0) {
        showModal('SOS Numarası Gerekli', 'En az bir SOS numarası eklemelisiniz!', 'warning');
        return;
    }

    const kayitlar = JSON.parse(localStorage.getItem("adresler") || "[]");
    const yeniKayit = {
        id: Date.now(), // Benzersiz ID
        baslik,
        detay,
        tip,
        soslar,
        tarih: new Date().toLocaleDateString('tr-TR')
    };

    kayitlar.push(yeniKayit);
    localStorage.setItem("adresler", JSON.stringify(kayitlar));

    showModal('Başarılı', 'Adres başarıyla kaydedildi!', 'success');
    renderAdresler();
    temizleForm();
}

function temizleForm() {
    document.getElementById("adresBaslik").value = "";
    document.getElementById("adresDetay").value = "";
    document.getElementById("adresTip").value = "Ev";
    sosContainer.innerHTML = `
        <div class="sos-item">
            <input type="text" placeholder="+90 5XX XXX XX XX" class="sosInput">
            <button type="button" class="btn btn-danger btn-small" onclick="removeSos(this)">
                <i class="fas fa-trash"></i> Sil
            </button>
        </div>
    `;
}

// Kaydedilen adresleri göster
function renderAdresler() {
    const kayitlar = JSON.parse(localStorage.getItem("adresler") || "[]");

    if (kayitlar.length === 0) {
        emptyState.style.display = 'block';
        adresList.innerHTML = `
            <h2>Kaydedilen Adresler</h2>
            ${emptyState.outerHTML}
        `;
        return;
    }

    emptyState.style.display = 'none';

    adresList.innerHTML = `
        <h2>Kaydedilen Adresler (${kayitlar.length})</h2>
        ${kayitlar.map((k, idx) => `
            <div class="adres-list-item">
                <h4>${k.baslik} <span style="color: #666; font-size: 14px;">(${k.tip})</span></h4>
                <p><strong>Adres:</strong> ${k.detay}</p>
                <p><strong>Kayıt Tarihi:</strong> ${k.tarih}</p>
                
                <div class="sos-numbers">
                    <strong>SOS Numaraları:</strong>
                    ${k.soslar.length > 0 ?
            k.soslar.map(sos => `
                            <div class="sos-number-item">
                                <span>${sos}</span>
                                <button class="btn btn-primary btn-small" onclick="aramaYap('${sos}')">
                                    <i class="fas fa-phone"></i> Ara
                                </button>
                            </div>
                        `).join('') :
            '<p style="color: #666; margin-top: 5px;">SOS numarası bulunmuyor</p>'
        }
                </div>
                
                <div class="adres-actions">
                    <button class="btn btn-primary btn-small" onclick="duzenleAdres(${idx})">
                        <i class="fas fa-edit"></i> Düzenle
                    </button>
                    <button class="btn btn-danger btn-small" onclick="silAdres(${idx})">
                        <i class="fas fa-trash"></i> Sil
                    </button>
                </div>
            </div>
        `).join('')}
    `;
}

function silAdres(idx) {
    const kayitlar = JSON.parse(localStorage.getItem("adresler") || "[]");
    const silinecekAdres = kayitlar[idx];
    
    showConfirmModal(
        'Adres Silme',
        `"${silinecekAdres.baslik}" adresini silmek istediğinizden emin misiniz? Bu işlem geri alınamaz.`,
        function() {
            kayitlar.splice(idx, 1);
            localStorage.setItem("adresler", JSON.stringify(kayitlar));
            renderAdresler();
            showModal('Silindi', 'Adres başarıyla silindi!', 'success');
        }
    );
}

function duzenleAdres(idx) {
    const kayitlar = JSON.parse(localStorage.getItem("adresler") || "[]");
    const secilen = kayitlar[idx];

    document.getElementById("adresBaslik").value = secilen.baslik;
    document.getElementById("adresDetay").value = secilen.detay;
    document.getElementById("adresTip").value = secilen.tip;

    sosContainer.innerHTML = "";
    secilen.soslar.forEach(sos => {
        const div = document.createElement("div");
        div.className = "sos-item";
        div.innerHTML = `
            <input type="text" class="sosInput" value="${sos}">
            <button type="button" class="btn btn-danger btn-small" onclick="removeSos(this)">
                <i class="fas fa-trash"></i> Sil
            </button>
        `;
        sosContainer.appendChild(div);
    });

    silAdres(idx);
    // Sayfayı forma kaydır
    document.querySelector('.adres-container').scrollIntoView({
        behavior: 'smooth'
    });
}

// Telefon arama fonksiyonu
function aramaYap(phoneNumber) {
    const cleanNumber = phoneNumber.replace(/\D/g, '');
    showConfirmModal(
        'Arama Yap',
        `${phoneNumber} numarasını aramak istiyor musunuz?`,
        function() {
            window.open(`tel:${cleanNumber}`, '_self');
        }
    );
}

// Sayfa yüklendiğinde kayıtlı adresleri göster
window.onload = function () {
    renderAdresler();

    // Input alanlarına enter tuşu ile form gönderme
    document.addEventListener('keypress', function (e) {
        if (e.key === 'Enter') {
            kaydetAdres();
        }
    });
};