# XTECH Yig'ma kalkulyatori

Summa yoki tayyor xarakteristika bo'yicha kompyuter yig'ish va narxini hisoblash dasturi
(Malika B-19 va Abu Saxiy R-22 filiallari praysi asosida).

- `site/` — saytning o'zi (Netlify shu papkani joylaydi, `netlify.toml` ga qarang).
- `tools/` — dastur manbasi va prays fayllaridan saytni qayta yig'ish uchun skriptlar.

Narxlarni yangilash: yangi prays (xlsx) fayllari asosida `tools/seed.json` va `site/index.html`
yangilanadi, `site/sw.js` dagi `VERSION` o'zgartiriladi va o'zgarishlar shu repoga yuboriladi —
Netlify saytni o'zi qayta joylaydi.
