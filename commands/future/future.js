// ══════════════════════════════════════════════════════════════
// ⚡ NO & NO - PRODUCTIVITY & FUTURE TOOLS (الإنتاجية_والمستقبل)
// ══════════════════════════════════════════════════════════════

import crypto from 'crypto';
import { db, save } from '../../lib/db.js';
import { queryCustomAI } from '../../lib/no_ai_engine.js';
import { numOf } from '../../lib/utils.js';

export default [
  {
    name: 'مهامي',
    aliases: ['مهمة', 'اضف_مهمة', 'تم_مهمة', 'مسح_مهامي', 'todo'],
    desc: 'إدارة قائمة مهامك اليومية (إضافة، عرض، إتمام، ومسح المهام)',
    usage: ['.مهامي | .مهامي اضف <المهمة> | .مهامي تم <رقم> | .مهامي مسح'],
    async run({ args, sender, reply }) {
      const uid = numOf(sender);
      db.users[uid] ??= {};
      db.users[uid].todos ??= [];
      const todos = db.users[uid].todos;
      const sub = (args[0] || '').trim();
      const rest = args.slice(1).join(' ').trim();

      if (sub === 'اضف' || sub === 'أضف' || sub === 'add') {
        if (!rest) return reply('💡 اكتب المهمة بعد كلمة اضف: `.مهامي اضف مراجعة الكود`');
        todos.push({ text: rest, done: false });
        save();
        return reply(`✅ تمت إضافة المهمة رقم (${todos.length}): *${rest}*`);
      }
      if (sub === 'تم' || sub === 'انجزت' || sub === 'done') {
        const idx = parseInt(args[1], 10) - 1;
        if (isNaN(idx) || !todos[idx]) return reply('❌ أدخل رقم مهمة صحيح من قائمة `.مهامي`.');
        todos[idx].done = true;
        save();
        return reply(`🎉 عاش! تم تعليم المهمة (${idx + 1}) كمكتملة: *${todos[idx].text}*`);
      }
      if (sub === 'مسح' || sub === 'clear') {
        db.users[uid].todos = [];
        save();
        return reply('🧹 تم مسح جميع مهامك بنجاح.');
      }

      if (!todos.length) {
        return reply('📝 *قائمة مهامك فارغة حالياً!*\n\n💡 لإضافة مهمة اكتب:\n`.مهامي اضف <نص المهمة>`');
      }
      const list = todos.map((t, i) => `┃ ${t.done ? '✅' : '⬜'} *[${i + 1}]* ${t.text}`).join('\n');
      return reply(`┏━━━〔 📝 *قائمة مهامك اليومية* 〕━━━┓\n┃\n${list}\n┃\n┃ 💡 إتمام: \`.مهامي تم <الرقم>\` | مسح: \`.مهامي مسح\`\n┗━━━━━━━━━━━━━━━━━━━━━━━━━━┛`);
    }
  },

  {
    name: 'بومودورو',
    aliases: ['تركيز', 'مؤقت_دراسة', 'pomodoro'],
    desc: 'بدء جلسة تركيز (Pomodoro) تنبهك بمنشن فور انتهاء الوقت',
    usage: ['.بومودورو [عدد الدقائق من 1 إلى 60]'],
    async run({ sock, jid, args, sender, reply, react }) {
      const mins = Math.min(60, Math.max(1, parseInt(args[0], 10) || 25));
      await react('🍅');
      await reply(`🍅 *بدأت جلسة التركيز (Pomodoro) لمدة ${mins} دقيقة!*\n📵 ركّز في شغلك أو مذاكرتك وسأذكّرك فور انتهاء الوقت.`);
      setTimeout(() => {
        sock.sendMessage(jid, {
          text: `⏰ *انتهت جلسة التركيز (${mins} دقيقة)!*\n🎉 أحسنت يا @${numOf(sender)}، خذ استراحة قصيرة 5 دقائق!`,
          mentions: [sender]
        }).catch(() => {});
      }, mins * 60 * 1000);
    }
  },

  {
    name: 'منبه_ذكي',
    aliases: ['نبهني', 'مؤقت_ذكي'],
    desc: 'ضبط منبه وتذكير ذكي في الشات بعد عدد دقائق محدد',
    usage: ['.منبه_ذكي <الدقائق> <نص التذكير>'],
    async run({ sock, jid, args, sender, reply, react }) {
      const mins = parseInt(args[0], 10);
      const msg = args.slice(1).join(' ').trim();
      if (isNaN(mins) || mins < 1 || mins > 180 || !msg) {
        return reply('💡 اكتب عدد الدقائق (1-180) ثم التذكير:\nمثال: `.منبه_ذكي 10 اشرب مياه`');
      }
      await react('⏰');
      await reply(`⏰ *تم ضبط المنبه بعد ${mins} دقيقة!*\n📌 التذكير: *${msg}*`);
      setTimeout(() => {
        sock.sendMessage(jid, {
          text: `🔔 *تذكير من المنبه الذكي لـ @${numOf(sender)}:*\n📌 *${msg}*`,
          mentions: [sender]
        }).catch(() => {});
      }, mins * 60 * 1000);
    }
  },

  {
    name: 'فكرة_مشروع',
    aliases: ['مشروع_ذكي', 'startup'],
    desc: 'توليد فكرة مشروع حديثة + نموذج الربح + أول 3 خطوات تنفيذية بالذكاء الاصطناعي',
    usage: ['.فكرة_مشروع [المجال مثل: تجارة إلكترونية أو ذكاء اصطناعي]'],
    async run({ text, sender, reply, react }) {
      const field = (text || 'مجال التقنية والخدمات الرقمية').trim();
      await react('💡');
      const res = await queryCustomAI(sender || 'startup_gen', `اقترح فكرة مشروع عصرية ومربحة لعام 2026 في مجال (${field})، واذكر: 1- اسم المشروع وفكرته، 2- طريقة الربح، 3- أول 3 خطوات للبدء برأس مال بسيط. باختصار وترتيب عربي جميل.`, '4');
      const outText = typeof res === 'string' ? res : (res?.text || 'تعذر التوليد حالياً.');
      return reply(`┏━━━〔 💡 *فكرة مشروع — ${field}* 〕━━━┓\n┃\n${outText.split('\n').map(l => `┃ ${l}`).join('\n')}\n┃\n┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛`);
    }
  },

  {
    name: 'مقارنة',
    aliases: ['قارن', 'compare'],
    desc: 'مقارنة ذكية سريعة بين أي شيئين (أجهزة، لغات برمجة، خدمات)',
    usage: ['.مقارنة آيفون 16 ضد سامسونج S25'],
    async run({ text, sender, reply, react }) {
      if (!text) return reply('💡 اكتب الشيئين للمقارنة:\nمثال: `.مقارنة بايثون ضد جافاسكريبت`');
      await react('⚖️');
      const res = await queryCustomAI(sender || 'compare_gen', `اعمل مقارنة سريعة ومرتبة ومنصفة باللغة العربية بين: (${text}). اذكر المميزات والعيوب لكل طرف والأنسب في النهاية باختصار.`, '2');
      const outText = typeof res === 'string' ? res : (res?.text || 'تعذر التوليد حالياً.');
      return reply(`┏━━━〔 ⚖️ *المقارنة الذكية* 〕━━━┓\n┃\n${outText.split('\n').map(l => `┃ ${l}`).join('\n')}\n┃\n┗━━━━━━━━━━━━━━━━━━━━━━━━━━┛`);
    }
  },

  {
    name: 'تحويل_وحدات',
    aliases: ['وحدات', 'convert'],
    desc: 'تحويل فوري ودقيق بين وحدات المسافة والوزن والحرارة والبيانات',
    usage: ['.تحويل_وحدات 5 km الى m | .تحويل_وحدات 37 c الى f'],
    async run({ text, reply }) {
      const m = (text || '').trim().match(/^([\d.]+)\s*([a-zA-Z]+)\s*(?:الى|إلى|to)?\s*([a-zA-Z]+)$/i);
      if (!m) {
        return reply('💡 *الاستخدام:* `.تحويل_وحدات <الرقم> <الوحدة> الى <الوحدة>`\n📌 أمثلة:\n• `.تحويل_وحدات 5 km الى m`\n• `.تحويل_وحدات 100 c الى f`\n• `.تحويل_وحدات 2 gb الى mb`\n• `.تحويل_وحدات 10 kg الى lb`');
      }
      const val = parseFloat(m[1]);
      const from = m[2].toLowerCase();
      const to = m[3].toLowerCase();

      const dist = { km: 1000, m: 1, cm: 0.01, mm: 0.001, mi: 1609.344 };
      const weight = { kg: 1000, g: 1, lb: 453.592, oz: 28.3495 };
      const data = { tb: 1024 ** 4, gb: 1024 ** 3, mb: 1024 ** 2, kb: 1024, b: 1 };

      let out = null;
      if (dist[from] && dist[to]) out = (val * dist[from]) / dist[to];
      else if (weight[from] && weight[to]) out = (val * weight[from]) / weight[to];
      else if (data[from] && data[to]) out = (val * data[from]) / data[to];
      else if (from === 'c' && to === 'f') out = (val * 9) / 5 + 32;
      else if (from === 'f' && to === 'c') out = ((val - 32) * 5) / 9;

      if (out === null || isNaN(out)) return reply('❌ الوحدات غير متوافقة أو غير مدعومة حالياً.');
      return reply(`📐 *نتيجة التحويل:*\n*${val} ${from.toUpperCase()}* = *${Number(out.toFixed(4))} ${to.toUpperCase()}* ✅`);
    }
  },

  {
    name: 'مؤلف_بوست',
    aliases: ['بوست', 'كابشن', 'caption'],
    desc: 'كتابة منشورات وكابشنات جذابة مع هاشتاجات لمنصات السوشيال ميديا',
    usage: ['.مؤلف_بوست <موضوع البوست أو الصورة>'],
    async run({ text, sender, reply, react }) {
      if (!text) return reply('💡 اكتب فكرة البوست: `.مؤلف_بوست قهوة الصباح وبداية يوم جديد`');
      await react('✍️');
      const res = await queryCustomAI(sender || 'post_gen', `اكتب بوست/كابشن عصري وجذاب باللغة العربية عن (${text}) مناسب لإنستجرام وتيك توك مع 5 هاشتاجات قوية ومناسبة.`, '1');
      const outText = typeof res === 'string' ? res : (res?.text || 'تعذر التوليد حالياً.');
      return reply(`┏━━━〔 ✍️ *مؤلف البوستات الذكي* 〕━━━┓\n┃\n${outText.split('\n').map(l => `┃ ${l}`).join('\n')}\n┃\n┗━━━━━━━━━━━━━━━━━━━━━━━━━━┛`);
    }
  },

  {
    name: 'مولد_رموز',
    aliases: ['كلمة_مرور', 'passgen'],
    desc: 'توليد كلمة مرور قوية وعشوائية مشفرة للحسابات',
    usage: ['.مولد_رموز [الطول من 8 إلى 32]'],
    async run({ args, reply }) {
      const len = Math.min(32, Math.max(8, parseInt(args[0], 10) || 16));
      const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%&*';
      let pass = '';
      const bytes = crypto.randomBytes(len);
      for (let i = 0; i < len; i++) pass += chars[bytes[i] % chars.length];
      return reply(`🔐 *كلمة مرور قوية (${len} حرف):*\n\n\`${pass}\`\n\n🛡️ مستوى الأمان: عالٍ جداً`);
    }
  }
];
