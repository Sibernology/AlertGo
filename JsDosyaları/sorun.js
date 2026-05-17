//! sorun.js

let selectedFiles = [];
let selectedPriority = '';

// Öncelik seçimi
function selectPriority(priority) {
    selectedPriority = priority;

    // Tüm seçeneklerden selected classını kaldır
    document.querySelectorAll('.priority-option').forEach(option => {
        option.classList.remove('selected');
    });

    // Seçilen öğeye selected classını ekle
    event.currentTarget.classList.add('selected');
}

// Dosya seçimi
function handleFileSelect(files) {
    for (let file of files) {
        if (file.size > 5 * 1024 * 1024) {
            showModal('Dosya Boyutu Büyük', `${file.name} dosyası çok büyük! Maksimum dosya boyutu: 5MB`, 'warning');
            continue;
        }

        if (!['image/jpeg', 'image/png', 'application/pdf'].includes(file.type)) {
            showModal('Desteklenmeyen Dosya', `${file.name} desteklenmeyen dosya formatı!`, 'warning');
            continue;
        }

        selectedFiles.push(file);
    }
    renderFileList();
}

function renderFileList() {
    const fileList = document.getElementById('fileList');
    fileList.innerHTML = '';

    selectedFiles.forEach((file, index) => {
        const fileItem = document.createElement('div');
        fileItem.className = 'file-item';
        fileItem.innerHTML = `
            <div class="file-info">
                <i class="fas ${getFileIcon(file.type)}"></i>
                <span>${file.name} (${formatFileSize(file.size)})</span>
            </div>
            <button type="button" class="btn btn-danger btn-small" onclick="removeFile(${index})">
                <i class="fas fa-times"></i>
            </button>
        `;
        fileList.appendChild(fileItem);
    });
}

function getFileIcon(fileType) {
    if (fileType.startsWith('image/')) return 'fa-image';
    if (fileType === 'application/pdf') return 'fa-file-pdf';
    return 'fa-file';
}

function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

function removeFile(index) {
    showConfirmModal(
        'Dosya Sil',
        'Bu dosyayı silmek istediğinizden emin misiniz?',
        function () {
            selectedFiles.splice(index, 1);
            renderFileList();
        }
    );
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
        <div class="modal-content" style="max-width: 450px; background: white; padding: 25px; border-radius: 12px; box-shadow: 0 10px 30px rgba(0,0,0,0.3); text-align: center;">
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
    modal.querySelector('.modal-confirm-btn').addEventListener('click', function () {
        document.body.removeChild(modal);
        onayFonksiyonu();
    });

    // İptal butonu
    modal.querySelector('.modal-cancel-btn').addEventListener('click', function () {
        document.body.removeChild(modal);
    });

    // Modal dışına tıklayınca kapat
    modal.addEventListener('click', function (e) {
        if (e.target === modal) {
            document.body.removeChild(modal);
        }
    });
}

// Sorun gönderme
function sorunGonder() {
    const baslik = document.getElementById('sorunBaslik').value.trim();
    const kategori = document.getElementById('sorunKategori').value;
    const aciklama = document.getElementById('sorunAciklama').value.trim();
    const priority = selectedPriority;

    // Sadece temel kontroller
    if (!baslik) {
        showModal('Eksik Bilgi', 'Lütfen sorun başlığını girin!', 'warning');
        return;
    }

    if (!priority) {
        showModal('Eksik Bilgi', 'Lütfen öncelik seviyesi seçin!', 'warning');
        return;
    }

    const sorun = {
        id: Date.now(),
        baslik,
        kategori: kategori || 'diger',
        priority,
        aciklama: aciklama || 'Açıklama girilmemiş',
        adimlar: document.getElementById('sorunAdimlar').value.trim(),
        iletisim: document.getElementById('iletisim').value.trim(),
        dosyalar: selectedFiles.map(f => f.name),
        tarih: new Date().toLocaleDateString('tr-TR'),
        saat: new Date().toLocaleTimeString('tr-TR'),
        durum: 'pending'
    };

    // LocalStorage'a kaydet
    const sorunlar = JSON.parse(localStorage.getItem('sorunlar') || '[]');
    sorunlar.unshift(sorun);
    localStorage.setItem('sorunlar', JSON.stringify(sorunlar));

    showModal('Başarılı', 'Sorununuz başarıyla bildirildi!', 'success');

    formuTemizle();
    renderSorunlar();
}

function formuTemizle() {
    document.getElementById('sorunForm').reset();
    selectedFiles = [];
    selectedPriority = '';
    document.getElementById('fileList').innerHTML = '';
    document.querySelectorAll('.priority-option').forEach(option => {
        option.classList.remove('selected');
    });
}

// Sorunları listele
function renderSorunlar() {
    const sorunlar = JSON.parse(localStorage.getItem('sorunlar') || '[]');
    const sorunList = document.getElementById('sorunList');
    const emptyState = document.getElementById('emptyState');

    if (sorunlar.length === 0) {
        emptyState.style.display = 'block';
        sorunList.innerHTML = `
            <h2><i class="fas fa-list"></i> Bildirilen Sorunlar</h2>
            ${emptyState.outerHTML}
        `;
        return;
    }

    emptyState.style.display = 'none';

    sorunList.innerHTML = `
        <h2><i class="fas fa-list"></i> Bildirilen Sorunlar (${sorunlar.length})</h2>
        ${sorunlar.map(sorun => `
            <div class="sorun-item">
                <div class="sorun-header">
                    <div>
                        <h3 class="sorun-title">${sorun.baslik}</h3>
                        <div class="sorun-meta">
                            <span><i class="fas fa-tag"></i> ${getKategoriText(sorun.kategori)}</span>
                            <span><i class="fas fa-calendar"></i> ${sorun.tarih} ${sorun.saat}</span>
                            ${sorun.iletisim ? `<span><i class="fas fa-envelope"></i> ${sorun.iletisim}</span>` : ''}
                        </div>
                    </div>
                    <div style="display: flex; gap: 10px; align-items: center;">
                        <span class="priority-badge badge-${sorun.priority}">${getPriorityText(sorun.priority)}</span>
                        <span class="status-badge status-${sorun.durum}">${getStatusText(sorun.durum)}</span>
                    </div>
                </div>
                <div class="sorun-description">
                    <strong>Açıklama:</strong> ${sorun.aciklama}
                </div>
                ${sorun.adimlar ? `
                    <div class="sorun-description">
                        <strong>Tekrar Adımları:</strong> ${sorun.adimlar}
                    </div>
                ` : ''}
                ${sorun.dosyalar && sorun.dosyalar.length > 0 ? `
                    <div class="sorun-description">
                        <strong>Ekli Dosyalar:</strong> ${sorun.dosyalar.join(', ')}
                    </div>
                ` : ''}
                <div class="sorun-actions">
                    <button class="btn btn-primary btn-small" onclick="sorunDetay(${sorun.id})">
                        <i class="fas fa-eye"></i> Detay
                    </button>
                    <button class="btn btn-danger btn-small" onclick="sorunSil(${sorun.id})">
                        <i class="fas fa-trash"></i> Sil
                    </button>
                </div>
            </div>
        `).join('')}
    `;
}

function getKategoriText(kategori) {
    const kategoriler = {
        'teknik': 'Teknik Sorun',
        'uygulama': 'Uygulama Hatası',
        'performans': 'Performans Problemi',
        'guvenlik': 'Güvenlik Açığı',
        'oner': 'Öneri',
        'diger': 'Diğer'
    };
    return kategoriler[kategori] || kategori;
}

function getPriorityText(priority) {
    const priorities = {
        'low': 'Düşük',
        'medium': 'Orta',
        'high': 'Yüksek',
        'critical': 'Kritik'
    };
    return priorities[priority] || priority;
}

function getStatusText(status) {
    const statuses = {
        'pending': 'Bekliyor',
        'inprogress': 'İnceleniyor',
        'resolved': 'Çözüldü'
    };
    return statuses[status] || status;
}

function sorunDetay(id) {
    const sorunlar = JSON.parse(localStorage.getItem('sorunlar') || '[]');
    const sorun = sorunlar.find(s => s.id == id);

    if (sorun) {
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.style.display = 'flex';
        modal.style.zIndex = '10000';

        modal.innerHTML = `
            <div class="modal-content" style="max-width: 600px; background: white; padding: 25px; border-radius: 12px; box-shadow: 0 10px 30px rgba(0,0,0,0.3);">
                <h2 style="color: #0D47A1; margin-bottom: 20px; text-align: center;">📋 Sorun Detayı</h2>
                
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-bottom: 20px;">
                    <div>
                        <strong>Başlık:</strong><br>
                        <span>${sorun.baslik}</span>
                    </div>
                    <div>
                        <strong>Kategori:</strong><br>
                        <span>${getKategoriText(sorun.kategori)}</span>
                    </div>
                    <div>
                        <strong>Öncelik:</strong><br>
                        <span class="priority-badge badge-${sorun.priority}">${getPriorityText(sorun.priority)}</span>
                    </div>
                    <div>
                        <strong>Durum:</strong><br>
                        <span class="status-badge status-${sorun.durum}">${getStatusText(sorun.durum)}</span>
                    </div>
                    <div>
                        <strong>Tarih:</strong><br>
                        <span>${sorun.tarih} ${sorun.saat}</span>
                    </div>
                    ${sorun.iletisim ? `
                    <div>
                        <strong>İletişim:</strong><br>
                        <span>${sorun.iletisim}</span>
                    </div>
                    ` : ''}
                </div>
                
                <div style="margin-bottom: 15px;">
                    <strong>Açıklama:</strong><br>
                    <div style="background: #f8f9fa; padding: 15px; border-radius: 8px; margin-top: 5px;">
                        ${sorun.aciklama}
                    </div>
                </div>
                
                ${sorun.adimlar ? `
                <div style="margin-bottom: 15px;">
                    <strong>Tekrar Adımları:</strong><br>
                    <div style="background: #f8f9fa; padding: 15px; border-radius: 8px; margin-top: 5px;">
                        ${sorun.adimlar}
                    </div>
                </div>
                ` : ''}
                
                ${sorun.dosyalar && sorun.dosyalar.length > 0 ? `
                <div style="margin-bottom: 15px;">
                    <strong>Ekli Dosyalar:</strong><br>
                    <div style="background: #f8f9fa; padding: 15px; border-radius: 8px; margin-top: 5px;">
                        ${sorun.dosyalar.join(', ')}
                    </div>
                </div>
                ` : ''}
                
                <button class="modal-close-btn" style="padding: 12px 30px; background: #3498db; color: white; border: none; border-radius: 8px; font-size: 16px; cursor: pointer; font-weight: bold; width: 100%; margin-top: 15px;">
                    Kapat
                </button>
            </div>
        `;

        document.body.appendChild(modal);

        modal.querySelector('.modal-close-btn').addEventListener('click', function () {
            document.body.removeChild(modal);
        });

        modal.addEventListener('click', function (e) {
            if (e.target === modal) {
                document.body.removeChild(modal);
            }
        });
    }
}

function sorunSil(id) {
    showConfirmModal(
        'Sorun Silme',
        'Bu sorun bildirimini silmek istediğinizden emin misiniz?',
        function () {
            const sorunlar = JSON.parse(localStorage.getItem('sorunlar') || '[]');
            const filtered = sorunlar.filter(s => s.id != id);
            localStorage.setItem('sorunlar', JSON.stringify(filtered));
            renderSorunlar();
        }
    );
}

// Sayfa yüklendiğinde
document.addEventListener('DOMContentLoaded', function () {
    renderSorunlar();

    // Drag and drop
    const fileUpload = document.querySelector('.file-upload');
    if (fileUpload) {
        fileUpload.addEventListener('dragover', (e) => {
            e.preventDefault();
            fileUpload.style.borderColor = '#0D47A1';
            fileUpload.style.background = '#f0f8ff';
        });

        fileUpload.addEventListener('dragleave', (e) => {
            e.preventDefault();
            fileUpload.style.borderColor = '#ccc';
            fileUpload.style.background = '#fafafa';
        });

        fileUpload.addEventListener('drop', (e) => {
            e.preventDefault();
            fileUpload.style.borderColor = '#ccc';
            fileUpload.style.background = '#fafafa';
            handleFileSelect(e.dataTransfer.files);
        });
    }
});


// sorun.js dosyasına ekle
function sorunGonder() {
    const sorunData = {
        id: Date.now().toString(),
        baslik: document.getElementById('sorunBaslik').value,
        kategori: document.getElementById('sorunKategori').value,
        oncelik: document.getElementById('priority').value,
        aciklama: document.getElementById('sorunAciklama').value,
        adimlar: document.getElementById('sorunAdimlar').value,
        iletisim: document.getElementById('iletisim').value,
        tarih: new Date().toLocaleString('tr-TR'),
        durum: 'beklemede'
    };

    // Mevcut sorunları al
    const mevcutSorunlar = JSON.parse(localStorage.getItem('bildirilenSorunlar') || '[]');
    mevcutSorunlar.push(sorunData);

    // localStorage'a kaydet
    localStorage.setItem('bildirilenSorunlar', JSON.stringify(mevcutSorunlar));

    alert('Sorununuz başarıyla bildirildi! Admin tarafından incelenecek.');
    formuTemizle();
}