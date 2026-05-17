//! ek-sistemler.js - Tüm ek özellikler

class EkSistemler {
    constructor() {
        this.personelListesi = JSON.parse(localStorage.getItem('personelListesi') || '[]');
        this.sistemAyarlari = JSON.parse(localStorage.getItem('sistemAyarlari') || '{}');
        this.init();
    }

    init() {
        this.varsayilanPersonelEkle();
        this.varsayilanAyarlariYukle();
    }

    // Varsayılan personel listesi
    // Varsayılan personel listesini daha detaylı yap
    varsayilanPersonelEkle() {
        if (this.personelListesi.length === 0) {
            this.personelListesi = [
                {
                    id: 1,
                    ad: 'Ahmet',
                    soyad: 'Yılmaz',
                    email: 'ahmet@alertgo.com',
                    telefon: '+90 555 123 4567',
                    rol: 'polis',
                    departman: 'Acil Çağrı Merkezi',
                    durum: 'online',
                    gorev: 'Saha Ekibi Lideri',
                    baslamaTarihi: '2023-01-15',
                    aktif: true,
                    notlar: 'Deneyimli personel, gece vardiyası',
                    sonAktivite: new Date().toISOString(),
                    izinler: {
                        cagriGorebilir: true,
                        cagriDuzenleyebilir: true,
                        personelYonetebilir: true,
                        raporGorebilir: true
                    }
                },
                {
                    id: 2,
                    ad: 'Mehmet',
                    soyad: 'Kaya',
                    email: 'mehmet@alertgo.com',
                    telefon: '+90 555 234 5678',
                    rol: 'ambulans',
                    departman: 'Acil Sağlık Hizmetleri',
                    durum: 'busy',
                    gorev: 'Paramedik',
                    baslamaTarihi: '2023-03-20',
                    aktif: true,
                    notlar: 'ACLS sertifikalı',
                    sonAktivite: new Date().toISOString(),
                    izinler: {
                        cagriGorebilir: true,
                        cagriDuzenleyebilir: true,
                        personelYonetebilir: false,
                        raporGorebilir: true
                    }
                }
            ];
            this.personelListesiKaydet();
        }
    }

    // Varsayılan ayarlar
    varsayilanAyarlariYukle() {
        if (Object.keys(this.sistemAyarlari).length === 0) {
            this.sistemAyarlari = {
                sistemAdi: 'AlertGo Acil Çağrı Sistemi',
                otomatikYenileme: 10000,
                bildirimSesi: 'default',
                tema: 'light'
            };
            this.ayarlariKaydet();
        }
    }

    // Ekip durumunu yükle
    yukleEkipDurumu() {
        const container = document.getElementById('teamsContainer');
        if (!container) return;

        if (this.personelListesi.length === 0) {
            container.innerHTML = this.bosDurumHTML('👥', 'Personel Bulunamadı', 'Henüz personel kaydı bulunmuyor');
            return;
        }

        container.innerHTML = this.personelListesi.map(personel => `
            <div class="team-card">
                <div class="team-header">
                    <div class="team-avatar" style="background: ${this.getRolRengi(personel.rol)};">
                        ${personel.ad.charAt(0)}${personel.soyad.charAt(0)}
                    </div>
                    <div>
                        <h3 style="margin: 0; color: #333;">${personel.ad} ${personel.soyad}</h3>
                        <p style="margin: 0; color: #666; font-size: 14px;">${this.getRolText(personel.rol)}</p>
                    </div>
                </div>
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px;">
                    <span class="team-status status-${personel.durum}">
                        ${this.getDurumText(personel.durum)}
                    </span>
                    <span style="color: #666; font-size: 12px;">
                        ${this.getZamanFarki(personel.sonAktivite)}
                    </span>
                </div>
                <div style="color: #666; font-size: 14px;">
                    <i class="fas fa-envelope"></i> ${personel.email}
                </div>
                <div class="call-actions" style="margin-top: 15px;">
                    <button class="action-btn btn-primary" onclick="personelDuzenle(${personel.id})">
                        <i class="fas fa-edit"></i> Düzenle
                    </button>
                    <button class="action-btn btn-complete" onclick="personelSil(${personel.id})">
                        <i class="fas fa-trash"></i> Sil
                    </button>
                </div>
            </div>
        `).join('');
    }

    // Yeni personel ekle
    yeniPersonelEkle() {
        const ad = document.getElementById('newPersonnelName').value.trim();
        const email = document.getElementById('newPersonnelEmail').value.trim();
        const rol = document.getElementById('newPersonnelRole').value;

        if (!ad || !email) {
            this.bildirimGoster('Lütfen tüm alanları doldurun!', 'warning');
            return;
        }

        const yeniPersonel = {
            id: Date.now(),
            ad: ad.split(' ')[0],
            soyad: ad.split(' ').slice(1).join(' ') || 'Personel',
            email: email,
            rol: rol,
            durum: 'online',
            sonAktivite: new Date().toISOString()
        };

        this.personelListesi.push(yeniPersonel);
        this.personelListesiKaydet();
        this.yukleEkipDurumu();

        // Formu temizle
        document.getElementById('newPersonnelName').value = '';
        document.getElementById('newPersonnelEmail').value = '';

        this.bildirimGoster('✅ Yeni personel başarıyla eklendi!', 'success');
    }

    // Raporları yükle
    yukleRaporlar() {
        const cagrilar = JSON.parse(localStorage.getItem('acilCagrilar') || '[]');

        // İstatistikleri güncelle
        document.getElementById('reportTotalCalls').textContent = cagrilar.length;

        // Ortalama yanıt süresi (simüle)
        const avgResponse = cagrilar.length > 0 ? Math.floor(Math.random() * 10) + 5 : 0;
        document.getElementById('reportAvgResponse').textContent = `${avgResponse} dk`;

        // Başarı oranı (simüle)
        const successRate = cagrilar.length > 0 ? Math.floor(Math.random() * 30) + 70 : 0;
        document.getElementById('reportSuccessRate').textContent = `${successRate}%`;

        // Aktif personel
        const activePersonnel = this.personelListesi.filter(p => p.durum === 'online' || p.durum === 'busy').length;
        document.getElementById('reportActivePersonnel').textContent = activePersonnel;
    }

    // Personel listesini yükle
    yuklePersonelListesi() {
        const container = document.getElementById('personnelContainer');
        if (!container) return;

        container.innerHTML = `
            <div style="background: white; padding: 25px; border-radius: 15px; box-shadow: 0 5px 15px rgba(0,0,0,0.1);">
                <h3 style="color: var(--primary); margin-bottom: 20px;">Personel Listesi</h3>
                <div style="overflow-x: auto;">
                    <table style="width: 100%; border-collapse: collapse;">
                        <thead>
                            <tr style="background: #f8f9fa;">
                                <th style="padding: 12px; text-align: left; border-bottom: 2px solid #e0e0e0;">Personel</th>
                                <th style="padding: 12px; text-align: left; border-bottom: 2px solid #e0e0e0;">Rol</th>
                                <th style="padding: 12px; text-align: left; border-bottom: 2px solid #e0e0e0;">Durum</th>
                                <th style="padding: 12px; text-align: left; border-bottom: 2px solid #e0e0e0;">E-posta</th>
                                <th style="padding: 12px; text-align: left; border-bottom: 2px solid #e0e0e0;">İşlemler</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${this.personelListesi.map(personel => `
                                <tr>
                                    <td style="padding: 12px; border-bottom: 1px solid #e0e0e0;">
                                        <strong>${personel.ad} ${personel.soyad}</strong>
                                    </td>
                                    <td style="padding: 12px; border-bottom: 1px solid #e0e0e0;">
                                        <span class="call-badge" style="background: ${this.getRolRengi(personel.rol)};">
                                            ${this.getRolText(personel.rol)}
                                        </span>
                                    </td>
                                    <td style="padding: 12px; border-bottom: 1px solid #e0e0e0;">
                                        <span class="team-status status-${personel.durum}">
                                            ${this.getDurumText(personel.durum)}
                                        </span>
                                    </td>
                                    <td style="padding: 12px; border-bottom: 1px solid #e0e0e0;">
                                        ${personel.email}
                                    </td>
                                    <td style="padding: 12px; border-bottom: 1px solid #e0e0e0;">
                                        <button class="action-btn btn-primary" onclick="personelDuzenle(${personel.id})" style="padding: 6px 12px; font-size: 12px;">
                                            <i class="fas fa-edit"></i>
                                        </button>
                                        <button class="action-btn btn-complete" onclick="personelSil(${personel.id})" style="padding: 6px 12px; font-size: 12px;">
                                            <i class="fas fa-trash"></i>
                                        </button>
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    }

    // Harita yükle
    haritayiYukle() {
        const cagrilar = JSON.parse(localStorage.getItem('acilCagrilar') || '[]');
        const aktifCagrilar = cagrilar.filter(c => !c.status || c.status !== 'completed');

        const mapContainer = document.getElementById('liveMap');
        if (!mapContainer) return;

        if (aktifCagrilar.length === 0) {
            mapContainer.innerHTML = this.bosDurumHTML('🗺️', 'Aktif Çağrı Yok', 'Haritada görüntülenecek aktif çağrı bulunmuyor');
            return;
        }

        // Basit harita simülasyonu
        mapContainer.innerHTML = `
            <div style="padding: 20px; background: white; border-radius: 10px; height: 100%;">
                <h3 style="color: var(--primary); margin-bottom: 15px;">📍 Canlı Çağrı Haritası</h3>
                <div style="background: #f8f9fa; height: 400px; border-radius: 8px; position: relative; overflow: hidden;">
                    ${aktifCagrilar.map((cagri, index) => `
                        <div style="position: absolute; 
                                   left: ${20 + (index * 15)}%; 
                                   top: ${30 + (index * 10)}%; 
                                   background: #e74c3c; 
                                   color: white; 
                                   padding: 8px 12px; 
                                   border-radius: 20px; 
                                   font-size: 12px; 
                                   font-weight: bold;
                                   cursor: pointer;"
                             onclick="haritadaCagriGoster('${cagri.id}')">
                            ${cagri.durum}
                        </div>
                    `).join('')}
                    
                    <!-- Harita grid çizgileri -->
                    <div style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; 
                                background: linear-gradient(90deg, transparent 49%, rgba(0,0,0,0.1) 50%),
                                            linear-gradient(0deg, transparent 49%, rgba(0,0,0,0.1) 50%);
                                background-size: 50px 50px;">
                    </div>
                </div>
                <div style="margin-top: 15px; color: #666; font-size: 14px;">
                    <i class="fas fa-info-circle"></i> ${aktifCagrilar.length} aktif çağrı haritada gösteriliyor
                </div>
            </div>
        `;
    }

    // Yardımcı fonksiyonlar
    getRolRengi(rol) {
        const renkler = {
            'polis': '#3498db',
            'ambulans': '#27ae60',
            'itfaiye': '#e74c3c',
            'operator': '#9b59b6'
        };
        return renkler[rol] || '#95a5a6';
    }

    getRolText(rol) {
        const roller = {
            'polis': 'Polis',
            'ambulans': 'Ambulans',
            'itfaiye': 'İtfaiye',
            'operator': 'Operatör'
        };
        return roller[rol] || rol;
    }

    getDurumText(durum) {
        const durumlar = {
            'online': 'Çevrimiçi',
            'offline': 'Çevrimdışı',
            'busy': 'Meşgul'
        };
        return durumlar[durum] || durum;
    }

    getZamanFarki(timestamp) {
        const simdi = new Date();
        const zaman = new Date(timestamp);
        const fark = simdi - zaman;
        const dakika = Math.floor(fark / 60000);

        if (dakika < 1) return 'Şimdi';
        if (dakika < 60) return `${dakika} dk önce`;
        if (dakika < 1440) return `${Math.floor(dakika / 60)} sa önce`;
        return `${Math.floor(dakika / 1440)} gün önce`;
    }

    bosDurumHTML(icon, baslik, mesaj) {
        return `
            <div class="empty-state">
                <div style="font-size: 80px; margin-bottom: 20px; opacity: 0.5;">${icon}</div>
                <h3>${baslik}</h3>
                <p>${mesaj}</p>
            </div>
        `;
    }

    bildirimGoster(mesaj, tip = 'info') {
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${tip === 'success' ? '#27ae60' : tip === 'warning' ? '#f39c12' : '#3498db'};
            color: white;
            padding: 15px 20px;
            border-radius: 8px;
            z-index: 10001;
            font-weight: 600;
            box-shadow: 0 5px 15px rgba(0,0,0,0.2);
        `;
        notification.innerHTML = mesaj;
        document.body.appendChild(notification);

        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 3000);
    }

    personelListesiKaydet() {
        localStorage.setItem('personelListesi', JSON.stringify(this.personelListesi));
    }

    ayarlariKaydet() {
        localStorage.setItem('sistemAyarlari', JSON.stringify(this.sistemAyarlari));
    }
}

// Global fonksiyonlar
const ekSistemler = new EkSistemler();

function yukleEkipDurumu() {
    ekSistemler.yukleEkipDurumu();
}

function yeniPersonelEkle() {
    ekSistemler.yeniPersonelEkle();
}

function yukleRaporlar() {
    ekSistemler.yukleRaporlar();
}

function yuklePersonelListesi() {
    ekSistemler.yuklePersonelListesi();
}

function haritayiYukle() {
    ekSistemler.haritayiYukle();
}

function haritayiYenile() {
    ekSistemler.bildirimGoster('🗺️ Harita yenileniyor...', 'info');
    setTimeout(() => {
        ekSistemler.haritayiYukle();
        ekSistemler.bildirimGoster('✅ Harita güncellendi!', 'success');
    }, 1000);
}

function konumGoster() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition((position) => {
            const lat = position.coords.latitude;
            const lon = position.coords.longitude;
            ekSistemler.bildirimGoster(`📍 Konumunuz: ${lat.toFixed(6)}, ${lon.toFixed(6)}`, 'info');
        }, () => {
            ekSistemler.bildirimGoster('❌ Konum alınamadı', 'warning');
        });
    } else {
        ekSistemler.bildirimGoster('❌ Tarayıcınız konum desteği vermiyor', 'warning');
    }
}

function haritadaCagriGoster(cagriId) {
    const cagrilar = JSON.parse(localStorage.getItem('acilCagrilar') || '[]');
    const cagri = cagrilar.find(c => c.id === cagriId);
    if (cagri) {
        ekSistemler.bildirimGoster(`📍 ${cagri.durum} - ${cagri.adres}`, 'info');
    }
}

function raporIndir() {
    ekSistemler.bildirimGoster('📊 PDF raporu hazırlanıyor...', 'info');
    // Simüle edilmiş indirme
    setTimeout(() => {
        ekSistemler.bildirimGoster('✅ Rapor başarıyla indirildi!', 'success');
    }, 2000);
}

function ayarlariKaydet() {
    const sistemAdi = document.getElementById('systemName').value;
    const otomatikYenileme = document.getElementById('autoRefresh').value;
    const bildirimSesi = document.getElementById('notificationSound').value;

    ekSistemler.sistemAyarlari = {
        sistemAdi: sistemAdi,
        otomatikYenileme: parseInt(otomatikYenileme),
        bildirimSesi: bildirimSesi
    };

    ekSistemler.ayarlariKaydet();
    ekSistemler.bildirimGoster('✅ Ayarlar başarıyla kaydedildi!', 'success');
}

//! PERSONEL DÜZENLEME FONKSİYONLARI - ek-sistemler.js'ye ekle

// Personel düzenleme modalını aç
function personelDuzenle(personelId) {
    const personel = ekSistemler.personelListesi.find(p => p.id === personelId);
    if (!personel) {
        ekSistemler.bildirimGoster('❌ Personel bulunamadı!', 'error');
        return;
    }

    // Modal içeriğini doldur
    document.getElementById('personelDuzenleForm').innerHTML = `
        <input type="hidden" id="duzenlenenPersonelId" value="${personel.id}">
        
        <div class="form-group">
            <label class="form-label">Ad</label>
            <input type="text" id="duzenleAd" class="form-input" value="${personel.ad}" required>
        </div>

        <div class="form-group">
            <label class="form-label">Soyad</label>
            <input type="text" id="duzenleSoyad" class="form-input" value="${personel.soyad}" required>
        </div>

        <div class="form-group">
            <label class="form-label">E-posta</label>
            <input type="email" id="duzenleEmail" class="form-input" value="${personel.email}" required>
        </div>

        <div class="form-group">
            <label class="form-label">Telefon</label>
            <input type="tel" id="duzenleTelefon" class="form-input" value="${personel.telefon || ''}" placeholder="+90 5XX XXX XX XX">
        </div>

        <div class="form-group">
            <label class="form-label">Rol</label>
            <select id="duzenleRol" class="form-input">
                <option value="polis" ${personel.rol === 'polis' ? 'selected' : ''}>Polis</option>
                <option value="ambulans" ${personel.rol === 'ambulans' ? 'selected' : ''}>Ambulans</option>
                <option value="itfaiye" ${personel.rol === 'itfaiye' ? 'selected' : ''}>İtfaiye</option>
                <option value="operator" ${personel.rol === 'operator' ? 'selected' : ''}>Operatör</option>
                <option value="yonetici" ${personel.rol === 'yonetici' ? 'selected' : ''}>Yönetici</option>
            </select>
        </div>

        <div class="form-group">
            <label class="form-label">Departman</label>
            <input type="text" id="duzenleDepartman" class="form-input" value="${personel.departman || ''}" placeholder="Örn: Acil Çağrı Merkezi">
        </div>

        <div class="form-group">
            <label class="form-label">Durum</label>
            <select id="duzenleDurum" class="form-input">
                <option value="online" ${personel.durum === 'online' ? 'selected' : ''}>🟢 Çevrimiçi</option>
                <option value="busy" ${personel.durum === 'busy' ? 'selected' : ''}>🟡 Meşgul</option>
                <option value="offline" ${personel.durum === 'offline' ? 'selected' : ''}>🔴 Çevrimdışı</option>
                <option value="izinli" ${personel.durum === 'izinli' ? 'selected' : ''}>🟣 İzinli</option>
            </select>
        </div>

        <div class="form-group">
            <label class="form-label">Görev</label>
            <input type="text" id="duzenleGorev" class="form-input" value="${personel.gorev || ''}" placeholder="Örn: Saha Ekibi Lideri">
        </div>

        <div class="form-group">
            <label class="form-label">Başlama Tarihi</label>
            <input type="date" id="duzenleBaslamaTarihi" class="form-input" value="${personel.baslamaTarihi || ''}">
        </div>

        <div class="form-group">
            <label style="display: flex; align-items: center; gap: 10px; cursor: pointer;">
                <input type="checkbox" id="duzenleAktif" ${personel.aktif !== false ? 'checked' : ''} style="width: 18px; height: 18px;">
                <span>Aktif Personel</span>
            </label>
        </div>

        ${personel.izinler ? `
        <div class="form-group">
            <label class="form-label">İzinler</label>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
                <label style="display: flex; align-items: center; gap: 5px; font-size: 14px;">
                    <input type="checkbox" ${personel.izinler.cagriGorebilir ? 'checked' : ''} id="izinCagriGorebilir">
                    Çağrı Görebilir
                </label>
                <label style="display: flex; align-items: center; gap: 5px; font-size: 14px;">
                    <input type="checkbox" ${personel.izinler.cagriDuzenleyebilir ? 'checked' : ''} id="izinCagriDuzenleyebilir">
                    Çağrı Düzenleyebilir
                </label>
                <label style="display: flex; align-items: center; gap: 5px; font-size: 14px;">
                    <input type="checkbox" ${personel.izinler.personelYonetebilir ? 'checked' : ''} id="izinPersonelYonetebilir">
                    Personel Yönetebilir
                </label>
                <label style="display: flex; align-items: center; gap: 5px; font-size: 14px;">
                    <input type="checkbox" ${personel.izinler.raporGorebilir ? 'checked' : ''} id="izinRaporGorebilir">
                    Rapor Görebilir
                </label>
            </div>
        </div>
        ` : ''}

        <div class="form-group">
            <label class="form-label">Notlar</label>
            <textarea id="duzenleNotlar" class="form-input form-textarea" placeholder="Personel hakkında notlar...">${personel.notlar || ''}</textarea>
        </div>
    `;

    // Modal'ı aç
    modalAc('personelDuzenleModal');
}

// Personel bilgilerini kaydet
function personelKaydet() {
    const personelId = parseInt(document.getElementById('duzenlenenPersonelId').value);
    const personelIndex = ekSistemler.personelListesi.findIndex(p => p.id === personelId);

    if (personelIndex === -1) {
        ekSistemler.bildirimGoster('❌ Personel bulunamadı!', 'error');
        return;
    }

    // Form verilerini al
    const guncelVeri = {
        id: personelId,
        ad: document.getElementById('duzenleAd').value.trim(),
        soyad: document.getElementById('duzenleSoyad').value.trim(),
        email: document.getElementById('duzenleEmail').value.trim(),
        telefon: document.getElementById('duzenleTelefon').value.trim(),
        rol: document.getElementById('duzenleRol').value,
        departman: document.getElementById('duzenleDepartman').value.trim(),
        durum: document.getElementById('duzenleDurum').value,
        gorev: document.getElementById('duzenleGorev').value.trim(),
        baslamaTarihi: document.getElementById('duzenleBaslamaTarihi').value,
        aktif: document.getElementById('duzenleAktif').checked,
        notlar: document.getElementById('duzenleNotlar').value.trim(),
        sonAktivite: new Date().toISOString(),
        izinler: {
            cagriGorebilir: document.getElementById('izinCagriGorebilir')?.checked || false,
            cagriDuzenleyebilir: document.getElementById('izinCagriDuzenleyebilir')?.checked || false,
            personelYonetebilir: document.getElementById('izinPersonelYonetebilir')?.checked || false,
            raporGorebilir: document.getElementById('izinRaporGorebilir')?.checked || false
        }
    };

    // Validasyon
    if (!guncelVeri.ad || !guncelVeri.soyad || !guncelVeri.email) {
        ekSistemler.bildirimGoster('❌ Lütfen zorunlu alanları doldurun!', 'warning');
        return;
    }

    // Email kontrolü (başka personelde var mı?)
    const emailKontrol = ekSistemler.personelListesi.find(p => p.email === guncelVeri.email && p.id !== personelId);
    if (emailKontrol) {
        ekSistemler.bildirimGoster('❌ Bu e-posta adresi başka personelde kullanılıyor!', 'warning');
        return;
    }

    // Personeli güncelle
    ekSistemler.personelListesi[personelIndex] = {
        ...ekSistemler.personelListesi[personelIndex],
        ...guncelVeri
    };

    // Kaydet
    ekSistemler.personelListesiKaydet();

    // UI'ı güncelle
    ekSistemler.yukleEkipDurumu();
    ekSistemler.yuklePersonelListesi();

    // Modal'ı kapat ve bildirim göster
    modalKapat('personelDuzenleModal');
    ekSistemler.bildirimGoster('✅ Personel başarıyla güncellendi!', 'success');

    // Log kaydı
    console.log('Personel güncellendi:', guncelVeri);
}

// Modal açma fonksiyonu
function modalAc(modalId) {
    document.getElementById(modalId).style.display = 'flex';
}

// Modal kapatma fonksiyonu
function modalKapat(modalId) {
    document.getElementById(modalId).style.display = 'none';
}

// ESC tuşu ile modal kapatma
document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') {
        const modals = document.querySelectorAll('.modal');
        modals.forEach(modal => {
            modal.style.display = 'none';
        });
    }
});

// Modal dışına tıklayınca kapatma
document.addEventListener('click', function (event) {
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
        if (event.target === modal) {
            modal.style.display = 'none';
        }
    });
});

function personelSil(id) {
    if (confirm('Bu personeli silmek istediğinizden emin misiniz?')) {
        ekSistemler.personelListesi = ekSistemler.personelListesi.filter(p => p.id !== id);
        ekSistemler.personelListesiKaydet();
        ekSistemler.yukleEkipDurumu();
        ekSistemler.yuklePersonelListesi();
        ekSistemler.bildirimGoster('✅ Personel başarıyla silindi!', 'success');
    }
}

// Sayfa yüklendiğinde
document.addEventListener('DOMContentLoaded', function () {
    // Ayarları yükle
    const ayarlar = JSON.parse(localStorage.getItem('sistemAyarlari') || '{}');
    if (ayarlar.sistemAdi) {
        document.getElementById('systemName').value = ayarlar.sistemAdi;
    }
    if (ayarlar.otomatikYenileme) {
        document.getElementById('autoRefresh').value = ayarlar.otomatikYenileme;
    }
    if (ayarlar.bildirimSesi) {
        document.getElementById('notificationSound').value = ayarlar.bildirimSesi;
    }
});