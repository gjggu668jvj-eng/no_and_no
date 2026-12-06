// ══════════════════════════════════════════════════════════════
// 🛡️ NO & NO - GROUP SECURITY PRO & MEMBER MODE
// ══════════════════════════════════════════════════════════════

import { db, save, saveNow } from '../../lib/db.js';
import { numOf, getEgyptNow, parseTime24, isWithinTimeWindow } from '../../lib/utils.js';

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
    aliases: ['وضع_الليل', 'الوضع_الليلي', 'قفل_الليل', 'جدول_القفل', 'nightlock'],
    desc: 'قفل وفتح المجموعة تلقائياً بتوقيت مصر 24 ساعة (يدعم الساعة أو الساعة:الدقيقة)',
    usage: ['.وضع_الليل 23 7', '.وضع_الليل 23:30 07:00', '.وضع_الليل حالة', '.وضع_الليل ايقاف'],
    admin: true,
    group: true,
    botAdmin: true,
    async run({ sock, jid, g, args, reply }) {
      const a0 = (args[0] || '').trim().toLowerCase();
      const egypt = getEgyptNow();

      if (['ايقاف', 'تعطيل', 'off', 'الغاء', 'إلغاء'].includes(a0)) {
        g.nightLock = null;
        saveNow();
        return reply('🔓 *تم إيقاف القفل الليلي التلقائي نهائياً.*');
      }

      if (!a0 || ['حالة', 'الحالة', 'status'].includes(a0)) {
        if (!g.nightLock) {
          return reply(
            `🌙 *القفل الليلي غير مفعّل حالياً في هذا الجروب.*\n` +
            `🕒 توقيت مصر الآن (24 ساعة): *${egypt.time24}*\n\n` +
            `💡 *للتفعيل:*\n` +
            `▫️ \`.وضع_الليل 23 7\` (يقفل 23:00 ويفتح 07:00)\n` +
            `▫️ \`.وضع_الليل 23:30 07:15\` (بدقة الدقائق)\n` +
            `▫️ \`.وضع_الليل ايقاف\``
          );
        }
        const cLabel = g.nightLock.closeLabel || `${String(g.nightLock.closeH ?? 23).padStart(2, '0')}:00`;
        const oLabel = g.nightLock.openLabel || `${String(g.nightLock.openH ?? 7).padStart(2, '0')}:00`;
        return reply(
          `🌙 *حالة القفل الليلي (توقيت مصر 24 ساعة):* مفعّل 🟢\n` +
          `🔒 وقت القفل: *${cLabel}*\n` +
          `🔓 وقت الفتح: *${oLabel}*\n` +
          `🕒 توقيت مصر الآن: *${egypt.time24}*`
        );
      }

      const closeT = parseTime24(args[0]);
      const openT = parseTime24(args[1]);
      if (!closeT || !openT || closeT.totalMinutes === openT.totalMinutes) {
        return reply(
          `💡 *الاستخدام (بتوقيت مصر 24 ساعة):*\n` +
          `▫️ \`.وضع_الليل 23 7\` (يقفل 23:00 ويفتح 07:00)\n` +
          `▫️ \`.وضع_الليل 23:30 07:15\` (يقفل 23:30 ويفتح 07:15)\n` +
          `▫️ \`.وضع_الليل ايقاف\`\n` +
          `🕒 توقيت مصر الآن: *${egypt.time24}*`
        );
      }

      const shouldCloseNow = isWithinTimeWindow(egypt.totalMinutes, closeT.totalMinutes, openT.totalMinutes);
      let appliedNow = '';
      if (shouldCloseNow) {
        try {
          await sock.groupSettingUpdate(jid, 'announcement');
          appliedNow = '\n⚡ *تم قفل الجروب فوراً* لأن الوقت الحالي يقع داخل فترة القفل الليلي!';
        } catch (e) {
          return reply(`⚠️ تعذر قفل الجروب الآن: تأكد أن البوت مشرف (Admin) في المجموعة.\n(${e?.message || e})`);
        }
      }

      g.nightLock = {
        closeH: closeT.hour,
        closeM: closeT.minute,
        openH: openT.hour,
        openM: openT.minute,
        closeMins: closeT.totalMinutes,
        openMins: openT.totalMinutes,
        closeLabel: closeT.label,
        openLabel: openT.label,
        lastState: shouldCloseNow ? 'announcement' : 'not_announcement'
      };
      saveNow();

      return reply(
        `🌙 *تم ضبط القفل الليلي التلقائي (توقيت مصر 24 ساعة):*\n` +
        `🔒 يُقفل الجروب الساعة: *${closeT.label}*\n` +
        `🔓 يُفتح الجروب الساعة: *${openT.label}*\n` +
        `🕒 توقيت مصر الآن: *${egypt.time24}*${appliedNow}`
      );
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
