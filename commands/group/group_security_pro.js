// ══════════════════════════════════════════════════════════════
// 🛡️ NO & NO - GROUP SECURITY PRO & MEMBER MODE
// ══════════════════════════════════════════════════════════════

import { db, save } from '../../lib/db.js';
import { numOf } from '../../lib/utils.js';

export default [
  {
    name: 'منع_الشتايم',
    aliases: ['فلتر_الشتايم', 'حماية_الالفاظ', 'antiprofanity'],
    desc: 'تفعيل أو إيقاف فلتر الشتايم الثقيلة الذكي مع التحذير والطرد عند 3 مخالفات',
    usage: ['.منع_الشتايم تشغيل', '.منع_الشتايم ايقاف'],
    admin: true,
    group: true,
    async run({ g, args, reply }) {
      const a = (args[0] || '').trim().toLowerCase();
      if (['تشغيل', 'تفعيل', 'on', 'فتح'].includes(a)) {
        g.antiprofanity = true;
        save();
        return reply('🛡️ *تم تفعيل فلتر الشتايم الثقيلة بنجاح!*\nسيتم حذف أي لفظ مسيء تلقائياً مع إعطاء تحذير (الطرد عند 3 تحذيرات).');
      }
      if (['ايقاف', 'تعطيل', 'off', 'قفل'].includes(a)) {
        g.antiprofanity = false;
        save();
        return reply('🔓 *تم إيقاف فلتر الشتايم الثقيلة في المجموعة.*');
      }
      return reply(`🛡️ حالة فلتر الشتايم الآن: *${g.antiprofanity ? 'مُفعّل 🟢' : 'مُعطّل 🔴'}*\n💡 للتغيير: \`.منع_الشتايم تشغيل\` أو \`.منع_الشتايم ايقاف\``);
    }
  },

  {
    name: 'رد_تلقائي_عضو',
    aliases: ['وضع_العضو', 'member_mode'],
    desc: 'جعل البوت يرد تلقائياً في الجروب بالعامية المصرية كأنه عضو عادي بيهزر ويتفاعل',
    usage: ['.وضع_العضو تشغيل', '.وضع_العضو ايقاف'],
    admin: true,
    group: true,
    async run({ g, args, reply }) {
      const a = (args[0] || '').trim().toLowerCase();
      if (['تشغيل', 'تفعيل', 'on'].includes(a)) {
        g.memberMode = true;
        save();
        return reply('😎 *تم تفعيل وضع العضو العادي!*\nهشارك معاكم في الشات وأرد بالمصري كأني واحد منكم في الجروب 🇪🇬⚡');
      }
      if (['ايقاف', 'تعطيل', 'off'].includes(a)) {
        g.memberMode = false;
        save();
        return reply('🤐 *تم إيقاف وضع العضو العادي.* هرجع أرد على الأوامر بس.');
      }
      return reply(`😎 حالة وضع العضو العادي: *${g.memberMode ? 'مُفعّل 🟢' : 'مُعطّل 🔴'}*\n💡 للتغيير: \`.وضع_العضو تشغيل\` أو \`.وضع_العضو ايقاف\``);
    }
  },

  {
    name: 'منع_الوسائط',
    aliases: ['قفل_الوسائط', 'block_media'],
    desc: 'منع إرسال الملصقات أو الفويسات أو الصور أو الفيديوهات في المجموعة',
    usage: ['.منع_الوسائط ملصقات|فويس|صور|فيديو|ايقاف'],
    admin: true,
    group: true,
    async run({ g, args, reply }) {
      const t = (args[0] || '').trim().toLowerCase();
      g.blockMedia ??= [];
      const map = {
        'ملصقات': 'stickers', 'ملصق': 'stickers', 'ستيكر': 'stickers',
        'فويس': 'voice', 'صوت': 'voice', 'ريكورد': 'voice',
        'صور': 'image', 'صورة': 'image',
        'فيديو': 'video', 'فيديوهات': 'video'
      };
      if (t === 'ايقاف' || t === 'الكل_مسموح' || t === 'off') {
        g.blockMedia = [];
        save();
        return reply('✅ *تم السماح بجميع أنواع الوسائط في المجموعة.*');
      }
      const key = map[t];
      if (!key) {
        return reply(`🛡️ *التحكم في الوسائط:*\n• \`.منع_الوسائط ملصقات\`\n• \`.منع_الوسائط فويس\`\n• \`.منع_الوسائط صور\`\n• \`.منع_الوسائط فيديو\`\n• \`.منع_الوسائط ايقاف\`\n\n📌 الممنوع حالياً: ${g.blockMedia.length ? g.blockMedia.join(', ') : 'لا يوجد'}`);
      }
      if (g.blockMedia.includes(key)) {
        g.blockMedia = g.blockMedia.filter(x => x !== key);
        save();
        return reply(`🔓 تم السماح بإرسال *${t}* مرة أخرى.`);
      }
      g.blockMedia.push(key);
      save();
      return reply(`🚫 *تم تفعيل منع (${t}) في المجموعة!* سيتم حذفها تلقائياً لغير المشرفين.`);
    }
  },

  {
    name: 'منع_السبام',
    aliases: ['مضاد_السبام', 'antispam'],
    desc: 'منع إرسال رسائل متكررة سريعة (سبام) وحذفها تلقائياً مع التحذير',
    usage: ['.منع_السبام تشغيل', '.منع_السبام ايقاف'],
    admin: true,
    group: true,
    async run({ g, args, reply }) {
      const a = (args[0] || '').trim().toLowerCase();
      if (['تشغيل', 'تفعيل', 'on'].includes(a)) {
        g.antispam = true;
        save();
        return reply('🛡️ *تم تفعيل نظام مكافحة السبام!* سيتم تحذير وحذف رسائل أي عضو يرسل 5 رسائل متتالية خلال 4 ثوانٍ.');
      }
      if (['ايقاف', 'تعطيل', 'off'].includes(a)) {
        g.antispam = false;
        save();
        return reply('🔓 *تم إيقاف نظام مكافحة السبام.*');
      }
      return reply(`🛡️ حالة منع السبام: *${g.antispam ? 'مُفعّل 🟢' : 'مُعطّل 🔴'}*`);
    }
  },

  {
    name: 'قفل_ليلي',
    aliases: ['جدول_القفل', 'nightlock'],
    desc: 'قفل وفتح المجموعة تلقائياً حسب الساعة بتوقيت مصر',
    usage: ['.قفل_ليلي 23 7', '.قفل_ليلي ايقاف'],
    admin: true,
    group: true,
    async run({ g, args, reply }) {
      const a0 = (args[0] || '').trim().toLowerCase();
      if (a0 === 'ايقاف' || a0 === 'off') {
        g.nightLock = null;
        save();
        return reply('🔓 *تم إيقاف القفل الليلي التلقائي.*');
      }
      const closeH = parseInt(args[0], 10);
      const openH = parseInt(args[1], 10);
      if (isNaN(closeH) || isNaN(openH) || closeH < 0 || closeH > 23 || openH < 0 || openH > 23) {
        return reply('💡 *الاستخدام:* `.قفل_ليلي <ساعة_القفل> <ساعة_الفتح>` (بتوقيت مصر 0-23)\nمثال: `.قفل_ليلي 23 7` (يقفل 11 مساءً ويفتح 7 صباحاً)\nأو `.قفل_ليلي ايقاف`');
      }
      g.nightLock = { closeH, openH, lastState: null };
      save();
      return reply(`🌙 *تم ضبط القفل الليلي التلقائي (توقيت مصر):*\n🔒 يُقفل الجروب الساعة: *${closeH}:00*\n🔓 يُفتح الجروب الساعة: *${openH}:00*`);
    }
  },

  {
    name: 'اشباح_الجروب',
    aliases: ['الاصنام', 'الصامتين', 'ghosts'],
    desc: 'كشف الأعضاء الصامتين الذين لم يتفاعلوا في المجموعة',
    usage: ['.اشباح_الجروب'],
    group: true,
    async run({ meta, reply }) {
      const participants = meta?.participants || [];
      if (!participants.length) return reply('⚠️ تعذر جلب قائمة أعضاء المجموعة.');
      const ghosts = participants.filter(p => {
        const k = numOf(p.id);
        return (db.users[k]?.msgs || 0) < 2;
      });
      if (!ghosts.length) return reply('🔥 *ما شاء الله! لا يوجد أشباح في هذه المجموعة، الجميع متفاعل!*');
      const list = ghosts.slice(0, 25).map((p, i) => `┃ ${i + 1}. @${numOf(p.id)}`).join('\n');
      return reply(
        `┏━━━〔 👻 *قائمة أشباح المجموعة (${ghosts.length})* 〕━━━┓\n┃\n${list}\n┃\n┗━━━━━━━━━━━━━━━━━━━━━━━━━━┛`,
        ghosts.slice(0, 25).map(p => p.id)
      );
    }
  },

  {
    name: 'المتفاعلين',
    aliases: ['توب_التفاعل', 'النشطين'],
    desc: 'عرض قائمة أكثر الأعضاء تفاعلاً ونشاطاً في المجموعة',
    usage: ['.المتفاعلين'],
    group: true,
    async run({ meta, reply }) {
      const participants = meta?.participants || [];
      if (!participants.length) return reply('⚠️ تعذر جلب قائمة أعضاء المجموعة.');
      const ranked = participants
        .map(p => ({ id: p.id, num: numOf(p.id), msgs: db.users[numOf(p.id)]?.msgs || 0 }))
        .sort((a, b) => b.msgs - a.msgs)
        .slice(0, 10);
      const list = ranked.map((r, i) => `┃ ${i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : '🔹'} @${r.num} — *${r.msgs}* رسالة`).join('\n');
      return reply(
        `┏━━━〔 🔥 *أكثر الأعضاء تفاعلاً* 〕━━━┓\n┃\n${list}\n┃\n┗━━━━━━━━━━━━━━━━━━━━━━━━━━┛`,
        ranked.map(r => r.id)
      );
    }
  }
];
