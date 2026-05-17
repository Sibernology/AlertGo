//! localstroge.js

// Tüm formlar için otomatik kaydetme sistemi
function initAutoSave() {
    // Sorun bildir formu
    if (document.getElementById('sorunForm')) {
        initFormAutoSave('sorunForm', ['sorunBaslik', 'sorunKategori', 'priority', 'sorunAciklama', 'sorunAdimlar', 'iletisim']);
    }

    // Adres kayıt formu
    if (document.getElementById('adresBaslik')) {
        initAdresAutoSave();
    }
}

// Genel form otomatik kaydetme
function initFormAutoSave(formId, fieldIds) {
    const form = document.getElementById(formId);

    // Kaydedilen verileri yükle
    loadFormData(formId, fieldIds);

    // Tüm inputları dinle
    fieldIds.forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (field) {
            field.addEventListener('input', () => saveFormData(formId, fieldIds));
            field.addEventListener('change', () => saveFormData(formId, fieldIds));
        }
    });

    // SOS numaraları için özel dinleyici
    if (formId === 'sorunForm') {
        const sosContainer = document.getElementById('sosContainer');
        if (sosContainer) {
            sosContainer.addEventListener('input', () => saveFormData(formId, fieldIds));
        }
    }

    // Form gönderildiğinde verileri temizle
    form.addEventListener('submit', function (e) {
        e.preventDefault();
        clearFormData(formId);
        // Gerçek form gönderim işlemi burada yapılacak
    });
}

// Adres kayıt formu için özel otomatik kaydetme
function initAdresAutoSave() {
    const fields = ['adresBaslik', 'adresDetay', 'adresTip'];

    // Temel alanları dinle
    fields.forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (field) {
            field.addEventListener('input', saveAdresFormData);
            field.addEventListener('change', saveAdresFormData);
        }
    });

    // SOS numaraları için özel dinleyici
    const sosContainer = document.getElementById('sosContainer');
    if (sosContainer) {
        // Mevcut SOS inputlarını dinle
        sosContainer.addEventListener('input', saveAdresFormData);

        // Yeni eklenen SOS inputlarını da dinle
        const observer = new MutationObserver(function (mutations) {
            mutations.forEach(function (mutation) {
                mutation.addedNodes.forEach(function (node) {
                    if (node.nodeType === 1) { // Element node
                        const inputs = node.querySelectorAll('input');
                        inputs.forEach(input => {
                            input.addEventListener('input', saveAdresFormData);
                        });
                    }
                });
            });
        });

        observer.observe(sosContainer, { childList: true, subtree: true });
    }

    // Kayıtlı verileri yükle
    loadAdresFormData();
}

// Adres formu verilerini kaydet
function saveAdresFormData() {
    const formData = {
        adresBaslik: document.getElementById('adresBaslik').value,
        adresDetay: document.getElementById('adresDetay').value,
        adresTip: document.getElementById('adresTip').value,
        sosNumaralari: getSosNumbers(),
        lastSaved: new Date().toISOString()
    };

    localStorage.setItem('adresFormAutoSave', JSON.stringify(formData));
    showAutoSaveNotification('Adres bilgileri kaydedildi');
}

// Adres formu verilerini yükle
function loadAdresFormData() {
    const saved = localStorage.getItem('adresFormAutoSave');
    if (saved) {
        const formData = JSON.parse(saved);

        document.getElementById('adresBaslik').value = formData.adresBaslik || '';
        document.getElementById('adresDetay').value = formData.adresDetay || '';
        document.getElementById('adresTip').value = formData.adresTip || '';

        // SOS numaralarını yükle
        if (formData.sosNumaralari && formData.sosNumaralari.length > 0) {
            loadSosNumbers(formData.sosNumaralari);
        }

        showRestoredNotification('Adres bilgileri geri yüklendi');
    }
}

// SOS numaralarını al
function getSosNumbers() {
    const sosInputs = document.querySelectorAll('.sosInput');
    return Array.from(sosInputs).map(input => input.value.trim()).filter(val => val);
}

// SOS numaralarını yükle
function loadSosNumbers(sosNumbers) {
    const sosContainer = document.getElementById('sosContainer');
    if (!sosContainer) return;

    // Mevcut SOS inputlarını temizle (ilk input hariç)
    const existingInputs = sosContainer.querySelectorAll('.sos-item');
    if (existingInputs.length > 1) {
        for (let i = 1; i < existingInputs.length; i++) {
            existingInputs[i].remove();
        }
    }

    // İlk inputa ilk değeri ata
    const firstInput = sosContainer.querySelector('.sosInput');
    if (firstInput && sosNumbers.length > 0) {
        firstInput.value = sosNumbers[0];
    }

    // Kalan numaralar için yeni inputlar ekle
    for (let i = 1; i < sosNumbers.length; i++) {
        addSosWithValue(sosNumbers[i]);
    }
}

// Değer ile SOS numarası ekle
function addSosWithValue(value) {
    const div = document.createElement("div");
    div.className = "sos-item";
    div.innerHTML = `
        <input type="text" placeholder="+90 5XX XXX XX XX" class="sosInput" value="${value}">
        <button type="button" class="btn btn-danger btn-small" onclick="removeSos(this)">
            <i class="fas fa-trash"></i> Sil
        </button>
    `;
    sosContainer.appendChild(div);
}

// Genel form veri kaydetme
function saveFormData(formId, fieldIds) {
    const formData = {};

    fieldIds.forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (field) {
            formData[fieldId] = field.value;
        }
    });

    formData.lastSaved = new Date().toISOString();
    localStorage.setItem(`${formId}AutoSave`, JSON.stringify(formData));
    showAutoSaveNotification('Değişiklikler kaydedildi');
}

// Genel form veri yükleme
function loadFormData(formId, fieldIds) {
    const saved = localStorage.getItem(`${formId}AutoSave`);
    if (saved) {
        const formData = JSON.parse(saved);

        fieldIds.forEach(fieldId => {
            const field = document.getElementById(fieldId);
            if (field && formData[fieldId]) {
                field.value = formData[fieldId];
            }
        });

        // Öncelik seçimini görsel olarak güncelle (sorun bildir formu için)
        if (formId === 'sorunForm' && formData.priority) {
            document.querySelectorAll('.priority-option').forEach(option => {
                option.classList.remove('selected');
            });
            const selectedOption = document.querySelector(`.priority-option[onclick*="${formData.priority}"]`);
            if (selectedOption) {
                selectedOption.classList.add('selected');
            }
        }

        showRestoredNotification('Kayıtlı veriler geri yüklendi');
    }
}

// Form verilerini temizle
function clearFormData(formId) {
    localStorage.removeItem(`${formId}AutoSave`);
}

// Adres formu verilerini temizle
function clearAdresFormData() {
    localStorage.removeItem('adresFormAutoSave');
}

// Otomatik kaydetme bildirimi
function showAutoSaveNotification(message = 'Değişiklikler kaydedildi') {
    // Küçük bir bildirim göster (isteğe bağlı)
    console.log('AutoSave:', message);

    // Daha gelişmiş bir bildirim için:
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #4CAF50;
        color: white;
        padding: 10px 15px;
        border-radius: 5px;
        z-index: 10000;
        font-size: 14px;
        opacity: 0;
        transition: opacity 0.3s;
    `;
    notification.textContent = '✓ ' + message;
    document.body.appendChild(notification);

    setTimeout(() => notification.style.opacity = '1', 10);
    setTimeout(() => {
        notification.style.opacity = '0';
        setTimeout(() => notification.remove(), 300);
    }, 2000);
}

// Geri yükleme bildirimi
function showRestoredNotification(message = 'Kayıtlı veriler geri yüklendi') {
    console.log('Restored:', message);

    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #2196F3;
        color: white;
        padding: 10px 15px;
        border-radius: 5px;
        z-index: 10000;
        font-size: 14px;
        opacity: 0;
        transition: opacity 0.3s;
    `;
    notification.textContent = '↶ ' + message;
    document.body.appendChild(notification);

    setTimeout(() => notification.style.opacity = '1', 10);
    setTimeout(() => {
        notification.style.opacity = '0';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Form gönderildiğinde otomatik temizleme
function setupFormSubmission() {
    // Sorun bildir formu
    const sorunForm = document.getElementById('sorunForm');
    if (sorunForm) {
        sorunForm.addEventListener('submit', function () {
            clearFormData('sorunForm');
        });
    }

    // Adres kayıt formu için kaydet butonu
    const kaydetBtn = document.querySelector('button[onclick="kaydetAdres()"]');
    if (kaydetBtn) {
        kaydetBtn.addEventListener('click', function () {
            setTimeout(() => {
                clearAdresFormData();
            }, 1000);
        });
    }
}

// Sayfa yüklendiğinde çalıştır
document.addEventListener('DOMContentLoaded', function () {
    initAutoSave();
    setupFormSubmission();

    // Sayfadan ayrılırken kontrol (opsiyonel)
    window.addEventListener('beforeunload', function (e) {
        // Eğer formlar doluysa kullanıcıyı uyar
        const hasSorunData = localStorage.getItem('sorunFormAutoSave');
        const hasAdresData = localStorage.getItem('adresFormAutoSave');

        if (hasSorunData || hasAdresData) {
            // Kullanıcıya kayıtlı veri olduğunu hatırlat
            console.log('Kayıtlı form verileri mevcut');
        }
    });
});

// Mevcut fonksiyonlara entegrasyon için güncellemeler:

// Orijinal kaydetAdres fonksiyonunu güncelle
const originalKaydetAdres = kaydetAdres;
kaydetAdres = function () {
    originalKaydetAdres();
    // Başarılı kayıttan sonra otomatik kaydı temizle
    setTimeout(() => {
        clearAdresFormData();
        showAutoSaveNotification('Adres kaydedildi ve otomatik kayıt temizlendi');
    }, 500);
};

// Orijinal sorunGonder fonksiyonunu güncelle
const originalSorunGonder = sorunGonder;
sorunGonder = function () {
    originalSorunGonder();
    // Başarılı gönderimden sonra otomatik kaydı temizle
    setTimeout(() => {
        clearFormData('sorunForm');
        showAutoSaveNotification('Sorun bildirimi gönderildi ve otomatik kayıt temizlendi');
    }, 500);
};

// Orijinal formuTemizle fonksiyonunu güncelle
const originalFormuTemizle = formuTemizle;
formuTemizle = function () {
    originalFormuTemizle();
    clearFormData('sorunForm');
};

// Orijinal temizleForm fonksiyonunu güncelle
const originalTemizleForm = temizleForm;
temizleForm = function () {
    originalTemizleForm();
    clearAdresFormData();
};