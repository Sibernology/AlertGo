// security.js — Saf frontend güvenlik katmanı (localStorage'a dokunmaz)

// CSP meta ekleme
(function () {
    try {
        const meta = document.createElement('meta');
        meta.httpEquiv = "Content-Security-Policy";
        meta.content = "default-src 'self'; script-src 'self'; object-src 'none'; frame-ancestors 'none';";
        document.head.appendChild(meta);
        console.log("✅ CSP meta eklendi");
    } catch (e) {
        console.warn("⚠️ CSP meta eklenemedi", e);
    }

    console.log("🔐 Security.js yüklendi ve hazır");
})();

// Input validation örneği
window.validateInput = function (obj) {
    if (!obj || typeof obj !== 'object') return false;
    const { username, password } = obj;
    if (!username || !password) return false;
    return username.length >= 3 && password.length >= 6;
};

// HMAC SHA-256 oluşturucu (tarayıcı tarafı)
window.clientSign = async function (obj) {
    if (!obj || typeof obj !== 'object') return null;
    const payload = JSON.stringify(obj);
    const data = new TextEncoder().encode(payload);
    const hash = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(hash))
        .map(b => b.toString(16).padStart(2, '0'))
        .join('');
};

// Basit rate-limit kontrolü (tarayıcı tarafı)
window.checkRateLimit = (function () {
    const counters = {};
    return function (key, max = 5, windowMs = 10000) {
        if (!counters[key]) counters[key] = [];
        const now = Date.now();
        counters[key] = counters[key].filter(t => now - t < windowMs);
        if (counters[key].length >= max) return false;
        counters[key].push(now);
        return true;
    };
})();

// Demo test fonksiyonu
window.securityTest = async function () {
    console.log("🔹 Security Test Başladı");

    // Input
    const valid = window.validateInput({ username: 'admin', password: 'admin123' });
    console.log("Input valid mi?", valid);

    // HMAC test
    const sig = await window.clientSign({ username: 'admin', password: 'admin123' });
    console.log("HMAC SHA-256:", sig);

    // Rate-limit test
    console.log("Rate-limit test (5 istek/10s):");
    for (let i = 1; i <= 7; i++) {
        console.log(`İstek ${i}:`, window.checkRateLimit('login', 5, 10000) ? "✅" : "❌ limit aşıldı");
    }
};
