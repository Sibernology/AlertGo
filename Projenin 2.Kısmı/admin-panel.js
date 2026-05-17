// admin-panel.js - TAM ÇALIŞAN PROFESYONEL VERSİYON
class AdminPanel {
    constructor() {
        this.authSistemi = authSistemi;
        this.init();
    }

    init() {
        console.log('🔄 AdminPanel başlatılıyor...');

        if (!this.authSistemi.adminMi()) {
            this.showNotification('❌ Bu sayfaya erişim yetkiniz yok!', 'error');
            setTimeout(() => {
                window.location.href = 'login.html';
            }, 2000);
            return;
        }

        this.loadDashboard();
        this.setupEventListeners();
        this.showNotification('✅ Admin paneline hoş geldiniz!', 'success');
    }

    setupEventListeners() {
        // Navigation event listeners
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const section = e.target.getAttribute('data-section');
                this.showSection(section);
            });
        });

        // Global event listeners
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('close-modal')) {
                this.closeAllModals();
            }
        });
    }

    showSection(sectionName) {
        console.log('📁 Section değiştiriliyor:', sectionName);

        // Tüm sectionları gizle
        document.querySelectorAll('.content-section').forEach(section => {
            section.classList.remove('active');
        });

        // Tüm nav itemları pasif yap
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
        });

        // Aktif sectionı göster
        const section = document.getElementById(sectionName + 'Section');
        if (section) {
            section.classList.add('active');

            // Aktif nav itemını işaretle
            document.querySelector(`[data-section="${sectionName}"]`).classList.add('active');

            // Sectiona özel yükleme fonksiyonları
            switch (sectionName) {
                case 'dashboard':
                    this.loadDashboard();
                    break;
                case 'users':
                    this.loadUsers();
                    break;
                case 'calls':
                    this.loadAllCalls();
                    break;
                case 'system':
                    this.loadSystemInfo();
                    break;
                case 'personel':
                    this.loadPersonelOnaylari();
                    break;
            }
        }
    }

    loadDashboard() {
        console.log('📊 Dashboard yükleniyor...');
        this.updateAdminStats();
        this.loadRecentActivity();
        this.loadQuickStats();
    }

    updateAdminStats() {
        try {
            const kullanicilar = this.authSistemi.kullanicilar;
            const cagrilar = JSON.parse(localStorage.getItem('acilCagrilar') || '[]');
            const personelKayitlari = JSON.parse(localStorage.getItem('personelKayitlari') || '[]');

            const aktifCagrilar = cagrilar.filter(c => !c.status || c.status !== 'completed');
            const tamamlananCagrilar = cagrilar.filter(c => c.status === 'completed');
            const bekleyenPersonel = personelKayitlari.filter(p => p.onayDurumu === 'bekliyor');

            // İstatistikleri güncelle
            const stats = {
                'totalUsers': kullanicilar.length,
                'totalCalls': cagrilar.length,
                'activeCalls': aktifCagrilar.length,
                'completedCalls': tamamlananCagrilar.length,
                'pendingPersonel': bekleyenPersonel.length
            };

            Object.keys(stats).forEach(key => {
                const element = document.getElementById(key);
                if (element) {
                    element.textContent = stats[key];
                    // Animasyon efekti
                    element.style.transform = 'scale(1.1)';
                    setTimeout(() => {
                        element.style.transform = 'scale(1)';
                    }, 300);
                }
            });

        } catch (error) {
            console.error('❌ İstatistik güncelleme hatası:', error);
        }
    }

    loadRecentActivity() {
        try {
            const container = document.getElementById('recentActivity');
            if (!container) return;

            const cagrilar = JSON.parse(localStorage.getItem('acilCagrilar') || '[]')
                .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
                .slice(0, 5);

            let html = '';
            if (cagrilar.length === 0) {
                html = '<div class="no-data">Henüz çağrı bulunmuyor</div>';
            } else {
                cagrilar.forEach(cagri => {
                    const zaman = new Date(cagri.timestamp);
                    const simdi = new Date();
                    const dakikaFarki = Math.floor((simdi - zaman) / (1000 * 60));

                    html += `
                        <div class="activity-item">
                            <div class="activity-icon">🚨</div>
                            <div class="activity-content">
                                <div class="activity-title">${cagri.durum || 'Acil Çağrı'}</div>
                                <div class="activity-details">
                                    <span>👤 ${cagri.userId || 'Anonim'}</span>
                                    <span>📍 ${cagri.adres || 'Adres belirtilmemiş'}</span>
                                    <span>🕒 ${dakikaFarki} dakika önce</span>
                                </div>
                            </div>
                            <div class="activity-status ${cagri.status === 'completed' ? 'completed' : 'active'}">
                                ${cagri.status === 'completed' ? '✅' : '🟢'}
                            </div>
                        </div>
                    `;
                });
            }

            container.innerHTML = html;
        } catch (error) {
            console.error('❌ Son aktiviteler yüklenirken hata:', error);
        }
    }

    loadQuickStats() {
        try {
            const container = document.getElementById('quickStats');
            if (!container) return;

            const kullanicilar = this.authSistemi.kullanicilar;
            const roller = {
                'vatandas': kullanicilar.filter(u => u.rol === 'vatandas').length,
                'polis': kullanicilar.filter(u => u.rol === 'polis').length,
                'ambulans': kullanicilar.filter(u => u.rol === 'ambulans').length,
                'itfaiye': kullanicilar.filter(u => u.rol === 'itfaiye').length,
                'admin': kullanicilar.filter(u => u.rol === 'admin').length
            };

            let html = '';
            for (const [rol, sayi] of Object.entries(roller)) {
                if (sayi > 0) {
                    const icon = this.getRoleIcon(rol);
                    html += `
                        <div class="stat-item">
                            <div class="stat-icon">${icon}</div>
                            <div class="stat-info">
                                <div class="stat-value">${sayi}</div>
                                <div class="stat-label">${this.getRolDisplayName(rol)}</div>
                            </div>
                        </div>
                    `;
                }
            }

            container.innerHTML = html;
        } catch (error) {
            console.error('❌ Hızlı istatistikler yüklenirken hata:', error);
        }
    }

    loadUsers() {
        try {
            console.log('👥 Kullanıcılar yükleniyor...');
            const kullanicilar = this.authSistemi.tumKullanicilariGetir();
            const container = document.getElementById('usersTableBody');

            if (!container) {
                console.log('❌ Kullanıcı tablosu bulunamadı');
                return;
            }

            let html = '';
            if (kullanicilar.length === 0) {
                html = `
                    <tr>
                        <td colspan="7" class="no-data">
                            <div>📭 Henüz kullanıcı bulunmuyor</div>
                        </td>
                    </tr>
                `;
            } else {
                kullanicilar.forEach(kullanici => {
                    const kayitTarihi = new Date(kullanici.kayitTarihi);
                    const simdi = new Date();
                    const gunFarki = Math.floor((simdi - kayitTarihi) / (1000 * 60 * 60 * 24));
                    const aktifDurum = kullanici.aktif !== false ? 'aktif' : 'pasif';

                    html += `
                        <tr>
                            <td>${kullanici.id}</td>
                            <td>
                                <div class="user-info">
                                    <div class="user-name">${kullanici.ad} ${kullanici.soyad}</div>
                                    <div class="user-meta">
                                        <span class="user-days">${gunFarki} gündür üye</span>
                                        <span class="user-status ${aktifDurum}">${aktifDurum === 'aktif' ? '🟢' : '🔴'}</span>
                                    </div>
                                </div>
                            </td>
                            <td>${kullanici.email}</td>
                            <td>
                                <div class="password-cell">
                                    <span>••••••••</span>
                                </div>
                            </td>
                            <td>
                                <span class="user-role role-${kullanici.rol}">
                                    ${this.getRolDisplayName(kullanici.rol)}
                                </span>
                            </td>
                            <td>${kayitTarihi.toLocaleDateString('tr-TR')}</td>
                            <td>
                                <div class="action-buttons">
                                    <button class="btn-icon btn-edit" onclick="adminPanel.openEditModal('${kullanici.id}')" title="Kullanıcıyı Düzenle">
                                        <i class="fas fa-edit"></i>
                                    </button>
                                    <button class="btn-icon btn-reset" onclick="adminPanel.resetPassword('${kullanici.id}')" title="Şifre Sıfırla">
                                        <i class="fas fa-key"></i>
                                    </button>
                                    ${kullanici.rol !== 'admin' ? `
                                        <button class="btn-icon btn-delete" onclick="adminPanel.deleteUser('${kullanici.id}')" title="Kullanıcıyı Sil">
                                            <i class="fas fa-trash"></i>
                                        </button>
                                    ` : ''}
                                </div>
                            </td>
                        </tr>
                    `;
                });
            }

            container.innerHTML = html;
            console.log(`✅ ${kullanicilar.length} kullanıcı yüklendi`);

        } catch (error) {
            console.error('❌ Kullanıcılar yüklenirken hata:', error);
            this.showNotification('Kullanıcılar yüklenirken hata oluştu!', 'error');
        }
    }


    // KULLANICI DÜZENLEME MODAL'I - GELİŞMİŞ VERSİYON
    openEditModal(userId) {
        const kullanici = this.authSistemi.kullanicilar.find(u => u.id === userId);
        if (!kullanici) {
            this.showNotification('❌ Kullanıcı bulunamadı!', 'error');
            return;
        }

        const kayitTarihi = new Date(kullanici.kayitTarihi);
        const gunFarki = Math.floor((new Date() - kayitTarihi) / (1000 * 60 * 60 * 24));

        const modalHTML = `
            <div class="modal-overlay active" id="editUserModal">
                <div class="modal-content large-modal">
                    <div class="modal-header">
                        <h3><i class="fas fa-user-edit"></i> Kullanıcı Düzenle</h3>
                        <button class="close-modal">&times;</button>
                    </div>
                    
                    <div class="modal-body">
                        <div class="user-profile-header">
                            <div class="user-avatar">${kullanici.ad[0]}${kullanici.soyad[0]}</div>
                            <div class="user-profile-info">
                                <h4>${kullanici.ad} ${kullanici.soyad}</h4>
                                <p>${kullanici.email} • ${gunFarki} gündür üye</p>
                            </div>
                        </div>

                        <div class="form-grid">
                            <div class="form-group">
                                <label for="editUserName">👤 Ad</label>
                                <input type="text" id="editUserName" value="${kullanici.ad}" class="form-input" required>
                            </div>
                            
                            <div class="form-group">
                                <label for="editUserSurname">👤 Soyad</label>
                                <input type="text" id="editUserSurname" value="${kullanici.soyad}" class="form-input" required>
                            </div>
                            
                            <div class="form-group">
                                <label for="editUserEmail">📧 E-posta</label>
                                <input type="email" id="editUserEmail" value="${kullanici.email}" class="form-input" required>
                            </div>
                            
                            <div class="form-group">
                                <label for="editUserRole">🎭 Rol</label>
                                <select id="editUserRole" class="form-input">
                                    <option value="vatandas" ${kullanici.rol === 'vatandas' ? 'selected' : ''}>👤 Vatandaş</option>
                                    <option value="polis" ${kullanici.rol === 'polis' ? 'selected' : ''}>🚓 Polis</option>
                                    <option value="ambulans" ${kullanici.rol === 'ambulans' ? 'selected' : ''}>🚑 Ambulans</option>
                                    <option value="itfaiye" ${kullanici.rol === 'itfaiye' ? 'selected' : ''}>🚒 İtfaiye</option>
                                    <option value="admin" ${kullanici.rol === 'admin' ? 'selected' : ''}>👑 Admin</option>
                                </select>
                            </div>

                        <div class="form-group full-width">
                                <label>📊 Durum</label>
                                <div class="status-options">
                                    <label class="status-option">
                                        <input type="radio" name="userStatus" value="active" ${kullanici.aktif !== false ? 'checked' : ''}>
                                        <span class="status-badge active">
                                            <i class="fas fa-check-circle"></i> Aktif
                                        </span>
                                    </label>
                                    <label class="status-option">
                                        <input type="radio" name="userStatus" value="inactive" ${kullanici.aktif === false ? 'checked' : ''}>
                                        <span class="status-badge inactive">
                                            <i class="fas fa-pause-circle"></i> Pasif
                                        </span>
                                    </label>
                                </div>
                            </div>

                            <div class="form-group full-width">
                                <label for="editUserNotes">📝 Notlar</label>
                                <textarea id="editUserNotes" class="form-textarea" placeholder="Kullanıcı hakkında notlar...">${kullanici.notlar || ''}</textarea>
                            </div>

                            <div class="form-group full-width">
                                <label>📈 İstatistikler</label>
                                <div class="user-stats">
                                    <div class="stat-card">
                                        <div class="stat-value">${gunFarki}</div>
                                        <div class="stat-label">Gündür Üye</div>
                                    </div>
                                    <div class="stat-card">
                                        <div class="stat-value">${kullanici.rol}</div>
                                        <div class="stat-label">Mevcut Rol</div>
                                    </div>
                                    <div class="stat-card">
                                        <div class="stat-value">${kullanici.aktif !== false ? 'Aktif' : 'Pasif'}</div>
                                        <div class="stat-label">Durum</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="modal-footer">
                        <button class="btn btn-secondary" onclick="adminPanel.closeEditModal()">
                            <i class="fas fa-times"></i> İptal
                        </button>
                        <button class="btn btn-warning" onclick="adminPanel.forceLogout('${kullanici.id}')">
                            <i class="fas fa-sign-out-alt"></i> Oturumu Kapat
                        </button>
                        <button class="btn btn-danger" onclick="adminPanel.resetPassword('${kullanici.id}')">
                            <i class="fas fa-key"></i> Şifre Sıfırla
                        </button>
                        <button class="btn btn-primary" onclick="adminPanel.saveUserChanges('${kullanici.id}')">
                            <i class="fas fa-save"></i> Değişiklikleri Kaydet
                        </button>
                    </div>
                </div>
            </div>
        `;

        // Eski modal varsa kaldır
        this.closeEditModal();
        document.body.insertAdjacentHTML('beforeend', modalHTML);
    }

    closeEditModal() {
        const modal = document.getElementById('editUserModal');
        if (modal) modal.remove();
    }

    closeAllModals() {
        document.querySelectorAll('.modal-overlay').forEach(modal => modal.remove());
    }

    copyToClipboard(text) {
        navigator.clipboard.writeText(text).then(() => {
            this.showNotification('✅ Hash panoya kopyalandı!', 'success');
        }).catch(() => {
            // Fallback
            const textArea = document.createElement('textarea');
            textArea.value = text;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
            this.showNotification('✅ Hash panoya kopyalandı!', 'success');
        });
    }

    saveUserChanges(userId) {
        const kullanici = this.authSistemi.kullanicilar.find(u => u.id === userId);
        if (!kullanici) {
            this.showNotification('❌ Kullanıcı bulunamadı!', 'error');
            return;
        }

        const yeniAd = document.getElementById('editUserName').value.trim();
        const yeniSoyad = document.getElementById('editUserSurname').value.trim();
        const yeniEmail = document.getElementById('editUserEmail').value.trim();
        const yeniRol = document.getElementById('editUserRole').value;
        const notlar = document.getElementById('editUserNotes').value.trim();
        const durum = document.querySelector('input[name="userStatus"]:checked').value;

        // Validasyon
        if (!yeniAd || !yeniSoyad || !yeniEmail) {
            this.showNotification('❌ Ad, soyad ve e-posta alanları zorunludur!', 'error');
            return;
        }

        // Email kontrolü
        const emailKontrol = this.authSistemi.kullanicilar.find(u =>
            u.email === yeniEmail && u.id !== userId
        );
        if (emailKontrol) {
            this.showNotification('❌ Bu e-posta adresi başka kullanıcı tarafından kullanılıyor!', 'error');
            return;
        }

        try {
            // Kullanıcıyı güncelle
            kullanici.ad = yeniAd;
            kullanici.soyad = yeniSoyad;
            kullanici.email = yeniEmail;
            kullanici.rol = yeniRol;
            kullanici.notlar = notlar;
            kullanici.aktif = durum === 'active';
            kullanici.guncellemeTarihi = new Date().toISOString();

            // LocalStorage'ı güncelle
            localStorage.setItem('kullanicilar', JSON.stringify(this.authSistemi.kullanicilar));

            this.closeEditModal();
            this.loadUsers();
            this.updateAdminStats();
            this.showNotification('✅ Kullanıcı başarıyla güncellendi!', 'success');

        } catch (error) {
            this.showNotification('❌ Güncelleme sırasında hata: ' + error.message, 'error');
        }
    }

    resetPassword(userId) {
        const kullanici = this.authSistemi.kullanicilar.find(u => u.id === userId);
        if (!kullanici) {
            this.showNotification('❌ Kullanıcı bulunamadı!', 'error');
            return;
        }

        const yeniSifre = prompt(`${kullanici.ad} ${kullanici.soyad} için yeni şifreyi girin (en az 6 karakter):`);

        if (!yeniSifre) return;

        if (yeniSifre.length < 6) {
            this.showNotification('❌ Şifre en az 6 karakter olmalıdır!', 'error');
            return;
        }

        try {
            this.authSistemi.sifreSifirla(userId, yeniSifre);
            this.loadUsers();
            this.showNotification('✅ Şifre başarıyla sıfırlandı!', 'success');
        } catch (error) {
            this.showNotification('❌ Şifre sıfırlama hatası: ' + error.message, 'error');
        }
    }

    forceLogout(userId) {
        if (confirm('Bu kullanıcının oturumunu kapatmak istediğinizden emin misiniz?')) {
            const oturum = JSON.parse(localStorage.getItem('oturum') || 'null');
            if (oturum && oturum.kullaniciId === userId) {
                localStorage.removeItem('oturum');
                localStorage.removeItem('currentUser');
                this.showNotification('✅ Kullanıcı oturumu kapatıldı!', 'success');
            } else {
                this.showNotification('ℹ️ Kullanıcı zaten oturum açmamış.', 'info');
            }
        }
    }

    deleteUser(userId) {
        const kullanici = this.authSistemi.kullanicilar.find(u => u.id === userId);
        if (!kullanici) {
            this.showNotification('❌ Kullanıcı bulunamadı!', 'error');
            return;
        }

        if (kullanici.rol === 'admin') {
            this.showNotification('❌ Admin kullanıcıları silinemez!', 'error');
            return;
        }

        if (confirm(`${kullanici.ad} ${kullanici.soyad} kullanıcısını silmek istediğinizden emin misiniz?\n\nBu işlem geri alınamaz!`)) {
            try {
                this.authSistemi.kullaniciSil(userId);
                this.loadUsers();
                this.updateAdminStats();
                this.showNotification('✅ Kullanıcı başarıyla silindi!', 'success');
            } catch (error) {
                this.showNotification('❌ ' + error.message, 'error');
            }
        }
    }

    loadAllCalls() {
        try {
            const cagrilar = JSON.parse(localStorage.getItem('acilCagrilar') || '[]')
                .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

            const container = document.getElementById('allCallsContainer');
            if (!container) return;

            let html = '';
            if (cagrilar.length === 0) {
                html = '<div class="no-data">📭 Henüz çağrı bulunmuyor</div>';
            } else {
                cagrilar.forEach(cagri => {
                    const zaman = new Date(cagri.timestamp);
                    const simdi = new Date();
                    const dakikaFarki = Math.floor((simdi - zaman) / (1000 * 60));
                    const saatFarki = Math.floor(dakikaFarki / 60);
                    const gunFarki = Math.floor(saatFarki / 24);

                    let zamanMetni = '';
                    if (gunFarki > 0) {
                        zamanMetni = `${gunFarki} gün önce`;
                    } else if (saatFarki > 0) {
                        zamanMetni = `${saatFarki} saat önce`;
                    } else {
                        zamanMetni = `${dakikaFarki} dakika önce`;
                    }

                    html += `
                        <div class="call-card ${cagri.status === 'completed' ? 'completed' : 'active'}">
                            <div class="call-header">
                                <div class="call-title">
                                    <span class="call-icon">🚨</span>
                                    <strong>${cagri.durum || 'Acil Çağrı'}</strong>
                                </div>
                                <span class="call-status ${cagri.status === 'completed' ? 'completed' : 'active'}">
                                    ${cagri.status === 'completed' ? '✅ Tamamlandı' : '🟢 Aktif'}
                                </span>
                            </div>
                            <div class="call-details">
                                <div class="call-detail">
                                    <span class="detail-icon">📍</span>
                                    <span>${cagri.adres || 'Adres belirtilmemiş'}</span>
                                </div>
                                <div class="call-detail">
                                    <span class="detail-icon">👤</span>
                                    <span>${cagri.userId || 'Anonim'}</span>
                                </div>
                                <div class="call-detail">
                                    <span class="detail-icon">🕒</span>
                                    <span>${zamanMetni}</span>
                                </div>
                            </div>
                            ${cagri.reason ? `
                                <div class="call-reason">
                                    <span class="reason-icon">📝</span>
                                    <span>${cagri.reason}</span>
                                </div>
                            ` : ''}
                            <div class="call-actions">
                                <button class="btn-small btn-primary" onclick="adminPanel.viewCallDetails('${cagri.id}')">
                                    <i class="fas fa-eye"></i> Detaylar
                                </button>
                                ${cagri.status !== 'completed' ? `
                                    <button class="btn-small btn-success" onclick="adminPanel.completeCall('${cagri.id}')">
                                        <i class="fas fa-check"></i> Tamamlandı
                                    </button>
                                ` : ''}
                            </div>
                        </div>
                    `;
                });
            }

            container.innerHTML = html;
            console.log(`✅ ${cagrilar.length} çağrı yüklendi`);

        } catch (error) {
            console.error('❌ Çağrılar yüklenirken hata:', error);
        }
    }

    viewCallDetails(callId) {
        this.showNotification(`🔍 Çağrı detayları gösteriliyor: ${callId}`, 'info');
        // Çağrı detay modalı buraya eklenebilir
    }

    completeCall(callId) {
        if (confirm('Bu çağrıyı tamamlandı olarak işaretlemek istediğinizden emin misiniz?')) {
            try {
                const cagrilar = JSON.parse(localStorage.getItem('acilCagrilar') || '[]');
                const cagri = cagrilar.find(c => c.id === callId);

                if (cagri) {
                    cagri.status = 'completed';
                    cagri.tamamlanmaTarihi = new Date().toISOString();
                    localStorage.setItem('acilCagrilar', JSON.stringify(cagrilar));

                    this.loadAllCalls();
                    this.updateAdminStats();
                    this.showNotification('✅ Çağrı tamamlandı olarak işaretlendi!', 'success');
                }
            } catch (error) {
                this.showNotification('❌ Çağrı güncellenirken hata!', 'error');
            }
        }
    }

    loadSystemInfo() {
        try {
            const info = {
                '🌐 Tarayıcı': navigator.userAgent.split(' ')[0],
                '💾 LocalStorage Boyutu': this.calculateStorageSize(),
                '🕒 Son Güncelleme': new Date().toLocaleString('tr-TR'),
                '👥 Toplam Kullanıcı': this.authSistemi.kullanicilar.length,
                '📞 Toplam Çağrı': JSON.parse(localStorage.getItem('acilCagrilar') || '[]').length,
                '👮 Bekleyen Personel': JSON.parse(localStorage.getItem('personelKayitlari') || '[]').filter(p => p.onayDurumu === 'bekliyor').length,
                '🔐 Aktif Oturum': localStorage.getItem('oturum') ? 'Var' : 'Yok',
                '🛡️ Güvenlik': 'SHA256 Hash Aktif',
                '📊 APP Versiyon': 'v2.1.0',
                '⚡ Performans': 'Yüksek'
            };

            const container = document.getElementById('systemInfo');
            if (!container) return;

            let html = '';
            for (const [key, value] of Object.entries(info)) {
                html += `
                    <div class="info-item">
                        <span class="info-label">${key}</span>
                        <span class="info-value">${value}</span>
                    </div>
                `;
            }

            container.innerHTML = html;
        } catch (error) {
            console.error('❌ Sistem bilgisi yüklenirken hata:', error);
        }
    }

    loadPersonelOnaylari() {
        try {
            const bekleyenPersoneller = this.authSistemi.bekleyenPersonelleriGetir();
            const container = document.getElementById('personelOnayContainer');
            if (!container) return;

            let html = '';
            if (bekleyenPersoneller.length === 0) {
                html = '<div class="no-data">✅ Bekleyen personel kaydı bulunmuyor</div>';
            } else {
                bekleyenPersoneller.forEach(personel => {
                    const kayitTarihi = new Date(personel.kayitTarihi);
                    html += `
                        <div class="personel-card">
                            <div class="personel-header">
                                <div class="personel-info">
                                    <h4>${personel.isim}</h4>
                                    <p>${personel.email} • ${personel.birim}</p>
                                </div>
                                <span class="personel-status waiting">⏳ Bekliyor</span>
                            </div>
                            <div class="personel-details">
                                <div class="detail-row">
                                    <span>Sicil No:</span>
                                    <strong>${personel.sicil}</strong>
                                </div>
                                <div class="detail-row">
                                    <span>Telefon:</span>
                                    <strong>${personel.telefon}</strong>
                                </div>
                                <div class="detail-row">
                                    <span>Kayıt Tarihi:</span>
                                    <strong>${kayitTarihi.toLocaleDateString('tr-TR')}</strong>
                                </div>
                            </div>
                            <div class="personel-actions">
                                <button class="btn-small btn-success" onclick="adminPanel.onaylaPersonel('${personel.id}')">
                                    <i class="fas fa-check"></i> Onayla
                                </button>
                                <button class="btn-small btn-danger" onclick="adminPanel.reddetPersonel('${personel.id}')">
                                    <i class="fas fa-times"></i> Reddet
                                </button>
                            </div>
                        </div>
                    `;
                });
            }

            container.innerHTML = html;
        } catch (error) {
            console.error('❌ Personel onayları yüklenirken hata:', error);
        }
    }

    onaylaPersonel(personelId) {
        try {
            this.authSistemi.personelOnayla(personelId);
            this.loadPersonelOnaylari();
            this.updateAdminStats();
            this.showNotification('✅ Personel başarıyla onaylandı!', 'success');
        } catch (error) {
            this.showNotification('❌ ' + error.message, 'error');
        }
    }

    reddetPersonel(personelId) {
        if (confirm('Bu personel kaydını reddetmek istediğinizden emin misiniz?')) {
            try {
                this.authSistemi.personelReddet(personelId);
                this.loadPersonelOnaylari();
                this.updateAdminStats();
                this.showNotification('✅ Personel reddedildi!', 'warning');
            } catch (error) {
                this.showNotification('❌ ' + error.message, 'error');
            }
        }
    }

    calculateStorageSize() {
        let total = 0;
        for (let key in localStorage) {
            if (localStorage.hasOwnProperty(key)) {
                total += localStorage[key].length;
            }
        }
        return (total / 1024).toFixed(2) + ' KB';
    }

    getRolDisplayName(rol) {
        const roller = {
            'admin': '👑 Admin',
            'polis': '🚓 Polis',
            'ambulans': '🚑 Ambulans',
            'itfaiye': '🚒 İtfaiye',
            'vatandas': '👤 Vatandaş'
        };
        return roller[rol] || rol;
    }

    getRoleIcon(rol) {
        const icons = {
            'admin': '👑',
            'polis': '🚓',
            'ambulans': '🚑',
            'itfaiye': '🚒',
            'vatandas': '👤'
        };
        return icons[rol] || '👤';
    }

    showNotification(message, type = 'info') {
        // Mevcut bildirimleri temizle
        const existingNotifications = document.querySelectorAll('.admin-notification');
        existingNotifications.forEach(notif => {
            if (notif.parentElement) {
                notif.parentElement.removeChild(notif);
            }
        });

        const notification = document.createElement('div');
        notification.className = `admin-notification ${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <div class="notification-icon">
                    ${type === 'success' ? '✅' : type === 'error' ? '❌' : type === 'warning' ? '⚠️' : 'ℹ️'}
                </div>
                <div class="notification-message">${message}</div>
                <button class="notification-close" onclick="this.parentElement.parentElement.remove()">
                    &times;
                </button>
            </div>
        `;

        document.body.appendChild(notification);

        // Otomatik kapanma
        setTimeout(() => {
            if (notification.parentElement) {
                notification.remove();
            }
        }, 5000);
    }

    // SİSTEM FONKSİYONLARI
    exportData() {
        const data = {
            kullanicilar: this.authSistemi.kullanicilar,
            cagrilar: JSON.parse(localStorage.getItem('acilCagrilar') || '[]'),
            personel: JSON.parse(localStorage.getItem('personelKayitlari') || '[]'),
            ayarlar: JSON.parse(localStorage.getItem('sistemAyarlari') || '{}'),
            exportTarihi: new Date().toISOString(),
            versiyon: '2.1.0'
        };

        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `alertgo-backup-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        this.showNotification('✅ Veriler başarıyla yedeklendi!', 'success');
    }

    clearAllData() {
        if (confirm('🚨 TÜM VERİLERİ SİLMEK ÜZERESİNİZ!\n\nBu işlem geri alınamaz! Tüm kullanıcılar, çağrılar ve ayarlar silinecek.\n\nDevam etmek istiyor musunuz?')) {
            localStorage.clear();
            this.showNotification('✅ Tüm veriler temizlendi! Sayfa yeniden yükleniyor...', 'warning');
            setTimeout(() => {
                window.location.reload();
            }, 2000);
        }
    }

    refreshData() {
        this.loadDashboard();
        this.loadUsers();
        this.loadAllCalls();
        this.loadSystemInfo();
        this.showNotification('🔄 Veriler yenilendi!', 'info');
    }
}

// Global instance
let adminPanel;

// Sayfa yüklendiğinde başlat
document.addEventListener('DOMContentLoaded', function () {
    console.log('🚀 AdminPanel başlatılıyor...');
    adminPanel = new AdminPanel();

    // Global fonksiyonlar
    window.adminPanel = adminPanel;
});

// Sayfadan çıkış yapma
window.addEventListener('beforeunload', function () {
    console.log('👋 AdminPanel kapatılıyor...');
});