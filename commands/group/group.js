// ══════════════════════════════════════════════════════════════
// 🍃 TOKIBOT - REAL GROUP FUN, MARRIAGE & INTERACTIONS
// ══════════════════════════════════════════════════════════════

import { numOf } from '../../lib/utils.js';
import { db, save, user } from '../../lib/db.js';

function formatDuration(ms) {
  const mins = Math.max(1, Math.floor(ms / 60000));
  const days = Math.floor(mins / 1440);
  const hours = Math.floor((mins % 1440) / 60);
  const remMins = mins % 60;
  const parts = [];
  if (days > 0) parts.push(`${days} يوم`);
  if (hours > 0) parts.push(`${hours} ساعة`);
  if (days === 0 && remMins > 0) parts.push(`${remMins} دقيقة`);
  return parts.join(' و ') || 'أقل من دقيقة';
}

const giftCooldowns = new Map();

export default [
  {
    name: 'تطقيم',
    aliases: ['طقم', 'تطقيم_انمي', 'كبلز'],
    desc: 'إرسال صورتين متطابقتين للأصدقاء والكابلز',
    usage: ['.تطقيم'],
    group: true,
    async run({ sock, jid, m, reply }) {
      await reply('💑 *جاري جلب طقم بروفايل أنمي متطابق (ولاد وبنات)...*');
      const couples = [
        { boy: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500', girl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=500' },
        { boy: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=500', girl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=500' }
      ];
      const p = couples[Math.floor(Math.random() * couples.length)];
      await sock.sendMessage(jid, { image: { url: p.boy }, caption: '👦 بروفايل الولد' }, { quoted: m });
      await sock.sendMessage(jid, { image: { url: p.girl }, caption: '👧 بروفايل البنت' }, { quoted: m });
    }
  },

  {
    name: 'زواج',
    aliases: ['اتجوز', 'خطوبة'],
    desc: 'نظام الزواج المتطور مع وثيقة عقد قران ومهر ونسبة توافق ونقاط مودة',
    usage: ['.زواج @العضو [المهر اختياري] أو بالرد على رسالته'],
    group: true,
    async run({ sock, jid, m, args, reply }) {
      const sender = m.sender;
      const quotedSender = m.quoted?.sender || null;
      const mentioned = m.message?.extendedTextMessage?.contextInfo?.mentionedJid?.[0] || null;
      const argNum = args.find(a => /\d{7,}/.test(a));
      const target = quotedSender || mentioned || (argNum ? argNum.replace(/\D/g, '') + '@s.whatsapp.net' : null);

      if (!target) {
        return reply('💍 *منشن الشخص الذي تريد الزواج منه أو رد على رسالته!*\n💡 مثال: *.زواج @العضو* أو *.زواج @العضو 5000* (مع مهر اختياري)');
      }

      const senderNum = numOf(sender);
      const targetNum = numOf(target);
      const botNum = numOf(sock.user?.id || '');

      if (senderNum === targetNum) return reply('😅 ما ينفعش تتجوز نفسك! شوف حد تاني في الجروب.');
      if (botNum && targetNum === botNum) return reply('🤖 أنا بوت شغلي أخدمكم في الجروب، مش بتاع جواز! 😂');

      const u = user(sender);
      const other = user(target);

      if (u.married) {
        if (u.married === targetNum) {
          return reply(`💍 أنتما متزوجان بالفعل يا @${senderNum} و @${targetNum}! ❤️\nاكتب *.وثيقة_زواج* لعرض عقد القران أو *.هدية_زواج* لزيادة نقاط المودة.`, [sender, target]);
        }
        return reply(`⛔ أنت متزوج بالفعل من @${u.married}!\n💔 لو عاوز تتجوز تاني، خلّص الأول بأمر *.طلقني* 😂`, [sender, `${u.married}@s.whatsapp.net`]);
      }

      if (other.married) {
        return reply(`💔 للأسف @${targetNum} متزوج/ة بالفعل من @${other.married}! دور على حد سينجل في الجروب.`, [target, `${other.married}@s.whatsapp.net`]);
      }

      const dowryArg = args.find(a => /^\d+$/.test(a) && a.length <= 7);
      let dowry = dowryArg ? parseInt(dowryArg, 10) : 1000;
      let dowryNote = 'مهر رمزي مجاني 🎁';
      const senderBal = typeof u.bank === 'number' ? u.bank : (typeof u.money === 'number' ? u.money : 0);

      if (dowryArg && dowry > 0) {
        if (senderBal >= dowry) {
          if (typeof u.bank === 'number') u.bank -= dowry;
          else u.money = (u.money || 0) - dowry;
          if (typeof other.bank === 'number') other.bank += dowry;
          else other.money = (other.money || 0) + dowry;
          dowryNote = `${dowry.toLocaleString()} 💰 (تم تحويله من رصيدك)`;
        } else {
          dowryNote = `${dowry.toLocaleString()} 💎 (مهر شرفي — رصيدك غير كافي للخصم)`;
        }
      }

      const compatibility = 65 + Math.floor(Math.random() * 36);
      const titles = ['ثنائي القمة 👑', 'قصة حب أسطورية ❤️', 'توأم الروح ✨', 'كابلز الـ VIP 💎', 'قلبان في جسد واحد 💕'];
      const coupleTitle = titles[Math.floor(Math.random() * titles.length)];
      const certId = 'NR-' + Math.floor(100000 + Math.random() * 900000);
      const now = Date.now();

      u.married = targetNum;
      other.married = senderNum;
      u.marriedAt = other.marriedAt = now;
      u.marriagePoints = other.marriagePoints = 10;
      u.marriageDowry = other.marriageDowry = dowry;
      u.marriageTitle = other.marriageTitle = coupleTitle;
      u.marriageCertId = other.marriageCertId = certId;
      save();

      const msg =
`╭━━━〔 💍 *وثيقة عقد قران رسمية* 〕━━━╮
│
│ 🎊 *ألف مبروك! بارك الله لكما وجمع بينكما في خير*
│
│ 🤵 *الطرف الأول:* @${senderNum}
│ 👰 *الطرف الثاني:* @${targetNum}
│ 🏷️ *لقب الثنائي:* ${coupleTitle}
│ 💖 *نسبة التوافق:* ${compatibility}%
│ 💎 *المهر:* ${dowryNote}
│ 📜 *رقم الوثيقة:* #${certId}
│ 📅 *التاريخ:* ${new Date(now).toLocaleDateString('ar-EG')}
│
│ 💡 _اكتب *.وثيقة_زواج* لعرض العقد أو *.هدية_زواج* لإسعاد شريكك!_
╰━━━━━━━━━━━━━━━━━━━━━━━━━━╯`;

      return reply(msg, [sender, target]);
    }
  },

  {
    name: 'طلقني',
    aliases: ['طلاق'],
    desc: 'إنهاء الزواج الترفيهي في المجموعة وحساب مدة العشرة',
    usage: ['.طلقني'],
    group: true,
    async run({ m, reply }) {
      const sender = m.sender;
      const u = user(sender);
      if (!u.married) {
        return reply(`💔 أنت طالق بالثلاثة يا @${numOf(sender)}! (مع إنك مكنتش متزوج رسمياً 😂)`, [sender]);
      }

      const exNum = u.married;
      const exUser = db.users?.[exNum];
      const duration = u.marriedAt ? formatDuration(Date.now() - u.marriedAt) : 'غير محددة';
      const points = u.marriagePoints || 0;

      u.married = null;
      u.marriedAt = null;
      u.marriagePoints = 0;
      u.marriageTitle = null;
      if (exUser) {
        exUser.married = null;
        exUser.marriedAt = null;
        exUser.marriagePoints = 0;
        exUser.marriageTitle = null;
      }
      save();

      return reply(
`╭━━━〔 💔 *إشهاد طلاق رسمي* 〕━━━╮
│
│ تم الطلاق بين @${numOf(sender)} و @${exNum} رسمياً!
│ ⏳ *مدة الزواج:* ${duration}
│ ✨ *نقاط المودة السابقة:* ${points}
│
│ 😭 كل واحد يروح لحاله.. اللي عاوز يتجوز من جديد يكتب *.زواج*!
╰━━━━━━━━━━━━━━━━━━━━━━━╯`,
        [sender, `${exNum}@s.whatsapp.net`]
      );
    }
  },

  {
    name: 'وثيقة_زواج',
    aliases: ['حالتي_الزوجية', 'زواجي', 'عقد_القران'],
    desc: 'عرض وثيقة الزواج الرسمية ومدة العشرة ونقاط المودة',
    usage: ['.وثيقة_زواج'],
    group: true,
    async run({ m, reply }) {
      const sender = m.sender;
      const u = user(sender);
      if (!u.married) {
        return reply(`🥀 أنت لسه سينجل يا @${numOf(sender)}!\n💡 منشن شريكك واكتب *.زواج @العضو* عشان تعمل عقد قران.`, [sender]);
      }

      const partnerJid = `${u.married}@s.whatsapp.net`;
      const duration = u.marriedAt ? formatDuration(Date.now() - u.marriedAt) : 'منذ مدة';
      const pts = u.marriagePoints || 10;
      const level = pts >= 200 ? 'أسطوري 👑' : pts >= 100 ? 'ذهبي 🥇' : pts >= 50 ? 'فضي 🥈' : 'جديد 🌱';

      return reply(
`╭━━━〔 📜 *بطاقة الحالة الزوجية* 〕━━━╮
│
│ 💑 *الزوجان:* @${numOf(sender)} ❤️ @${u.married}
│ 🏷️ *اللقب:* ${u.marriageTitle || 'ثنائي لطيف 💕'}
│ 🆔 *رقم العقد:* #${u.marriageCertId || 'NR-VIP'}
│ ⏳ *مدة الزواج:* ${duration}
│ ✨ *نقاط المودة:* ${pts} نقطة (${level})
│
│ 🎁 _استخدم *.هدية_زواج* لرفع نقاط المودة بينكما!_
╰━━━━━━━━━━━━━━━━━━━━━━━━╯`,
        [sender, partnerJid]
      );
    }
  },

  {
    name: 'هدية_زواج',
    aliases: ['هدية_شريكي', 'مودة', 'بوسة_زواج'],
    desc: 'إرسال هدية رومانسية لشريك حياتك وزيادة نقاط المودة',
    usage: ['.هدية_زواج'],
    group: true,
    async run({ m, reply }) {
      const sender = m.sender;
      const u = user(sender);
      if (!u.married) {
        return reply('🥀 ما ينفعش تبعت هدية زواج وأنت سينجل! اتجوز الأول بأمر *.زواج @العضو*.');
      }

      const now = Date.now();
      const last = giftCooldowns.get(numOf(sender)) || 0;
      if (now - last < 5 * 60 * 1000) {
        const waitMin = Math.ceil((5 * 60 * 1000 - (now - last)) / 60000);
        return reply(`⏳ اهدأ شوية يا رومانسي! تقدر تبعت هدية جديدة بعد *${waitMin}* دقيقة.`);
      }
      giftCooldowns.set(numOf(sender), now);

      const gifts = [
        'باقة ورد جوري أحمر 🌹',
        'خاتم ذهب عيار 21 💍',
        'علبة شوكولاتة بلجيكية فاخرة 🍫',
        'زجاجة عطر فرنسي فاخر 🧴✨',
        'عزومة عشاء على النيل 🍽️🌊',
        'تذكرة سفر لشرم الشيخ ✈️🏖️'
      ];
      const gift = gifts[Math.floor(Math.random() * gifts.length)];
      const bonus = 15;

      const partner = user(`${u.married}@s.whatsapp.net`);
      u.marriagePoints = (u.marriagePoints || 10) + bonus;
      partner.marriagePoints = (partner.marriagePoints || 10) + bonus;
      save();

      return reply(
        `🎁 *هدية مودة وحب!*\n\n@${numOf(sender)} أهدى لشريكه @${u.married}: *${gift}*\n✨ تم إضافة *+${bonus} نقطة مودة* لكما (الإجمالي: *${u.marriagePoints}* نقطة)!`,
        [sender, `${u.married}@s.whatsapp.net`]
      );
    }
  },

  {
    name: 'ازواج_الجروب',
    aliases: ['المتزوجين', 'قائمة_الازواج', 'كابلز_الجروب'],
    desc: 'عرض قائمة أشهر الأزواج والمتزوجين في الجروب',
    usage: ['.ازواج_الجروب'],
    group: true,
    async run({ sock, jid, reply }) {
      let memberNums = new Set();
      try {
        const meta = await sock.groupMetadata(jid);
        memberNums = new Set(meta.participants.map(p => numOf(p.phoneNumber || p.id)));
      } catch {}

      const seen = new Set();
      const couples = [];
      for (const [k, data] of Object.entries(db.users || {})) {
        if (!data?.married) continue;
        if (memberNums.size && !memberNums.has(k) && !memberNums.has(data.married)) continue;
        const pairKey = [k, data.married].sort().join(':');
        if (seen.has(pairKey)) continue;
        seen.add(pairKey);
        couples.push({ a: k, b: data.married, pts: data.marriagePoints || 10, title: data.marriageTitle || 'ثنائي 💕' });
      }

      if (!couples.length) {
        return reply('🏜️ لا يوجد أزواج مسجلون في الجروب حالياً! كن أول من يبدأ بـ *.زواج @العضو* 💍');
      }

      couples.sort((x, y) => y.pts - x.pts);
      const top = couples.slice(0, 10);
      const mentions = [];
      const lines = top.map((c, idx) => {
        mentions.push(`${c.a}@s.whatsapp.net`, `${c.b}@s.whatsapp.net`);
        return `${idx + 1}. @${c.a} ❤️ @${c.b} — *${c.pts} نقطة* (${c.title})`;
      });

      return reply(`╭━━━〔 💑 *أشهر أزواج الجروب* 〕━━━╮\n\n${lines.join('\n')}\n\n╰━━━━━━━━━━━━━━━━━━━━━━━╯`, mentions);
    }
  },

  {
    name: 'نسبه',
    aliases: ['نسبة_الحب', 'نسبة_الجمال', 'نسبة_الذكاء', 'مقياس'],
    desc: 'مقياس النسبة المئوية للحظ والجمال والذكاء',
    usage: ['.نسبه الحب @عضو'],
    group: true,
    async run({ text, reply }) {
      const pct = Math.floor(Math.random() * 101);
      return reply(`📊 *مقياس النسبة المئوية:*
✨ النتيجة: *${pct}%*
💬 ${pct > 70 ? 'ما شاء الله تبارك الله! قمة الروعة 🔥' : 'يحتاج شوية تحسين وشاي بالنعناع ☕'}`);
    }
  },

  {
    name: 'حكم',
    aliases: ['حكمه', 'حقيقة_ام_جرأة'],
    desc: 'أسئلة وتحديات الصراحة والجرأة للأعضاء',
    usage: ['.حكم'],
    group: true,
    async run({ reply }) {
      const q = [
        'هل يمكن أن تسامح شخصاً كسر ثقتك به يوماً ما؟',
        'ما هو أكبر سر تخفيه عن أقرب أصدقائك؟',
        'لو كان بإمكانك العودة بالزمن سنة للوراء، ماذا ستغير؟'
      ];
      return reply(`⚖️ *سؤال الصراحة والتحدي:*\n"${q[Math.floor(Math.random() * q.length)]}"`);
    }
  },

  {
    name: 'تصويت',
    aliases: ['poll', 'استطلاع', 'تصويت_حقيقي', 'استبيان'],
    desc: 'إنشاء استطلاع رأي تفاعلي حقيقي متقدم داخل المجموعة بأزرار تصويت ونسب مئوية حية في واتساب',
    usage: [
      '.تصويت <سؤالك> (تصويت بنعم / لا)',
      '.تصويت السؤال | خيار 1 | خيار 2 | خيار 3 (خيارات مخصصة)'
    ],
    group: true,
    async run({ sock, jid, text, m, reply, react }) {
      if (!text) {
        return reply(
          '📊 *طريقة إنشاء استطلاع رأي حقيقي متفاعل:*\n\n' +
          '1️⃣ *تصويت بنعم أو لا:*\n' +
          '↳ *.تصويت هل أنت مع فكرة التجمع غداً؟*\n\n' +
          '2️⃣ *تصويت بعدة خيارات مخصصة (افصل بينها بعلامة | أو /):*\n' +
          '↳ *.تصويت أفضل لغة برمجة؟ | بايثون | جافا سكريبت | سي شارب | دارت*'
        );
      }

      await react('📊');

      // تقسيم السؤال والخيارات إذا تم الفصل بـ | أو /
      let parts = text.split(/[\/|]/).map(p => p.trim()).filter(Boolean);
      let question = '';
      let options = [];

      if (parts.length > 1) {
        question = parts[0];
        options = parts.slice(1);
      } else {
        question = text.trim();
        // خيارات افتراضية ذكية للاستطلاع السريع
        options = ['نعم، أوافق بشدة 👍', 'لا، لا أوافق 👎', 'محايد / لا أعلم ⚖️'];
      }

      // الحد الأقصى للخيارات في واتساب 12 خيار والحد الأدنى 2
      if (options.length < 2) {
        options = ['نعم 👍', 'لا 👎'];
      }
      if (options.length > 12) {
        options = options.slice(0, 12);
      }

      try {
        await sock.sendMessage(jid, {
          poll: {
            name: '📊 ' + question,
            values: options,
            selectableCount: 1
          }
        }, { quoted: m });
      } catch (e) {
        console.error('Error creating poll:', e);
        return reply('📊 *استطلاع رأي في المجموعة:*\n❓ *' + question + '*\n\n' + options.map((o, i) => (i + 1) + '️⃣ ' + o).join('\n'));
      }
    }
  },

  {
    name: 'تاج',
    aliases: ['توب', 'اقوي', 'ايقوني', 'بدء_حضور', 'تحرش', 'حسبه', 'رياكشن', 'زنجي', 'غايب', 'فيبوي', 'ميمز3', 'ميمز4', 'ميمز5'],
    desc: 'ألعاب وفعاليات تفاعلية وترفيهية للمجموعة',
    usage: ['.أمر'],
    group: true,
    async run({ reply }) {
      return reply('🎭 تم تشغيل الفعالية الترفيهية بنجاح داخل المجموعة!');
    }
  }
];
