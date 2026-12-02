# O'yinlarda taxminiy FPS — dizayn (qisqa)

## Maqsad va sabab
"O'yin" maqsadida yig'ilgan kompyuter uchun mashhur o'yinlarda taxminiy FPS ko'rsatish.
Asosiy foydalanuvchi — mijoz: ma'lumot mijozga yuboriladigan nusxa matniga qo'shiladi,
"shu pulga o'yinim qanday ishlaydi?" savoliga oldindan javob beradi.

## Maqsadlar
- Natija ostida jadval: o'yin × taxminiy FPS oralig'i.
- Nusxa matnida ixcham bo'lim + "taxminiy" izohi.
- Praysga yangi videokarta kirsa ham ishlayverishi.

## Maqsad emas
- Aniq benchmark yoki kafolat.
- 1440p/4K, har xil sozlamalar tanlovi (keyinroq qo'shilishi mumkin).

## Anti-maqsad
- Mijozga aniq son va'da qilib qo'yish (shuning uchun doim oraliq va "taxminan").
- Har yangi prays bilan qo'lda yangilash talab qilinishi.

## Cheklovlar
- Internetsiz ishlashi kerak (PWA, offline).
- Hisob dvigatelda bor GPU/CPU ballariga (engine.js info().score) asoslanadi.

## Yondashuvlar
1. **Daraja jadvali — TANLANDI.** GPU balli bo'yicha 8–10 daraja; har daraja × o'yin uchun
   ochiq testlardan FPS oralig'i; kuchsiz CPU natijani cheklaydi.
2. Har GPU modeli uchun alohida jadval — aniqroq, lekin yangi model kirganda qo'lda qo'shish kerak.
3. Har yig'ma uchun AI baholashi — sekin, barqaror emas, internet talab qiladi.

## Foydalanuvchi qarori
- 1-yondashuv; "taxminan" so'zi va jadval ko'rinishi; mijoz matniga qo'shiladi.

## Mening qarorlarim (tuzatish mumkin)
- O'yinlar (8 ta): CS2, Dota 2, Valorant, PUBG, GTA V, Fortnite, Warzone, Cyberpunk 2077.
- Sharoit: 1080p, yuqori (High) sozlama; o'yin uchun mos bo'lmasa — "Low" bilan izoh.
- Faqat "O'yin" maqsadida ko'rinadi.
- Videokartasiz (iGPU) yig'mada: yengil o'yinlar uchun past oraliq, og'irlari "—".
- Ilovada "FPS bilan / FPSsiz" tugmasi (narx tugmasiga o'xshash), standart: yoqilgan.
- Matn formati: `CS2 — ~180–220 FPS`, oxirida "*taxminiy, sozlamaga qarab o'zgaradi".

## Quruvchiga qoldiriladi
- Daraja chegaralari va FPS sonlarini ochiq testlar asosida tuzish.
- CPU cheklovi formulasi.
