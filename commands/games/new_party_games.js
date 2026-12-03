// ══════════════════════════════════════════════════════════════
// 🎮 NO & NO - NEW PARTY GAMES (TYPING, BUS COMPLETE, MAFIA)
// ══════════════════════════════════════════════════════════════

import { games } from '../../lib/state.js';
import { db, user, save } from '../../lib/db.js';
import { money, numOf, randInt } from '../../lib/utils.js';

const TYPING_SENTENCES = [
  'البرمجة فن وتحويل الأفكار إلى واقع رقمي',
  'القوة الحقيقية في الصبر والاستمرار على الهدف',
  'أهلا بكم في أقوى بوت ذكاء اصطناعي في الشرق الأوسط',
  'السرعة والدقة هما سر الفوز في تحدي الكتابة',
  'مصر أم الدنيا وشعبها دايما في القمة'
];

const BUS_LETTERS = ['أ', 'ب', 'ت', 'ج', 'ح', 'خ', 'د', 'ر', 'س', 'ش', 'ع', 'ف', 'ق', 'ك', 'ل', 'م', 'ن', 'هـ', 'و', 'ي'];
const mafiaRooms = new Map();

export default [
  {
    name: 'تحدي_الكتابة',
    aliases: ['سرعة_الكتابة', 'typing'],
    desc: 'لعبة سرعة الكتابة: أسرع عضو يكتب الجملة صح بدون أخطاء يكسب فلوس في البنك',
    usage: ['.تحدي_الكتابة'],
    group: true,
    async run({ jid, reply }) {
      const sentence = TYPING_SENTENCES[Math.floor(Math.random() * TYPING_SENTENCES.length)];
      games.set(jid, {
        type: 'typing',
        sentence,
        startedAt: Date.now(),
        until: Date.now() + 45000
      });
      return reply(`┏━━━〔 ⌨️ *تحدي سرعة الكتابة!* 〕━━━┓\n┃\n┃ ⚡ أسرع واحد يكتب الجملة التالية بالضبط خلال 45 ثانية يكسب *150-250 💵*:\n┃\n┃ 📌 *${sentence}*\n┃\n┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛`);
    }
  },

  {
    name: 'اتوبيس_كومبليت',
    aliases: ['اتوبيس', 'buscomplete'],
    desc: 'بدء لعبة أتوبيس كومبليت (إنسان، حيوان، نبات، جماد، بلاد) بحرف عشوائي',
    usage: ['.اتوبيس_كومبليت'],
    group: true,
    async run({ jid, reply }) {
      const letter = BUS_LETTERS[Math.floor(Math.random() * BUS_LETTERS.length)];
      games.set(jid, {
        type: 'bus',
        letter: letter.replace('ـ', ''),
        until: Date.now() + 90000
      });
      return reply(`┏━━━〔 🚌 *أتوبيس كومبليت!* 〕━━━┓\n┃\n┃ 🔤 الحرف المطلوب: *[ ${letter} ]*\n┃ ⏱️ المدة: 90 ثانية\n┃\n┃ 💡 أرسل إجابتك بالأمر:\n┃ \`.اجابة_اتوبيس إنسان | حيوان | نبات | جماد | بلاد\`\n┃\n┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛`);
    }
  },

  {
    name: 'اجابة_اتوبيس',
    aliases: ['اتوبيس_اجابة'],
    desc: 'إرسال إجابة لعبة أتوبيس كومبليت والحصول على الجائزة فوراً',
    usage: ['.اجابة_اتوبيس أحمد | أسد | أرز | أباجورة | ألمانيا'],
    group: true,
    async run({ jid, text, sender, u, reply }) {
      const g = games.get(jid);
      if (!g || g.type !== 'bus' || g.until < Date.now()) {
        return reply('⚠️ لا توجد جولة أتوبيس كومبليت نشطة! ابدأ جولة بـ `.اتوبيس_كومبليت`.');
      }
      const parts = (text || '').split(/[|،,]/).map(s => s.trim()).filter(Boolean);
      if (parts.length < 5) {
        return reply(`❌ يجب كتابة 5 كلمات مفصولة بـ \`|\` (إنسان | حيوان | نبات | جماد | بلاد) تبدأ بحرف *${g.letter}*!`);
      }
      const normFirst = s => s[0]?.replace(/[أإآ]/g, 'ا') || '';
      const targetL = g.letter.replace(/[أإآ]/g, 'ا');
      const allMatch = parts.slice(0, 5).every(w => normFirst(w) === targetL);
      if (!allMatch) {
        return reply(`❌ تأكد أن الـ 5 كلمات كلها تبدأ بحرف *${g.letter}*!`);
      }
      games.delete(jid);
      const prize = randInt(200, 350);
      u.money = (u.money || 0) + prize;
      save();
      return reply(`🎉 *أتوبيس كومبليت!* فاز @${numOf(sender)} بالجولة!\n💰 الجائزة: *+${money(prize)}* 💵`, [sender]);
    }
  },

  {
    name: 'مافيا',
    aliases: ['لعبة_مافيا', 'mafia'],
    desc: 'فتح غرفة لعبة المافيا في المجموعة (المافيا، الدكتور، والمواطنون)',
    usage: ['.مافيا'],
    group: true,
    async run({ jid, sender, reply }) {
      mafiaRooms.set(jid, {
        host: sender,
        players: [sender],
        started: false,
        phase: 'lobby',
        roles: {},
        alive: new Set(),
        nightKill: null,
        nightHeal: null,
        votes: new Map()
      });
      return reply(`┏━━━〔 🕵️ *تم فتح غرفة المافيا!* 〕━━━┓\n┃ 👑 المضيف: @${numOf(sender)}\n┃\n┃ ➕ للانضمام اكتب: \`.انضمام_مافيا\`\n┃ ▶️ لبدء اللعبة (4 لاعبين فأكثر): \`.ابدأ_مافيا\`\n┗━━━━━━━━━━━━━━━━━━━━━━━━━━┛`, [sender]);
    }
  },

  {
    name: 'انضمام_مافيا',
    aliases: ['دخول_مافيا'],
    desc: 'الانضمام إلى غرفة المافيا المفتوحة في المجموعة',
    usage: ['.انضمام_مافيا'],
    group: true,
    async run({ jid, sender, reply }) {
      const room = mafiaRooms.get(jid);
      if (!room || room.started) return reply('⚠️ لا توجد غرفة مافيا مفتوحة حالياً. افتح واحدة بـ `.مافيا`.');
      if (room.players.includes(sender)) return reply('✅ أنت منضم بالفعل في الغرفة.');
      room.players.push(sender);
      return reply(`✅ انضم @${numOf(sender)}! إجمالي اللاعبين الآن: *${room.players.length}*`, [sender]);
    }
  },

  {
    name: 'ابدأ_مافيا',
    aliases: ['بدء_مافيا'],
    desc: 'بدء لعبة المافيا وتوزيع الأدوار سراً على اللاعبين في الخاص',
    usage: ['.ابدأ_مافيا'],
    group: true,
    async run({ sock, jid, reply }) {
      const room = mafiaRooms.get(jid);
      if (!room) return reply('⚠️ افتح غرفة أولاً بـ `.مافيا`.');
      if (room.players.length < 4) return reply(`⚠️ يجب وجود 4 لاعبين على الأقل (الحالي: ${room.players.length}).`);
      room.started = true;
      room.phase = 'night';
      const shuffled = [...room.players].sort(() => Math.random() - 0.5);
      room.roles[shuffled[0]] = 'مافيا 🔪';
      room.roles[shuffled[1]] = 'دكتور 🩺';
      for (let i = 2; i < shuffled.length; i++) room.roles[shuffled[i]] = 'مواطن 🧑';
      shuffled.forEach(p => room.alive.add(p));

      for (const p of shuffled) {
        await sock.sendMessage(p, { text: `🎭 *دورك السري في لعبة المافيا:*\nأنت: *${room.roles[p]}*\n\n${room.roles[p].includes('مافيا') ? '🔪 أرسل في الخاص: `.قتل_مافيا @الرقم`' : room.roles[p].includes('دكتور') ? '🩺 أرسل في الخاص: `.حماية_مافيا @الرقم`' : '🧑 حاول كشف المافيا في تصويت الجروب!'}` }).catch(() => {});
      }
      return reply(`🌙 *بدأت لعبة المافيا وتم إرسال الأدوار سراً في الخاص!*\n🔪 المافيا يختار ضحية بـ \`.قتل_مافيا\` والدكتور يحمي بـ \`.حماية_مافيا\`، ثم التصويت في الجروب بـ \`.تصويت_مافيا @عضو\`.`);
    }
  },

  {
    name: 'قتل_مافيا',
    aliases: ['مافيا_قتل'],
    desc: 'اختيار ضحية الليل (خاص بالمافيا)',
    usage: ['.قتل_مافيا @العضو'],
    async run({ sender, target, reply }) {
      const room = [...mafiaRooms.values()].find(r => r.started && r.roles[sender]?.includes('مافيا'));
      if (!room) return reply('❌ لست في دور المافيا حالياً.');
      if (!target) return reply('↩️ منشن أو اكتب رقم اللاعب المراد استهدافه.');
      room.nightKill = numOf(target);
      return reply(`🔪 تم تحديد الهدف: *${room.nightKill}*.`);
    }
  },

  {
    name: 'حماية_مافيا',
    aliases: ['مافيا_حماية'],
    desc: 'اختيار لاعب لحمايته ليلاً (خاص بالدكتور)',
    usage: ['.حماية_مافيا @العضو'],
    async run({ sender, target, reply }) {
      const room = [...mafiaRooms.values()].find(r => r.started && r.roles[sender]?.includes('دكتور'));
      if (!room) return reply('❌ لست في دور الدكتور حالياً.');
      if (!target) return reply('↩️ منشن أو اكتب رقم اللاعب المراد حمايته.');
      room.nightHeal = numOf(target);
      return reply(`🩺 تم تفعيل الحماية الليلية على: *${room.nightHeal}*.`);
    }
  },

  {
    name: 'تصويت_مافيا',
    aliases: ['مافيا_تصويت'],
    desc: 'التصويت في المجموعة لإخراج المشتبه به في لعبة المافيا',
    usage: ['.تصويت_مافيا @عضو'],
    group: true,
    async run({ jid, sender, target, reply }) {
      const room = mafiaRooms.get(jid);
      if (!room || !room.started) return reply('⚠️ لا توجد لعبة مافيا نشطة.');
      if (!room.alive.has(sender)) return reply('👻 أنت خارج اللعبة!');
      if (!target) return reply('↩️ منشن العضو المراد التصويت ضده.');
      const tNum = numOf(target);
      room.votes.set(sender, tNum);

      // إعلان نتيجة الليل لو لم تُعلن
      let nightReport = '';
      if (room.nightKill) {
        if (room.nightKill === room.nightHeal) {
          nightReport = `🩺 *أنقذ الدكتور الضحية الليلة من المافيا!*\n`;
        } else {
          const dead = [...room.alive].find(p => numOf(p) === room.nightKill);
          if (dead) room.alive.delete(dead);
          nightReport = `💀 *تم اغتيال @${room.nightKill} الليلة!*\n`;
        }
        room.nightKill = null;
        room.nightHeal = null;
      }

      if (room.votes.size >= Math.ceil(room.alive.size / 2)) {
        const counts = {};
        for (const v of room.votes.values()) counts[v] = (counts[v] || 0) + 1;
        const ejectedNum = Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
        const ejectedJid = [...room.alive].find(p => numOf(p) === ejectedNum);
        const role = ejectedJid ? room.roles[ejectedJid] : 'مواطن';
        if (ejectedJid) room.alive.delete(ejectedJid);
        room.votes.clear();
        if (role?.includes('مافيا')) {
          mafiaRooms.delete(jid);
          return reply(`${nightReport}🎉 *تم إعدام المافيا (${ejectedNum}) بالتصويت! فاز المواطنون!* 🏆`);
        }
        return reply(`${nightReport}⚖️ تم طرد *${ejectedNum}* بالتصويت وكان دوره: *${role}*! تستمر اللعبة.`);
      }
      return reply(`${nightReport}🗳️ تم تسجيل صوتك ضد @${tNum} (${room.votes.size}/${Math.ceil(room.alive.size / 2)} للحسم).`, [target]);
    }
  }
];
