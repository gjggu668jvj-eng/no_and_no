import config from '../../config.js';
import { db, save } from '../../lib/db.js';
import { numOf } from '../../lib/utils.js';
import { activeSubBots, createSubBot, reloadExistingSubBots, exportSubBotSessionsToken } from '../../lib/subbot_server.js';
import fs from 'fs';
import path from 'path';

export default [
  // 1. أمر التنصيب الأساسي (عبر الموقع أو بالرقم مباشرة في الشات)
  {
    name: 'تنصيب',
    aliases: ['موقع', 'رابط_التنصيب', 'منصة', 'pair', 'subbot', 'بوت_فرعي', 'استضافة'],
    desc: 'الحصول على رابط موقع التنصيب أو ربط رقمك كبوت فرعي مستقل في ثواني',
    async run({ sock, sender, args, reply, react, isGroup, isOwner: handlerIsOwner }) {
      const senderNum = numOf(sender);
      const isOwner = Boolean(handlerIsOwner || config.owners.includes(senderNum));
      const action = (args[0] || '').toLowerCase();

      // تحكم المطور في تشغيل/إيقاف ميزة التنصيب
      if (isOwner && ['فتح', 'قفل', 'enable', 'disable'].includes(action)) {
        const enable = ['فتح', 'enable'].includes(action);
        db.settings.subbotEnabled = enable;
        save();
        await react('⚙️');
        return reply(`⚙️ تم ${enable ? 'تفعيل 🟢' : 'إيقاف 🔴'} ميزة تنصيب البوتات الفرعية العامة.`);
      }

      const isSubbotEnabled = db.settings.subbotEnabled ?? true;
      if (!isSubbotEnabled && !isOwner) {
        return reply('⛔ ميزة تنصيب البوتات الفرعية مغلقة حالياً من قِبل إدارة البوت.');
      }

      // استخراج رقم الهاتف وتوحيده (دعم 010... وتحويله إلى 2010...)
      let targetNumber = args[0] ? args[0].replace(/\D/g, '') : '';
      if (targetNumber.startsWith('01') && targetNumber.length === 11) {
        targetNumber = '2' + targetNumber;
      }

      // لو لم يكتب الرقم: نعرض له رابط الموقع وطريقة الاستخدام
      if (!targetNumber || targetNumber.length < 10) {
        await react('🌐');
        const webUrl = process.env.RAILWAY_PUBLIC_DOMAIN 
          ? `https://${process.env.RAILWAY_PUBLIC_DOMAIN}` 
          : 'http://localhost:3000';

        const info = `╭───〔 🌐 *منصة تنصيب البوتات الفرعية* 〕───╮\n│\n` +
          `│ 🤖 *هل تريد نسخة بوت خاصة برقمك تعمل 24/7؟*\n` +
          `│ يمكنك الآن تشغيل بوت فرعي على رقمك بكل سهولة!\n│\n` +
          `│ 🌐 *الطريقة الأولى (عبر الموقع الإلكتروني):*\n` +
          `│ افتح الرابط التالي، واكتب رقمك وستحصل على الكود فوراً:\n` +
          `│ 🔗 ${webUrl}\n│\n` +
          `│ 📱 *الطريقة الثانية (من داخل الواتساب مباشرة):*\n` +
          `│ اكتب الأمر متبوعاً برقمك بالصيغة الدولية:\n` +
          `│ 📌 مثال: *.تنصيب 201012345678*\n` +
          `│ وسيرسل لك البوت كود الربط في الخاص فوراً!\n│\n` +
          `│ 💡 بعد الحصول على الكود:\n` +
          `│ واتساب > الأجهزة المرتبطة > ربط برقم الهاتف.\n` +
          `╰────────────────────────────╯`;
        return reply(info);
      }

      // لو كتب رقمه: نبدأ عملية التوليد الفورية
      await react('⏳');
      await reply(`⏳ جاري تأسيس الاتصال وتوليد كود الربط لرقمك: *+${targetNumber}*...\nانتظر لحظات معدودة وسيصلك الكود.`);

      try {
        const result = await createSubBot(targetNumber);
        if (result.status === 'already_connected') {
          return reply('ℹ️ هذا الرقم متصل ويعمل بالفعل كبوت فرعي حالياً!');
        }

        const formattedCode = result.code;
        await react('🔑');

        const codeMsg = `╭───〔 🔑 *كود ربط البوت الفرعي* 〕───╮\n│\n` +
          `│ 📱 *الرقم:* +${targetNumber}\n` +
          `│ 🔑 *الكود:* *${formattedCode}*\n│\n` +
          `│ 📌 *خطوات التفعيل:*\n` +
          `│ 1. افتح واتساب على هاتفك.\n` +
          `│ 2. الإعدادات > الأجهزة المرتبطة > ربط جهاز.\n` +
          `│ 3. اختر: *الربط برقم الهاتف بدلاً من ذلك*.\n` +
          `│ 4. أدخل الكود أعلاه وسيعمل البوت على رقمك فوراً!\n` +
          `╰────────────────────────────╯`;

        // إرسال الكود في الخاص للمستخدم وفي الشات
        await sock.sendMessage(sender, { text: codeMsg }).catch(() => {});
        await sock.sendMessage(sender, { text: `${formattedCode}` }).catch(() => {});

        if (isGroup) {
          reply(`✅ تم توليد كود الربط بنجاح! تم إرسال الكود إلى محادثتك الخاصة 📩`);
        }
      } catch (err) {
        reply(`❌ فشل توليد كود الربط: ${err.message}`);
      }
    },
  },

  // 2. قائمة البوتات الفرعية النشطة
  {
    name: 'البوتات_الفرعية',
    aliases: ['subbots', 'قائمة_الفرعي', 'بوتات_فرعية'],
    desc: 'عرض كافة البوتات الفرعية المتصلة حالياً بالسيرفر',
    async run({ reply, react }) {
      await react('🤖');
      const list = [...activeSubBots.values()];
      if (!list.length) {
        return reply('ℹ️ لا توجد أي بوتات فرعية متصلة حالياً.\n💡 لتنصيب بوتك الخاص اكتب: *.تنصيب*');
      }

      let msg = `╭───〔 🤖 *البوتات الفرعية النشطة* (${list.length}) 〕───╮\n│\n`;
      list.forEach((b, i) => {
        const status = b.connected ? '🟢 متصل' : '🟡 جاري الربط';
        msg += `│ [${String(i + 1).padStart(2, '0')}] 📱 *+${b.phone}* ─── ${status}\n`;
      });
      msg += `│\n╰────────────────────────────╯`;
      reply(msg);
    },
  },

  // 3. إيقاف بوت فرعي
  {
    name: 'ايقاف_فرعي',
    aliases: ['stop_subbot', 'فصل_فرعي'],
    desc: 'إيقاف وفصل جلسة بوت فرعي: .ايقاف_فرعي 2010...',
    async run({ sender, args, reply, react }) {
      const senderNum = numOf(sender);
      const isOwner = config.owners.includes(senderNum);
      const targetPhone = (args[0] || '').replace(/\D/g, '') || (isOwner ? '' : senderNum);

      if (!targetPhone) return reply('💡 اكتب رقم البوت الفرعي الذي تريد إيقافه.');
      if (!isOwner && targetPhone !== senderNum) {
        return reply('⛔ لا يمكنك إيقاف بوت فرعي لا يخص رقمك.');
      }

      const bot = activeSubBots.get(targetPhone);
      if (!bot) return reply('ℹ️ هذا البوت الفرعي ليس متصلاً حالياً.');

      try {
        bot.sock.end(new Error('Manual shutdown by owner/user'));
        activeSubBots.delete(targetPhone);
        await react('🛑');
        reply(`🛑 تم إيقاف وفصل البوت الفرعي للرقم: *+${targetPhone}* بنجاح.`);
      } catch (e) {
        reply(`❌ فشل الإيقاف: ${e.message}`);
      }
    },
  },

  // 4. حذف بوت فرعي ومسح ملفاته
  {
    name: 'حذف_فرعي',
    aliases: ['delete_subbot', 'تصفير_فرعي'],
    desc: 'حذف جلسة بوت فرعي نهائياً من السيرفر',
    owner: true,
    async run({ args, reply, react }) {
      const targetPhone = (args[0] || '').replace(/\D/g, '');
      if (!targetPhone) return reply('💡 اكتب رقم البوت الفرعي المراد حذف ملفاته نهائياً.');

      const sessionPath = path.join(process.cwd(), 'sessions', `sub_${targetPhone}`);
      if (activeSubBots.has(targetPhone)) {
        try { activeSubBots.get(targetPhone).sock.end(); } catch {}
        activeSubBots.delete(targetPhone);
      }

      if (fs.existsSync(sessionPath)) {
        try {
          fs.rmSync(sessionPath, { recursive: true, force: true });
        } catch {}
      }
      if (db.settings.subBots?.[targetPhone]) {
        delete db.settings.subBots[targetPhone];
        save();
      }

      await react('🗑️');
      reply(`🗑️ تم مسح وحذف جلسة البوت الفرعي للرقم: *+${targetPhone}* بالكامل (من السيرفر وقاعدة البيانات).`);
    },
  },

  // 5. تثبيت جلسات البوتات الفرعية لـ Railway (SUBBOT_SESSIONS)
  {
    name: 'تثبيت_الفرعيات',
    aliases: ['حفظ_الفرعيات', 'subbot_creds'],
    desc: 'استخراج كود SUBBOT_SESSIONS لتثبيت كل البوتات الفرعية على Railway بدون فصل عند التحديث',
    owner: true,
    async run({ sock, sender, reply, react }) {
      const token = exportSubBotSessionsToken();
      if (!token) {
        return reply('ℹ️ لا توجد جلسات بوتات فرعية مسجلة حالياً لتثبيتها.');
      }
      await react('🔐');
      await sock.sendMessage(sender, {
        text: `🔐 *كود تثبيت جميع البوتات الفرعية (SUBBOT_SESSIONS):*\n\nأضف متغير بيئة في Railway باسم \`SUBBOT_SESSIONS\` وضع فيه الكود التالي في الرسالة القادمة:`
      }).catch(() => {});
      await sock.sendMessage(sender, { text: token }).catch(() => {});
      return reply('✅ تم إرسال كود `SUBBOT_SESSIONS` في الخاص! ضعه في Variables على Railway ولن تخرج البوتات الفرعية بعد أي تحديث.');
    },
  },

  // 6. إعادة تشغيل واستعادة البوتات الفرعية فوراً
  {
    name: 'تشغيل_الفرعيات',
    aliases: ['استعادة_الفرعيات', 'reload_subbots'],
    desc: 'إعادة تشغيل واستعادة كافة البوتات الفرعية المحفوظة فوراً',
    owner: true,
    async run({ reply, react }) {
      await react('🔄');
      await reloadExistingSubBots();
      return reply(`🔄 تم فحص وإعادة تشغيل البوتات الفرعية المحفوظة! اكتب *.البوتات_الفرعية* لمتابعة الحالة.`);
    },
  },

  // 7. قصر رد البوت (أو البوت الفرعي) على الرقم المنصَّب فقط
  {
    name: 'انا_بس',
    aliases: ['رد_علي_فقط', 'خاص_بي', 'selfonly'],
    desc: 'جعل البوت يرد على الرقم المنصَّب فقط ويتجاهل الجميع (تشغيل/ايقاف)',
    usage: ['.انا_بس', '.انا_بس ايقاف'],
    async run({ sock, m, sender, args, isOwner, reply, react }) {
      const myBotNum = numOf(sock.user?.id || sock.authState?.creds?.me?.id || '');
      const senderNum = numOf(sender);
      const isBotSelf = Boolean(m.key.fromMe || (myBotNum && senderNum === myBotNum));
      if (!isBotSelf && !isOwner) {
        return reply('⛔ هذا الأمر مخصص لصاحب الرقم المنصَّب فقط.');
      }

      db.settings.botReplyMode ??= {};
      const act = (args[0] || '').toLowerCase();
      const cur = db.settings.botReplyMode[myBotNum] || 'all';
      const enable = ['ايقاف', 'إيقاف', 'off', 'لا'].includes(act)
        ? false
        : (['تشغيل', 'on', 'تفعيل'].includes(act) ? true : cur !== 'self');

      db.settings.botReplyMode[myBotNum] = enable ? 'self' : 'all';
      save();
      await react(enable ? '🔒' : '🌍');
      return reply(
        enable
          ? `🔒 *تم تفعيل وضع (أنا فقط) للرقم +${myBotNum}!*\nلن يرد البوت الآن إلا عليك أنت فقط في الخاص والجروبات.`
          : `🌍 *تم إيقاف وضع (أنا فقط) للرقم +${myBotNum}!*\nعاد البوت للرد على الجميع بشكل طبيعي.`
      );
    },
  },

  // 8. قصر رد البوت (أو البوت الفرعي) على المشرفين فقط في الجروبات
  {
    name: 'رد_المشرفين',
    aliases: ['للمشرفين_فقط', 'وضع_المشرفين', 'adminonly'],
    desc: 'جعل البوت يرد على مشرفي الجروب وصاحب الرقم فقط (تشغيل/ايقاف)',
    usage: ['.رد_المشرفين', '.رد_المشرفين ايقاف'],
    async run({ sock, m, sender, args, isOwner, reply, react }) {
      const myBotNum = numOf(sock.user?.id || sock.authState?.creds?.me?.id || '');
      const senderNum = numOf(sender);
      const isBotSelf = Boolean(m.key.fromMe || (myBotNum && senderNum === myBotNum));
      if (!isBotSelf && !isOwner) {
        return reply('⛔ هذا الأمر مخصص لصاحب الرقم المنصَّب فقط.');
      }

      db.settings.botReplyMode ??= {};
      const act = (args[0] || '').toLowerCase();
      const cur = db.settings.botReplyMode[myBotNum] || 'all';
      const enable = ['ايقاف', 'إيقاف', 'off', 'لا'].includes(act)
        ? false
        : (['تشغيل', 'on', 'تفعيل'].includes(act) ? true : cur !== 'admins');

      db.settings.botReplyMode[myBotNum] = enable ? 'admins' : 'all';
      save();
      await react(enable ? '🛡️' : '🌍');
      return reply(
        enable
          ? `🛡️ *تم تفعيل وضع (المشرفين فقط) للرقم +${myBotNum}!*\nسيرد البوت في الجروبات على المشرفين وعليك أنت فقط.`
          : `🌍 *تم إيقاف وضع (المشرفين فقط) للرقم +${myBotNum}!*\nعاد البوت للرد على الجميع بشكل طبيعي.`
      );
    },
  },

  // 9. إرجاع الرد للجميع أو معرفة الوضع الحالي
  {
    name: 'رد_للجميع',
    aliases: ['وضع_الرد', 'حالة_الرد', 'رد_الكل'],
    desc: 'إرجاع البوت للرد على الجميع أو عرض وضع الرد الحالي للرقم المنصَّب',
    usage: ['.رد_للجميع', '.وضع_الرد'],
    async run({ sock, m, sender, cmd, args, isOwner, reply, react }) {
      const myBotNum = numOf(sock.user?.id || sock.authState?.creds?.me?.id || '');
      const senderNum = numOf(sender);
      const isBotSelf = Boolean(m.key.fromMe || (myBotNum && senderNum === myBotNum));
      if (!isBotSelf && !isOwner) {
        return reply('⛔ هذا الأمر مخصص لصاحب الرقم المنصَّب فقط.');
      }

      db.settings.botReplyMode ??= {};
      const usedName = m?.body?.slice(1)?.trim()?.split(/\s+/)[0] || cmd?.name || '';
      const arg0 = (args[0] || '').toLowerCase();
      const isStatusOnly = ['وضع_الرد', 'حالة_الرد'].includes(usedName) && !['عام', 'الجميع', 'all'].includes(arg0);

      if (isStatusOnly) {
        const mode = db.settings.botReplyMode[myBotNum] || 'all';
        const label = mode === 'self' ? '🔒 أنا فقط' : (mode === 'admins' ? '🛡️ المشرفين فقط' : '🌍 الجميع');
        return reply(`📡 *وضع الرد الحالي للرقم +${myBotNum}:* ${label}\n\nللتغيير:\n▫️ *.انا_بس*\n▫️ *.رد_المشرفين*\n▫️ *.رد_للجميع*`);
      }

      db.settings.botReplyMode[myBotNum] = 'all';
      save();
      await react('🌍');
      return reply(`🌍 *تم تفعيل الرد للجميع للرقم +${myBotNum}!*`);
    },
  },
];
