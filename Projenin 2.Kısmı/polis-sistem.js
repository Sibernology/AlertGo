//! polis-sistemi.js - TAM VERSİYON

// polis-sistem.js - EN BAŞA EKLE
if (typeof authSistemi === 'undefined') {
    // 2 saniye bekle ve tekrar dene
    setTimeout(() => {
        if (typeof authSistemi !== 'undefined' && typeof PolisSistemi !== 'undefined') {
            new PolisSistemi();
        }
    }, 2000);
}

class PolisSistemi {
    constructor() {
        this.cagrilar = [];
        this.oturum = null;
        this.init();
    }

    init() {
        // Önce auth sistemini kontrol et
        if (typeof authSistemi === 'undefined') {
            console.error('Auth sistemi yüklenmedi!');
            return;
        }

        this.oturum = authSistemi.oturumKontrol();
        if (!this.oturum) {
            console.warn('Oturum bulunamadı, sadece public çağrılar gösterilecek');
        }

        this.cagrilariYukle();
        this.setupRealTimeUpdates();
        this.renderCagrilar();
        this.setupEventListeners();
        this.updateStats();

        console.log('🚨 Polis Sistemi Başlatıldı:', this.oturum);
    }

    // Çağrıları localStorage'dan yükle
    cagrilariYukle() {
        try {
            const tumCagrilar = JSON.parse(localStorage.getItem('acilCagrilar') || '[]');
            console.log('📥 Tüm çağrılar:', tumCagrilar);

            // Eğer auth sistemi varsa filtrele, yoksa tümünü göster
            if (this.oturum && typeof authSistemi.cagriFiltrele === 'function') {
                this.cagrilar = authSistemi.cagriFiltrele(tumCagrilar);
            } else {
                this.cagrilar = tumCagrilar;
            }

            console.log('🎯 Filtrelenmiş çağrılar:', this.cagrilar);
        } catch (error) {
            console.error('Çağrılar yüklenirken hata:', error);
            this.cagrilar = [];
        }
    }

    // Gerçek zamanlı güncelleme
    setupRealTimeUpdates() {
        setInterval(() => {
            this.cagrilariYukle();
            this.renderCagrilar();
            this.updateStats();
        }, 3000);
    }

    // Event listener'ları kur
    setupEventListeners() {
        // Manuel yenileme butonu ekle
        setTimeout(() => {
            this.addRefreshButton();
        }, 1000);
    }

    // Yenileme butonu ekle
    addRefreshButton() {
        const dashboardSection = document.getElementById('dashboardSection');
        if (dashboardSection && !document.getElementById('manualRefreshBtn')) {
            const refreshBtn = document.createElement('button');
            refreshBtn.id = 'manualRefreshBtn';
            refreshBtn.innerHTML = '🔄 Çağrıları Yenile';
            refreshBtn.style.cssText = `
                background: #3498db;
                color: white;
                border: none;
                padding: 10px 15px;
                border-radius: 8px;
                cursor: pointer;
                font-weight: bold;
                margin-bottom: 20px;
            `;
            refreshBtn.onclick = () => {
                this.cagrilariYukle();
                this.renderCagrilar();
                this.showNotification('Çağrılar yenilendi', 'success');
            };

            const title = dashboardSection.querySelector('.section-title');
            if (title) {
                title.parentNode.insertBefore(refreshBtn, title.nextSibling);
            }
        }
    }

    // Çağrıları ekrana render et
    renderCagrilar() {
        this.renderRecentCalls();
        this.renderActiveCalls();
        this.renderCompletedCalls();
    }

    // Dashboard'daki son çağrılar
    renderRecentCalls() {
        const container = document.getElementById('recentCallsContainer');
        if (!container) return;

        const sonCagrilar = this.cagrilar
            .filter(c => !c.status || c.status !== 'completed')
            .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
            .slice(0, 5);

        if (sonCagrilar.length === 0) {
            container.innerHTML = this.getEmptyState('📞', 'Henüz çağrı bulunmuyor', 'Aktif çağrı olmadığında burada görünecek');
            return;
        }

        container.innerHTML = sonCagrilar.map(cagri => this.createCallCardHTML(cagri)).join('');
        this.attachEventListeners();
    }

    // Aktif çağrılar
    renderActiveCalls() {
        const container = document.getElementById('activeCallsContainer');
        if (!container) return;

        const aktifCagrilar = this.cagrilar.filter(c => !c.status || c.status !== 'completed');

        if (aktifCagrilar.length === 0) {
            container.innerHTML = this.getEmptyState('🔍', 'Aktif çağrı yok', 'Şu anda bekleyen çağrı bulunmuyor');
            return;
        }

        container.innerHTML = aktifCagrilar.map(cagri => this.createCallCardHTML(cagri)).join('');
        this.attachEventListeners();
    }

    // Tamamlanan çağrılar
    renderCompletedCalls() {
        const container = document.getElementById('completedCallsContainer');
        if (!container) return;

        const tamamlananCagrilar = this.cagrilar.filter(c => c.status === 'completed');

        if (tamamlananCagrilar.length === 0) {
            container.innerHTML = this.getEmptyState('✅', 'Tamamlanan çağrı yok', 'Henüz hiç çağrı tamamlanmamış');
            return;
        }

        container.innerHTML = tamamlananCagrilar.map(cagri => this.createCallCardHTML(cagri)).join('');
        this.attachEventListeners();
    }

    // Event listener'ları ata
    attachEventListeners() {
        // Buton event'lerini dinamik olarak ata
        document.querySelectorAll('.btn-accept').forEach(btn => {
            btn.onclick = (e) => {
                const cagriId = e.target.closest('.call-card').dataset.cagriId;
                this.cagriKabul(cagriId);
            };
        });

        document.querySelectorAll('.btn-complete').forEach(btn => {
            btn.onclick = (e) => {
                const cagriId = e.target.closest('.call-card').dataset.cagriId;
                this.cagriTamamla(cagriId);
            };
        });

        document.querySelectorAll('.btn-map').forEach(btn => {
            btn.onclick = (e) => {
                const cagriId = e.target.closest('.call-card').dataset.cagriId;
                const cagri = this.cagrilar.find(c => c.id === cagriId);
                if (cagri) {
                    this.haritadaGoster(cagri.lat, cagri.lon);
                }
            };
        });

        document.querySelectorAll('.btn-details').forEach(btn => {
            btn.onclick = (e) => {
                const cagriId = e.target.closest('.call-card').dataset.cagriId;
                const cagri = this.cagrilar.find(c => c.id === cagriId);
                if (cagri && cagri.photoURL) {
                    this.fotografGoster(cagri.photoURL);
                }
            };
        });
    }

    // Çağrı kartı HTML'i oluştur
    createCallCardHTML(cagri) {
        const badgeClass = this.getBadgeClass(cagri.priority);
        const timeAgo = this.getTimeAgo(cagri.timestamp);
        const cardClass = this.getCardClass(cagri.durum);
        const isCompleted = cagri.status === 'completed';

        return `
            <div class="call-card ${cardClass}" data-cagri-id="${cagri.id}">
                <div class="call-header">
                    <div class="call-type">
                        <div class="call-icon">${this.getDurumIkon(cagri.durum)}</div>
                        <div class="call-title">${cagri.durum}</div>
                    </div>
                    <div class="call-meta">
                        <span class="call-badge ${badgeClass}">${this.getPriorityText(cagri.priority)}</span>
                        <span class="call-time">${timeAgo}</span>
                    </div>
                </div>

                <div class="call-details">
                    <div class="detail-item">
                        <i class="fas fa-map-marker-alt"></i>
                        <span>${cagri.adres || 'Adres bilgisi yok'}</span>
                    </div>
                    <div class="detail-item">
                        <i class="fas fa-crosshairs"></i>
                        <span>${cagri.lat || 'N/A'}, ${cagri.lon || 'N/A'}</span>
                    </div>
                    ${cagri.reason ? `
                    <div class="detail-item">
                        <i class="fas fa-comment"></i>
                        <span>${cagri.reason}</span>
                    </div>
                    ` : ''}
                    ${cagri.assignedTo ? `
                    <div class="detail-item">
                        <i class="fas fa-user"></i>
                        <span><strong>Görevli:</strong> ${cagri.assignedTo}</span>
                    </div>
                    ` : ''}
                </div>

                <div class="call-actions">
                    ${!isCompleted ? `
                        ${!cagri.assignedTo ? `
                            <button class="action-btn btn-accept">
                                <i class="fas fa-check"></i> Kabul Et
                            </button>
                        ` : `
                            <button class="action-btn btn-accept" style="background: #f39c12;">
                                <i class="fas fa-user-check"></i> ${cagri.assignedTo}
                            </button>
                        `}
                        <button class="action-btn btn-map">
                            <i class="fas fa-map"></i> Harita
                        </button>
                        <button class="action-btn btn-complete">
                            <i class="fas fa-flag"></i> Tamamla
                        </button>
                    ` : `
                        <button class="action-btn btn-complete" style="background: #27ae60;">
                            <i class="fas fa-check-double"></i> Tamamlandı
                        </button>
                    `}
                    
                    ${cagri.photoURL ? `
                        <button class="action-btn btn-details">
                            <i class="fas fa-camera"></i> Fotoğraf
                        </button>
                    ` : ''}
                </div>

                ${cagri.assignedTo && !isCompleted ? `
                    <div style="margin-top: 10px; padding: 8px; background: #fff3cd; border-radius: 5px; font-size: 12px;">
                        <i class="fas fa-info-circle"></i> 
                        <strong>Bu çağrı ${cagri.assignedTo} tarafından üstlenildi</strong>
                    </div>
                ` : ''}
            </div>
        `;
    }

    // Boş durum HTML'i
    getEmptyState(icon, title, message) {
        return `
            <div class="empty-state">
                <div style="font-size: 80px; margin-bottom: 20px; opacity: 0.5;">${icon}</div>
                <h3>${title}</h3>
                <p>${message}</p>
                <button class="action-btn btn-accept" onclick="polisSistemi.cagrilariYukle(); polisSistemi.renderCagrilar();" style="margin-top: 20px;">
                    <i class="fas fa-sync"></i> Yenile
                </button>
            </div>
        `;
    }

    // Çağrıyı kabul et
    cagriKabul(cagriId) {
        const cagri = this.cagrilar.find(c => c.id === cagriId);
        if (cagri) {
            const userName = this.oturum ? `${this.oturum.ad} ${this.oturum.soyad}` : 'Anonim Kullanıcı';

            cagri.assignedTo = userName;
            cagri.status = 'accepted';
            cagri.acceptedAt = new Date().toISOString();

            this.guncelleLocalStorage();
            this.renderCagrilar();
            this.showNotification('✅ Çağrı başarıyla kabul edildi', 'success');

            console.log('Çağrı kabul edildi:', cagri);
        }
    }

    // Çağrıyı tamamla
    // polis-sistemi.js içinde cagriTamamla fonksiyonunu BUL ve ŞUNUNLA DEĞİŞTİR:

    // Çağrıyı tamamla - VATANDAŞTAN DA SİL
    cagriTamamla(cagriId) {
        const cagri = this.cagrilar.find(c => c.id === cagriId);
        if (cagri) {
            this.showConfirmModal(
                'Çağrı Tamamlandı',
                `"${cagri.durum}" çağrısını tamamlandı olarak işaretlemek istediğinizden emin misiniz?<br><br>
            <strong>⚠️ Bu işlem çağrıyı vatandaşın ekranından da silecektir!</strong>`,
                () => {
                    // 1. Çağrıyı tamamlandı olarak işaretle
                    cagri.status = 'completed';
                    cagri.completedAt = new Date().toISOString();
                    cagri.completedBy = this.oturum ? `${this.oturum.ad} ${this.oturum.soyad}` : 'Sistem';

                    // 2. LocalStorage'ı güncelle
                    this.guncelleLocalStorage();

                    // 3. VATANDAŞIN LİSTESİNDEN SİL
                    this.cagriyiVatandastanSil(cagriId);

                    // 4. UI'yı güncelle
                    this.renderCagrilar();
                    this.showNotification('✅ Çağrı başarıyla tamamlandı ve vatandaşın listesinden kaldırıldı', 'success');

                    console.log('Çağrı tamamlandı ve silindi:', cagri);
                }
            );
        }
    }

    // YENİ FONKSİYON EKLE: Çağrıyı vatandaşın listesinden sil
    cagriyiVatandastanSil(cagriId) {
        console.log('🗑️ Çağrı vatandaştan siliniyor:', cagriId);

        // 1. acilCagrilar listesinden sil (vatandaşın ana listesi)
        let acilCagrilar = JSON.parse(localStorage.getItem('acilCagrilar') || '[]');
        acilCagrilar = acilCagrilar.filter(c => c.id !== cagriId);
        localStorage.setItem('acilCagrilar', JSON.stringify(acilCagrilar));

        // 2. yapilanCagrilar listesinden sil (vatandaşın yapılan çağrılar listesi)
        let yapilanCagrilar = JSON.parse(localStorage.getItem('yapilanCagrilar') || '[]');
        yapilanCagrilar = yapilanCagrilar.filter(c => c.id !== cagriId);
        localStorage.setItem('yapilanCagrilar', JSON.stringify(yapilanCagrilar));

        // 3. callsContainer'dan da sil (vatandaşın ekranındaki kartları)
        this.temizleVatandasEkrani(cagriId);

        console.log('✅ Çağrı vatandaştan silindi');
    }

    // YENİ FONKSİYON EKLE: Vatandaşın ekranını temizle
    temizleVatandasEkrani(cagriId) {
        // Vatandaş tarafındaki callsContainer'dan çağrı kartını sil
        // Bu fonksiyon vatandaş tarafında çalıştığında ekranı temizler
        console.log('🖥️ Vatandaş ekranı temizleniyor:', cagriId);

        // Eğer vatandaş tarafındaysak, kartı DOM'dan kaldır
        if (typeof callsContainer !== 'undefined') {
            const card = document.querySelector(`[data-cagri-id="${cagriId}"]`);
            if (card) {
                card.remove();
                console.log('🗑️ Çağrı kartı vatandaş ekranından kaldırıldı');
            }
        }

        // Vatandaş tarafındaki localStorage'ı da güncelle
        this.vatandasLocalStorageGuncelle();
    }

    // YENİ FONKSİYON EKLE: Vatandaş localStorage'ını güncelle
    vatandasLocalStorageGuncelle() {
        // Vatandaş tarafındaki verileri senkronize et
        console.log('🔄 Vatandaş localStorage güncelleniyor...');

        // Bu fonksiyon vatandaş tarafında çalıştığında verileri günceller
        if (typeof renderSorunlar === 'function') {
            renderSorunlar(); // Vatandaşın listesini yeniden render et
        }

        if (typeof loadCalls === 'function') {
            loadCalls(); // Vatandaşın çağrı listesini yeniden yükle
        }
    }

    // Haritada göster
    haritadaGoster(lat, lon) {
        if (!lat || !lon) {
            this.showNotification('📍 Konum bilgisi bulunamadı', 'warning');
            return;
        }

        const url = `https://www.google.com/maps?q=${lat},${lon}`;
        window.open(url, '_blank');
        this.showNotification('🗺️ Harita yeni sekmede açılıyor...', 'info');
    }

    // Fotoğraf göster
    fotografGoster(photoURL) {
        if (!photoURL) {
            this.showNotification('📸 Fotoğraf bulunamadı', 'warning');
            return;
        }

        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0,0,0,0.8);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 10000;
        `;

        modal.innerHTML = `
            <div style="background: white; padding: 20px; border-radius: 15px; max-width: 90vw; max-height: 90vh; position: relative;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px;">
                    <h3 style="color: #2c3e50; margin: 0;">📸 Olay Fotoğrafı</h3>
                    <button onclick="this.closest('.modal').remove()" style="background: #e74c3c; color: white; border: none; border-radius: 5px; padding: 8px 12px; cursor: pointer; font-weight: bold;">
                        ✕ Kapat
                    </button>
                </div>
                <img src="${photoURL}" alt="Olay Fotoğrafı" style="max-width: 100%; max-height: 70vh; border-radius: 8px; border: 2px solid #ddd;">
                <div style="margin-top: 10px; text-align: center;">
                    <a href="${photoURL}" target="_blank" style="color: #3498db; text-decoration: none;">
                        <i class="fas fa-external-link-alt"></i> Fotoğrafı yeni sekmede aç
                    </a>
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        // Modal dışına tıklayınca kapat
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                document.body.removeChild(modal);
            }
        });
    }

    // Onay modalı göster
    showConfirmModal(title, message, onConfirm) {
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0,0,0,0.5);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 10000;
        `;

        modal.innerHTML = `
            <div style="background: white; padding: 25px; border-radius: 12px; box-shadow: 0 10px 30px rgba(0,0,0,0.3); text-align: center; max-width: 400px;">
                <div style="font-size: 48px; margin-bottom: 15px;">❓</div>
                <h2 style="color: #e74c3c; margin-bottom: 15px; font-size: 22px;">${title}</h2>
                <p style="margin-bottom: 25px; line-height: 1.5; color: #555; font-size: 16px;">${message}</p>
                <div style="display: flex; gap: 15px; justify-content: center;">
                    <button class="modal-cancel-btn" style="padding: 12px 25px; background: #95a5a6; color: white; border: none; border-radius: 8px; font-size: 16px; cursor: pointer; font-weight: bold;">
                        İptal
                    </button>
                    <button class="modal-confirm-btn" style="padding: 12px 25px; background: #e74c3c; color: white; border: none; border-radius: 8px; font-size: 16px; cursor: pointer; font-weight: bold;">
                        Onayla
                    </button>
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        // Onay butonu
        modal.querySelector('.modal-confirm-btn').addEventListener('click', function () {
            document.body.removeChild(modal);
            onConfirm();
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

    // LocalStorage'ı güncelle
    guncelleLocalStorage() {
        try {
            const tumCagrilar = JSON.parse(localStorage.getItem('acilCagrilar') || '[]');

            this.cagrilar.forEach(guncelCagri => {
                const index = tumCagrilar.findIndex(c => c.id === guncelCagri.id);
                if (index !== -1) {
                    tumCagrilar[index] = guncelCagri;
                }
            });

            localStorage.setItem('acilCagrilar', JSON.stringify(tumCagrilar));
            console.log('💾 LocalStorage güncellendi:', tumCagrilar);
        } catch (error) {
            console.error('LocalStorage güncellenirken hata:', error);
        }
    }

    // İstatistikleri güncelle
    updateStats() {
        try {
            const tumCagrilar = JSON.parse(localStorage.getItem('acilCagrilar') || '[]');
            const filtrelenmisCagrilar = this.oturum && typeof authSistemi.cagriFiltrele === 'function'
                ? authSistemi.cagriFiltrele(tumCagrilar)
                : tumCagrilar;

            const aktifCagrilar = filtrelenmisCagrilar.filter(c => !c.status || c.status !== 'completed');
            const tamamlananCagrilar = filtrelenmisCagrilar.filter(c => c.status === 'completed');
            const acilCagrilar = filtrelenmisCagrilar.filter(c => c.priority === 'emergency' ||
                c.durum.includes('Acil') ||
                c.durum.includes('Kaçırıldım') ||
                c.durum.includes('Takip'));

            if (document.getElementById('totalCalls')) {
                document.getElementById('totalCalls').textContent = filtrelenmisCagrilar.length;
                document.getElementById('activeCalls').textContent = aktifCagrilar.length;
                document.getElementById('completedCalls').textContent = tamamlananCagrilar.length;
                document.getElementById('emergencyCalls').textContent = acilCagrilar.length;

                const activeCallsBadge = document.getElementById('activeCallsBadge');
                if (activeCallsBadge) {
                    activeCallsBadge.textContent = aktifCagrilar.length;
                    activeCallsBadge.style.display = aktifCagrilar.length > 0 ? 'flex' : 'none';
                }
            }
        } catch (error) {
            console.error('İstatistikler güncellenirken hata:', error);
        }
    }

    // Bildirim göster
    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'success' ? '#27ae60' : type === 'warning' ? '#f39c12' : '#3498db'};
            color: white;
            padding: 15px 20px;
            border-radius: 8px;
            z-index: 10001;
            font-weight: 600;
            box-shadow: 0 5px 15px rgba(0,0,0,0.2);
            animation: slideInRight 0.3s ease;
        `;

        notification.innerHTML = `
            <div style="display: flex; align-items: center; gap: 10px;">
                <i class="fas fa-${type === 'success' ? 'check' : type === 'warning' ? 'exclamation-triangle' : 'info-circle'}"></i>
                <span>${message}</span>
            </div>
        `;

        document.body.appendChild(notification);

        // 3 saniye sonra kaldır
        setTimeout(() => {
            if (notification.parentNode) {
                notification.style.animation = 'slideOutRight 0.3s ease';
                setTimeout(() => {
                    if (notification.parentNode) {
                        notification.parentNode.removeChild(notification);
                    }
                }, 300);
            }
        }, 3000);
    }

    // Yardımcı fonksiyonlar
    getDurumIkon(durum) {
        if (!durum) return '📞';

        const durumLower = durum.toLowerCase();
        if (durumLower.includes('yangın')) return '🔥';
        if (durumLower.includes('ambulans')) return '🚑';
        if (durumLower.includes('polis')) return '🚓';
        if (durumLower.includes('kaçırıldım')) return '🆘';
        if (durumLower.includes('takip')) return '🚨';
        if (durumLower.includes('acil')) return '⚠️';
        if (durumLower.includes('hırsız')) return '👤';
        return '📞';
    }

    getBadgeClass(priority) {
        if (!priority) return 'badge-medium';

        const classes = {
            'emergency': 'badge-emergency',
            'high': 'badge-high',
            'medium': 'badge-medium',
            'low': 'badge-low'
        };
        return classes[priority] || 'badge-medium';
    }

    getCardClass(durum) {
        if (!durum) return '';

        const durumLower = durum.toLowerCase();
        if (durumLower.includes('yangın')) return 'fire';
        if (durumLower.includes('ambulans')) return 'ambulance';
        if (durumLower.includes('acil') || durumLower.includes('kaçırıldım') || durumLower.includes('takip')) return 'emergency';
        return '';
    }

    getPriorityText(priority) {
        if (!priority) return 'ORTA';

        const texts = {
            'emergency': 'ACİL',
            'high': 'YÜKSEK',
            'medium': 'ORTA',
            'low': 'DÜŞÜK'
        };
        return texts[priority] || 'ORTA';
    }

    getTimeAgo(timestamp) {
        if (!timestamp) return 'Bilinmiyor';

        try {
            const now = new Date();
            const time = new Date(timestamp);
            const diffMs = now - time;
            const diffMins = Math.floor(diffMs / 60000);
            const diffHours = Math.floor(diffMs / 3600000);

            if (diffMins < 1) return 'Şimdi';
            if (diffMins < 60) return `${diffMins} dakika önce`;
            if (diffHours < 24) return `${diffHours} saat önce`;
            return time.toLocaleDateString('tr-TR');
        } catch (error) {
            return 'Bilinmiyor';
        }
    }

    // Debug fonksiyonu - çağrı ekleme (test için)
    testCagriEkle() {
        const testCagri = {
            id: 'test_' + Date.now(),
            durum: '🚑 Ambulans İhtiyacı',
            adres: 'Test Adres - Demo',
            lat: '41.0082',
            lon: '28.9784',
            reason: 'Test amaçlı acil ambulans ihtiyacı',
            timestamp: new Date().toISOString(),
            status: 'pending',
            priority: 'high'
        };

        const calls = JSON.parse(localStorage.getItem('acilCagrilar') || '[]');
        calls.push(testCagri);
        localStorage.setItem('acilCagrilar', JSON.stringify(calls));

        this.cagrilariYukle();
        this.renderCagrilar();
        this.showNotification('✅ Test çağrısı eklendi!', 'success');
    }
}

// Global instance oluştur
let polisSistemi;

// Sayfa yüklendiğinde başlat
document.addEventListener('DOMContentLoaded', function () {
    setTimeout(() => {
        polisSistemi = new PolisSistemi();

        // Debug için global erişim
        window.polisSistemi = polisSistemi;

        // Test butonu ekle (sadece development'ta)
        if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
            const testBtn = document.createElement('button');
            testBtn.innerHTML = '🧪 Test Çağrısı Ekle';
            testBtn.style.cssText = `
                position: fixed;
                bottom: 20px;
                right: 20px;
                background: #9b59b6;
                color: white;
                border: none;
                padding: 10px 15px;
                border-radius: 8px;
                cursor: pointer;
                font-weight: bold;
                z-index: 9999;
            `;
            testBtn.onclick = () => polisSistemi.testCagriEkle();
            document.body.appendChild(testBtn);
        }
    }, 1000);
});

// CSS animasyonları ekle
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    
    @keyframes slideOutRight {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
    
    .call-card {
        animation: fadeIn 0.5s ease;
    }
    
    @keyframes fadeIn {
        from { opacity: 0; transform: translateY(20px); }
        to { opacity: 1; transform: translateY(0); }
    }
`;
document.head.appendChild(style);

