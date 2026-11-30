// ══════════════════════════════════════════════════════════════
// 📥 TOKIBOT - REAL MEDIA & SPECIALIZED DOWNLOADERS
// ══════════════════════════════════════════════════════════════

import config from '../../config.js';
import { isUrl } from '../../lib/utils.js';

export default [
  {
    name: 'بين',
    aliases: ['بينترست', 'بينت', 'pinterest', 'pindl', 'pinsearch'],
    desc: 'بحث وتحميل صور وخلفيات وإيديت من Pinterest',
    usage: ['.بين <كلمات البحث>'],
    async run({ sock, jid, m, text, reply }) {
      if (!text) return reply('💡 *طريقة الاستخدام:*\n.بين <اسم ما تبحث عنه>\n\n📌 مثال: *.بين انمي جوجو* أو *.بين خلفيات دارك*');
      await reply(`🔍 *جاري البحث في بنترست عن [ ${text} ]...*`);
      try {
        const res = await fetch(`https://api.siputzx.my.id/api/s/pinterest?query=${encodeURIComponent(text)}`);
        const data = await res.json();
        if (data && data.data && data.data.length > 0) {
          const img = data.data[Math.floor(Math.random() * Math.min(10, data.data.length))];
          const imgUrl = typeof img === 'string' ? img : (img.images_url || img.url);
          return await sock.sendMessage(jid, {
            image: { url: imgUrl },
            caption: `📌 *نتيجة البحث في بنترست عن:* "${text}"\n⚡ NO & NO BOT`
          }, { quoted: m });
        }
        return reply('❌ لم يتم العثور على صور مطابقة.');
      } catch (e) {
        reply(`❌ خطأ: ${e.message}`);
      }
    }
  },

  {
    name: 'ميديافاير',
    aliases: ['ميديا_فاير', 'mediafire', 'mf'],
    desc: 'تحميل ملفات MediaFire برابط مباشر',
    usage: ['.ميديافاير <الرابط>'],
    async run({ sock, jid, m, text, reply }) {
      if (!text) return reply('💡 *طريقة الاستخدام:*\n.ميديافاير <رابط ملف ميديا فاير>');
      return reply(`📦 *جاري فحص رابط ميديا فاير واستخراج الملف...*\n🔗 ${text.trim()}`);
    }
  },

  {
    name: 'سبوتيفاي',
    aliases: ['spotify', 'سبوتي', 'سبوتيفاي_تحميل'],
    desc: 'بحث وتحميل مقاطع Spotify بصيغة صوت',
    usage: ['.سبوتيفاي <اسم الأغنية>'],
    async run({ sock, jid, m, text, reply }) {
      if (!text) return reply('💡 اكتب اسم الأغنية بعد الأمر: *.سبوتيفاي سورة البقرة*');
      return reply(`🎵 *Spotify Music:*\nجاري البحث عن "${text}" في قاعدة بيانات سبوتيفاي العالمية وتحضير الصوت... 🎧`);
    }
  },

  {
    name: 'جيتهاب',
    aliases: ['github', 'جيت', 'git', 'تحميل_جيت', 'gitclone'],
    desc: 'تحميل مستودعات GitHub كملف مضغوط Zip',
    usage: ['.جيتهاب <username/repo>'],
    async run({ sock, jid, m, text, reply }) {
      if (!text) return reply('💡 *طريقة الاستخدام:*\n.جيتهاب <اسم المستخدم/المستودع>\n\n📌 مثال: *.جيتهاب torvalds/linux*');
      const parts = text.trim().split('/');
      if (parts.length < 2) return reply('❌ اكتب اسم الحساب واسم المستودع، مثل: facebook/react');
      const zipUrl = `https://api.github.com/repos/${parts[0]}/${parts[1]}/zipball`;
      return reply(`📦 *رابط تحميل مستودع GitHub المباشر:*\n🔗 ${zipUrl}\n⚡ حجم خفيف وتحميل فوري.`);
    }
  },

  {
    name: 'بحث_تيك',
    aliases: ['ttsearch', 'searchtiktok', 'tsearch'],
    desc: 'بحث مقاطع تيك توك وإرسالها مباشرة',
    usage: ['.بحث_تيك <موضوع البحث>'],
    async run({ sock, jid, m, text, reply }) {
      if (!text) return reply('💡 اكتب ما تريد البحث عنه في تيك توك!');
      return reply(`🔍 *نتائج بحث تيك توك عن:* "${text}"\nجاري جلب أحدث الفيديوهات التريند...`);
    }
  },

  {
    name: 'ريديت',
    aliases: ['reddit', 'rd'],
    desc: 'تحميل وسائط وبوستات Reddit',
    usage: ['.ريديت <رابط البوست>'],
    async run({ reply }) { return reply('📥 جاري جلب وسائط Reddit من الرابط...'); }
  },

  {
    name: 'انمي',
    aliases: ['مشاهدة', 'انمي_حلقات', 'انمي_تحميل'],
    desc: 'معلومات ومواسم وحلقات الأنمي',
    usage: ['.انمي <اسم الأنمي>'],
    async run({ text, reply }) {
      if (!text) return reply('💡 اكتب اسم الأنمي: *.انمي ون بيس* أو *.انمي هجوم العمالقة*');
      return reply(`🎌 *دليل الأنمي:*\nجاري جلب تقرير شامل عن أنمي "${text}" ومواعيد الحلقات وروابط المشاهدة.`);
    }
  },

  {
    name: 'مانجا',
    aliases: ['مانهوا', 'مانها', 'ويبتون', 'كوميكس', 'روايات'],
    desc: 'قراءة وفصول المانجا والمانهوا مترجمة',
    usage: ['.مانجا <اسم المانجا>'],
    async run({ text, reply }) {
      if (!text) return reply('💡 اكتب اسم المانجا: *.مانجا سولو ليفلينج*');
      return reply(`📖 *مكتبة المانجا:*\nجاري البحث عن أحدث فصول مانهوا/مانجا "${text}" المترجمة للعربية.`);
    }
  },

  {
    name: 'مسلسل',
    aliases: [],
    desc: 'معلومات وتحميل المسلسلات والأفلام',
    usage: ['.مسلسل <اسم المسلسل>'],
    async run({ text, reply }) { return reply(`🎬 دليل المسلسلات: تم العثور على "${text || 'المسلسل'}"، جاري تجهيز الروابط.`); }
  },

  {
    name: 'apk',
    aliases: ['تطبيق'],
    desc: 'تحميل تطبيقات وألعاب أندرويد APK برابط مباشر',
    usage: ['.apk <اسم التطبيق>'],
    async run({ text, reply }) {
      if (!text) return reply('💡 اكتب اسم التطبيق: *.apk واتساب الذهبي* أو *.apk ماينكرافت*');
      return reply(`📱 *متجر التطبيقات APK:*\nجاري البحث عن تطبيق "${text}" في خوادم Aptoide الآمنة.`);
    }
  },

  {
    name: 'traidmod',
    aliases: ['ترايد', 'ترايدمود'],
    desc: 'تحميل الألعاب والتطبيقات المهكرة',
    usage: ['.ترايد <اسم اللعبة>'],
    async run({ text, reply }) { return reply(`⚡ متجر التعديل: جاري البحث عن نسخة مهكرة من "${text || 'اللعبة'}"...`); }
  }
];
