// Emotional Quotient (EQ) Test module — Brain Challenge 4 inspired situational test

export const EQ_QUESTIONS = [
  {
    q: 'Jamoadoshingiz muhim loyiha muddatini o‘tkazib yubordi. Sizning birinchi munosabatingiz qanday?',
    options: [
      { text: 'Xotirjam gaplashib, sababini va yechimini birga izlayman.', scores: { empathy: 2, calm: 2, comm: 2, motiv: 1 } },
      { text: 'Jahlim chiqsa ham, ishni o‘zim tezda tugatishga kirishaman.', scores: { empathy: 0, calm: 1, comm: 0, motiv: 2 } },
      { text: 'Rahbarga xabar berib, mas’uliyat unda ekanini aytaman.', scores: { empathy: 0, calm: 1, comm: 1, motiv: 0 } },
      { text: 'Uni qattiq tanqid qilib, bunday xato takrorlanmasligini talab qilaman.', scores: { empathy: 0, calm: 0, comm: 0, motiv: 1 } },
    ],
  },
  {
    q: 'Muhim imtihon yoki uchrashuv oldidan kuchli hayajon sezdingiz. Nima qilasiz?',
    options: [
      { text: 'Chuqur nafas olib, o‘zimni tinchlantiraman va rejamni eslayman.', scores: { empathy: 1, calm: 2, comm: 1, motiv: 2 } },
      { text: 'Hayajonni yo‘qotish uchun yaqin do‘stim bilan qisqa gaplashaman.', scores: { empathy: 2, calm: 1, comm: 2, motiv: 1 } },
      { text: 'Barchasi yomon chiqishini o‘ylab, diqqatim tarqaladi.', scores: { empathy: 0, calm: 0, comm: 0, motiv: 0 } },
      { text: 'Hayajonni yashirish uchun hazillashishga urinaman.', scores: { empathy: 1, calm: 1, comm: 1, motiv: 1 } },
    ],
  },
  {
    q: 'Do‘stingiz bugun g‘amgin ko‘rinmoqda, lekin “Hammasi yaxshi” deb javob berdi. Siz nima qilasiz?',
    options: [
      { text: 'Yumshoqlik bilan yonida ekanimni va xohlasa tinglashga tayyorligimni aytaman.', scores: { empathy: 2, calm: 2, comm: 2, motiv: 1 } },
      { text: 'Kayfiyatini ko‘tarish uchun qiziqarli mavzuga chalg‘itaman.', scores: { empathy: 1, calm: 1, comm: 1, motiv: 1 } },
      { text: '“Yaxshi bo‘lsa yaxshi” deb boshqa so‘ramayman.', scores: { empathy: 0, calm: 1, comm: 0, motiv: 0 } },
      { text: 'Hamma muammolarini darhol hal qilib berishga urinib, maslahat yog‘diraman.', scores: { empathy: 1, calm: 0, comm: 1, motiv: 1 } },
    ],
  },
  {
    q: 'Bahsda qarama-qarshi fikr egasi ovozini ko‘tardi. Qanday yo‘l tutasiz?',
    options: [
      { text: 'Ovozni pasaytirib, uning fikrini eshitganimni tasdiqlayman va faktlarga qaytaman.', scores: { empathy: 2, calm: 2, comm: 2, motiv: 1 } },
      { text: 'Qisqa tanaffus so‘rab, keyinroq tinch gaplashishni taklif qilaman.', scores: { empathy: 1, calm: 2, comm: 1, motiv: 1 } },
      { text: 'O‘z fikrimni ustun qo‘yish uchun men ham balandroq gapiraman.', scores: { empathy: 0, calm: 0, comm: 0, motiv: 1 } },
      { text: 'Hech narsa demay bahsdan chiqib ketaman.', scores: { empathy: 0, calm: 1, comm: 0, motiv: 0 } },
    ],
  },
  {
    q: 'Katta maqsadingiz yo‘lida ikkinchi marta omadsizlikka uchradingiz. Fikringiz qanday?',
    options: [
      { text: 'Xatolarimdan saboq olib, strategiyani o‘zgartirib yana urinaman.', scores: { empathy: 1, calm: 2, comm: 1, motiv: 2 } },
      { text: 'Tajribali odamdan maslahat olib, kamchiliklarimni aniqlayman.', scores: { empathy: 1, calm: 1, comm: 2, motiv: 2 } },
      { text: 'Balki bu ish menga to‘g‘ri kelmas deb to‘xtataman.', scores: { empathy: 0, calm: 1, comm: 0, motiv: 0 } },
      { text: 'O‘zimni ayblab, uzoq vaqt tushkunlikka tushaman.', scores: { empathy: 0, calm: 0, comm: 0, motiv: 0 } },
    ],
  },
  {
    q: 'Kimdir ishingizni adolatli, lekin biroz keskin tanqid qildi. Siz:',
    options: [
      { text: 'O‘zimni himoya qilishdan oldin foydali tomonini ajratib olaman.', scores: { empathy: 1, calm: 2, comm: 2, motiv: 2 } },
      { text: '“Qaysi joyini yaxshilashim kerak?” deb aniqlashtirib so‘rayman.', scores: { empathy: 2, calm: 2, comm: 2, motiv: 2 } },
      { text: 'Darhol o‘zimni oqlashga va uning xatolarini sanashga tushaman.', scores: { empathy: 0, calm: 0, comm: 0, motiv: 0 } },
      { text: 'Indamay qabul qilaman, lekin ichimda xafa bo‘lib yuraman.', scores: { empathy: 0, calm: 1, comm: 0, motiv: 0 } },
    ],
  },
  {
    q: 'Yangi jamoaga qo‘shildingiz. Birinchi haftada nimaga ko‘proq e’tibor berasiz?',
    options: [
      { text: 'Har bir a’zoni tinglab, jamoa muhiti va qoidalarini tushunishga.', scores: { empathy: 2, calm: 2, comm: 2, motiv: 1 } },
      { text: 'Tezroq o‘z qobiliyatimni ko‘rsatib, tashabbusni qo‘lga olishga.', scores: { empathy: 0, calm: 1, comm: 1, motiv: 2 } },
      { text: 'Faqat o‘zimga berilgan vazifalarni bajarib, chetda turishga.', scores: { empathy: 0, calm: 1, comm: 0, motiv: 1 } },
      { text: 'Eski usullarni darhol o‘zgartirishni taklif qilishga.', scores: { empathy: 0, calm: 0, comm: 1, motiv: 1 } },
    ],
  },
  {
    q: 'Bir kunda juda ko‘p ish to‘planib qoldi va hammasi shoshilinch. Harakatingiz?',
    options: [
      { text: 'Muhimlik bo‘yicha ro‘yxat tuzib, birma-bir bajaraman; kerak bo‘lsa yordam so‘rayman.', scores: { empathy: 1, calm: 2, comm: 2, motiv: 2 } },
      { text: 'Eng osonidan boshlab, o‘zimni ish ritmiga solaman.', scores: { empathy: 1, calm: 1, comm: 1, motiv: 2 } },
      { text: 'Hammasini bir vaqtda qilishga urinib, tez charchayman.', scores: { empathy: 0, calm: 0, comm: 0, motiv: 1 } },
      { text: 'Hamma ishni ertaga qoldirib, chalg‘ishni tanlayman.', scores: { empathy: 0, calm: 0, comm: 0, motiv: 0 } },
    ],
  },
];

export function evaluateEqResult(answers) {
  const totals = { empathy: 0, calm: 0, comm: 0, motiv: 0 };
  const maxes = { empathy: 0, calm: 0, comm: 0, motiv: 0 };

  EQ_QUESTIONS.forEach((q, idx) => {
    const picked = q.options[answers[idx]];
    if (picked) {
      Object.keys(totals).forEach((k) => { totals[k] += picked.scores[k] || 0; });
    }
    Object.keys(maxes).forEach((k) => {
      maxes[k] += Math.max(...q.options.map((o) => o.scores[k] || 0));
    });
  });

  const breakdown = [
    { id: 'calm', label: 'Bosiqlik', color: '#3B82F6', pct: Math.round((totals.calm / maxes.calm) * 100) },
    { id: 'empathy', label: 'Empatiya', color: '#EC4899', pct: Math.round((totals.empathy / maxes.empathy) * 100) },
    { id: 'comm', label: 'Muloqot', color: '#10B981', pct: Math.round((totals.comm / maxes.comm) * 100) },
    { id: 'motiv', label: 'Motivatsiya', color: '#F59E0B', pct: Math.round((totals.motiv / maxes.motiv) * 100) },
  ];

  const overall = Math.round(breakdown.reduce((s, b) => s + b.pct, 0) / breakdown.length);
  let profile = 'O‘sib borayotgan strateg';
  let advice = 'Hissiyotlarni kuzatish va tinglash ko‘nikmasini mashq qilib, yuqori EQ ga erishasiz.';

  if (overall >= 85) {
    profile = 'Donishmand diplomat';
    advice = 'Siz hissiyotlarni a’lo darajada boshqarasiz va atrofdagilarni chuqur tushunasiz!';
  } else if (overall >= 68) {
    profile = 'Empatik yetakchi';
    advice = 'Muloqot va bosiqligingiz kuchli. Stressli vaziyatlarda o‘z ustingizda ishlashda davom eting.';
  } else if (overall >= 48) {
    profile = 'Muvozanat izlovchi';
    advice = 'Yaxshi asos bor! Qaror qabul qilishdan oldin 3 soniya tanaffus qilish natijani oshiradi.';
  }

  return { overall, profile, advice, breakdown };
}
