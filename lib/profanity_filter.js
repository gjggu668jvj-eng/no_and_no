// ══════════════════════════════════════════════════════════════
// 🛡️ NO & NO - HEAVY PROFANITY & EVASION FILTER
// Detects explicit heavy insults across Arabic dialects & English
// Normalizes diacritics, repeated chars, spaces, and leet-speak
// ══════════════════════════════════════════════════════════════

const ARABIC_CHAR_MAP = {
  'أ': 'ا', 'إ': 'ا', 'آ': 'ا', 'ٱ': 'ا',
  'ة': 'ه', 'ى': 'ي', 'ؤ': 'و', 'ئ': 'ي',
  '3': 'ع', '7': 'ح', '2': 'ا', '5': 'خ', '6': 'ط', '9': 'ق', '8': 'غ', '4': 'ش'
};

export function normalizeProfanityText(input = '') {
  let s = String(input).toLowerCase();
  // إزالة التشكيل والرموز الفاصلة
  s = s.replace(/[\u064B-\u065F\u0670\u0640._\-*~`'"!@#$%^&()+=|\\/]/g, '');
  // توحيد الحروف العربية والأرقام البديلة
  s = [...s].map(ch => ARABIC_CHAR_MAP[ch] || ch).join('');
  // ضغط الحروف المكررة (مثال: كككسسمك -> كسمك)
  const collapsed = s.replace(/(.)\1+/g, '$1');
  // نسخة بدون مسافات لكشف التقطيع (ك س م ك -> كسمك)
  const noSpaces = collapsed.replace(/\s+/g, '');
  return { collapsed, noSpaces };
}

// قائمة الشتايم الثقيلة وقذف الأهل الصريحة فقط (بدون كلمات عادية)
const HEAVY_PATTERNS = [
  // مصري وعربي ثقيل
  'كسمك', 'كسم', 'كسختك', 'كسامك', 'كسمين', 'ابنالمتناكه', 'متناك', 'متناكه',
  'شرموط', 'شرموطه', 'شراميط', 'منيوك', 'منيوكه', 'خول', 'خولات', 'عرس', 'معرص',
  'ابنالوسخه', 'ابنالعرص', 'ابنالقحبه', 'قحبه', 'قحاب', 'زبي', 'زبك', 'طيز', 'طيزك',
  'نيك', 'انيك', 'ينيك', 'تنيك', 'هنيك', 'نيكت', 'منيك', 'ممحون', 'ممحونه',
  'لبوه', 'يابناللبوه', 'عرص', 'ياخول', 'يامتناكه', 'ياشرموطه', 'كسبامك',
  'يلعنابوك', 'يلعنامك', 'يلعنكس', 'يلعندين', 'كفر', 'ابنالزنا', 'لقيط',
  'مخنث', 'ديوث', 'قرني', 'ساقط', 'عاهر', 'عاهره', 'داعر', 'داعره',
  'كسس', 'بعبص', 'يبعبص', 'مبعبص', 'مصلي', 'مصزبي', 'الحس', 'لحاس',
  // خليجي وشامي ومغربي ثقيل
  'زق', 'كلزق', 'انقلع', 'يلعنشكلك', 'ابنالكلبه', 'ياواطي', 'سافل',
  'زامل', 'قحبا', 'نتايا', 'مقود', 'مكود', 'حمار', 'بغل',
  'طزفيك', 'اللهيلعن', 'امكشرموطه', 'ابوكخول', 'اختكشرموطه',
  'شرمطه', 'منيكه', 'تناك', 'انكح', 'نكاح', 'فاجر', 'فاجره', 'زاني', 'زانيه',
  // إنجليزي صريح ثقيل
  'fuck', 'fucker', 'fucking', 'motherfucker', 'bitch', 'whore', 'slut',
  'cock', 'dick', 'pussy', 'cunt', 'asshole', 'bastard', 'faggot', 'nigger',
  'nigga', 'blowjob', 'handjob', 'cumshot', 'porn', 'hentai', 'xnxx', 'xvideos'
];

export function containsHeavyProfanity(text = '') {
  if (!text || text.length < 2) return { matched: false };
  const { collapsed, noSpaces } = normalizeProfanityText(text);
  for (const bad of HEAVY_PATTERNS) {
    if (noSpaces.includes(bad) || collapsed.includes(bad)) {
      return { matched: true, word: bad };
    }
  }
  return { matched: false };
}
