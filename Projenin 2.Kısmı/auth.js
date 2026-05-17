// auth.js - SHA-256 Şifreleme Entegre Edilmiş Versiyon

class AuthSistemi {
    constructor() {
        this.kullanicilar = JSON.parse(localStorage.getItem('kullanicilar') || '[]');
        this.oturum = JSON.parse(localStorage.getItem('oturum') || 'null');
        this.personelKayitlari = JSON.parse(localStorage.getItem('personelKayitlari') || '[]');
        this.initializeDefaultUsers();
    }

    // SHA-256 ile şifre hashle
    async hashSifre(sifre) {
        const data = new TextEncoder().encode(sifre);
        const hash = await crypto.subtle.digest('SHA-256', data);
        return Array.from(new Uint8Array(hash))
            .map(b => b.toString(16).padStart(2, '0'))
            .join('');
    }

    // Varsayılan kullanıcıları oluştur (şifreler hashli)
    async initializeDefaultUsers() {
        if (this.kullanicilar.length === 0) {
            const defaultUsers = [
                { id: '1', ad: 'Polis', soyad: 'Memuru', email: 'polis@acil.com', sifre: 'polis123', rol: 'polis', birim: 'polis', aktif: true },
                { id: '2', ad: 'Ambulans', soyad: 'Görevlisi', email: 'ambulans@acil.com', sifre: 'ambulans123', rol: 'ambulans', birim: 'saglik', aktif: true },
                { id: '3', ad: 'İtfaiye', soyad: 'Ekip', email: 'itfaiye@acil.com', sifre: 'itfaiye123', rol: 'itfaiye', birim: 'itfaiye', aktif: true },
                { id: 'admin', ad: 'Admin', soyad: 'User', email: 'admin@acil.com', sifre: 'admin123', rol: 'admin', aktif: true }
            ];

            // Her şifreyi hashle, sonra kaydet
            const hashliKullanicilar = await Promise.all(
                defaultUsers.map(async (u) => ({
                    ...u,
                    sifre: await this.hashSifre(u.sifre),
                    kayitTarihi: new Date().toISOString()
                }))
            );

            this.kullanicilar = hashliKullanicilar;
            localStorage.setItem('kullanicilar', JSON.stringify(this.kullanicilar));
            console.log('✅ Varsayılan kullanıcılar SHA-256 ile oluşturuldu');
        }
    }

    // KAYIT OL
    async kayitOl(ad, soyad, email, sifre, rol, personelBilgileri = null) {
        const emailKucuk = email.toLowerCase();

        if (this.kullanicilar.find(u => u.email.toLowerCase() === emailKucuk)) {
            throw new Error('Bu email zaten kayıtlı!');
        }

        if (this.personelKayitlari.find(p => p.email.toLowerCase() === emailKucuk)) {
            throw new Error('Bu email ile personel kaydı zaten mevcut!');
        }

        // Şifreyi hashle
        const hashliSifre = await this.hashSifre(sifre);

        if (rol === 'personel' && personelBilgileri) {
            const yeniPersonel = {
                id: Date.now().toString(),
                isim: `${ad} ${soyad}`,
                email: emailKucuk,
                sifre: hashliSifre, // Hashli şifre kaydediliyor
                birim: personelBilgileri.birim,
                sicil: personelBilgileri.sicil,
                telefon: personelBilgileri.telefon,
                onayDurumu: 'bekliyor',
                kayitTarihi: new Date().toLocaleString('tr-TR'),
                aktif: false
            };

            this.personelKayitlari.push(yeniPersonel);
            localStorage.setItem('personelKayitlari', JSON.stringify(this.personelKayitlari));

            return {
                success: true,
                message: 'Personel kaydınız alındı. Admin onayı bekleniyor.',
                type: 'personel_beklemede'
            };
        } else {
            const yeniKullanici = {
                id: Date.now().toString(),
                ad: ad.trim(),
                soyad: soyad.trim(),
                email: emailKucuk,
                sifre: hashliSifre, // Hashli şifre kaydediliyor
                rol: 'vatandas',
                kayitTarihi: new Date().toISOString(),
                aktif: true
            };

            this.kullanicilar.push(yeniKullanici);
            localStorage.setItem('kullanicilar', JSON.stringify(this.kullanicilar));

            return this.girisYap(email, sifre, true);
        }
    }

    // GİRİŞ YAP
    async girisYap(email, sifre, kayitSonrasi = false) {
        const emailKucuk = email.toLowerCase();

        // Girilen şifreyi hashle, sonra karşılaştır
        const hashliSifre = await this.hashSifre(sifre);

        // Normal kullanıcılarda ara
        let kullanici = this.kullanicilar.find(u =>
            u.email.toLowerCase() === emailKucuk &&
            u.sifre === hashliSifre && // Hash karşılaştırması
            u.aktif !== false
        );

        if (kullanici) {
            this.oturumAc(kullanici);
            this.yonlendir(kayitSonrasi);
            return this.oturum;
        }

        // Onaylanmış personellerde ara
        const onayliPersonel = this.personelKayitlari.find(p =>
            p.email.toLowerCase() === emailKucuk &&
            p.sifre === hashliSifre && // Hash karşılaştırması
            p.onayDurumu === 'onaylandi'
        );

        if (onayliPersonel) {
            const personelKullanici = {
                id: onayliPersonel.id,
                ad: onayliPersonel.isim.split(' ')[0],
                soyad: onayliPersonel.isim.split(' ').slice(1).join(' '),
                email: onayliPersonel.email,
                sifre: onayliPersonel.sifre,
                rol: onayliPersonel.birim,
                birim: onayliPersonel.birim,
                sicil: onayliPersonel.sicil,
                kayitTarihi: onayliPersonel.kayitTarihi,
                aktif: true
            };

            this.oturumAc(personelKullanici);
            this.yonlendir(kayitSonrasi);
            return this.oturum;
        }

        throw new Error('Email veya şifre hatalı! Veya hesabınız onay bekliyor.');
    }

    // OTURUM AÇ
    oturumAc(kullanici) {
        this.oturum = {
            kullaniciId: kullanici.id,
            ad: kullanici.ad,
            soyad: kullanici.soyad,
            email: kullanici.email,
            rol: kullanici.rol,
            birim: kullanici.birim,
            sicil: kullanici.sicil,
            girisZamani: new Date().toISOString()
        };

        localStorage.setItem('oturum', JSON.stringify(this.oturum));
        localStorage.setItem('currentUser', JSON.stringify(kullanici));
    }

    // YÖNLENDİR
    yonlendir(kayitSonrasi = false) {
        const rol = this.oturum.rol;
        let hedefSayfa = '';

        if (rol === 'vatandas') {
            hedefSayfa = 'main.html';
        } else if (rol === 'admin') {
            hedefSayfa = 'admin-dashboard.html';
        } else {
            hedefSayfa = 'index.html';
        }

        setTimeout(() => {
            window.location.href = hedefSayfa;
        }, kayitSonrasi ? 1500 : 500);
    }

    // ÇIKIŞ YAP
    cikisYap() {
        this.oturum = null;
        localStorage.removeItem('oturum');
        localStorage.removeItem('currentUser');
        window.location.href = 'login.html';
    }

    // OTURUM KONTROL
    oturumKontrol() {
        return this.oturum;
    }

    // ADMIN Mİ?
    adminMi() {
        return this.oturum && this.oturum.rol === 'admin';
    }

    // TÜM KULLANICILARI GETİR (Admin için)
    tumKullanicilariGetir() {
        if (!this.adminMi()) {
            throw new Error('Bu işlem için yetkiniz yok!');
        }

        const onayliPersoneller = this.personelKayitlari
            .filter(p => p.onayDurumu === 'onaylandi')
            .map(p => ({
                id: p.id,
                ad: p.isim.split(' ')[0],
                soyad: p.isim.split(' ').slice(1).join(' '),
                email: p.email,
                sifre: p.sifre,
                rol: p.birim,
                birim: p.birim,
                sicil: p.sicil,
                kayitTarihi: p.kayitTarihi,
                aktif: true,
                tip: 'personel'
            }));

        return [...this.kullanicilar, ...onayliPersoneller];
    }

    // KULLANICI SİL (Admin için)
    kullaniciSil(kullaniciId) {
        if (!this.adminMi()) throw new Error('Bu işlem için yetkiniz yok!');
        if (kullaniciId === this.oturum.kullaniciId) throw new Error('Kendi hesabınızı silemezsiniz!');

        let silindi = false;

        const kullaniciIndex = this.kullanicilar.findIndex(u => u.id === kullaniciId);
        if (kullaniciIndex !== -1) {
            this.kullanicilar.splice(kullaniciIndex, 1);
            localStorage.setItem('kullanicilar', JSON.stringify(this.kullanicilar));
            silindi = true;
        }

        const personelIndex = this.personelKayitlari.findIndex(p => p.id === kullaniciId);
        if (personelIndex !== -1) {
            this.personelKayitlari.splice(personelIndex, 1);
            localStorage.setItem('personelKayitlari', JSON.stringify(this.personelKayitlari));
            silindi = true;
        }

        if (!silindi) throw new Error('Kullanıcı bulunamadı!');
        return true;
    }

    // ŞİFRE SIFIRLA (Admin için)
    async sifreSifirla(kullaniciId, yeniSifre) {
        if (!this.adminMi()) throw new Error('Bu işlem için yetkiniz yok!');

        // Yeni şifreyi de hashle
        const hashliYeniSifre = await this.hashSifre(yeniSifre);

        const kullanici = this.kullanicilar.find(u => u.id === kullaniciId);
        if (kullanici) {
            kullanici.sifre = hashliYeniSifre;
            localStorage.setItem('kullanicilar', JSON.stringify(this.kullanicilar));
            return true;
        }

        const personel = this.personelKayitlari.find(p => p.id === kullaniciId);
        if (personel) {
            personel.sifre = hashliYeniSifre;
            localStorage.setItem('personelKayitlari', JSON.stringify(this.personelKayitlari));
            return true;
        }

        throw new Error('Kullanıcı bulunamadı!');
    }

    // PERSONEL ONAYLA (Admin için)
    personelOnayla(personelId) {
        if (!this.adminMi()) throw new Error('Bu işlem için yetkiniz yok!');

        const personel = this.personelKayitlari.find(p => p.id === personelId);
        if (!personel) throw new Error('Personel bulunamadı!');

        personel.onayDurumu = 'onaylandi';
        personel.aktif = true;

        const onayliKullanici = {
            id: personel.id,
            ad: personel.isim.split(' ')[0],
            soyad: personel.isim.split(' ').slice(1).join(' '),
            email: personel.email,
            sifre: personel.sifre, // Zaten hashli geliyor
            rol: personel.birim,
            birim: personel.birim,
            sicil: personel.sicil,
            kayitTarihi: personel.kayitTarihi,
            aktif: true
        };

        const mevcutKullanici = this.kullanicilar.find(u => u.id === personelId);
        if (!mevcutKullanici) {
            this.kullanicilar.push(onayliKullanici);
        }

        localStorage.setItem('personelKayitlari', JSON.stringify(this.personelKayitlari));
        localStorage.setItem('kullanicilar', JSON.stringify(this.kullanicilar));

        console.log('✅ Personel onaylandı:', personel);
        return true;
    }

    // PERSONEL REDDET (Admin için)
    personelReddet(personelId) {
        if (!this.adminMi()) throw new Error('Bu işlem için yetkiniz yok!');

        const personel = this.personelKayitlari.find(p => p.id === personelId);
        if (personel) {
            personel.onayDurumu = 'reddedildi';
            localStorage.setItem('personelKayitlari', JSON.stringify(this.personelKayitlari));
            return true;
        }

        throw new Error('Personel bulunamadı!');
    }

    // BEKLEYEN PERSONEL LİSTESİ (Admin için)
    bekleyenPersonelleriGetir() {
        if (!this.adminMi()) throw new Error('Bu işlem için yetkiniz yok!');
        return this.personelKayitlari.filter(p => p.onayDurumu === 'bekliyor');
    }

    // SİSTEMİ TEMİZLE (Debug)
    async temizle() {
        localStorage.removeItem('kullanicilar');
        localStorage.removeItem('personelKayitlari');
        localStorage.removeItem('oturum');
        localStorage.removeItem('currentUser');
        this.kullanicilar = [];
        this.personelKayitlari = [];
        this.oturum = null;
        await this.initializeDefaultUsers();
        console.log('✅ Sistem temizlendi ve default kullanıcılar SHA-256 ile oluşturuldu');
    }
}

// Global instance
const authSistemi = new AuthSistemi();
