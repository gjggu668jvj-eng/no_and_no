// ══════════════════════════════════════════════════════════════
// ✨ NO & NO - LUXURY INTERACTIVE & UTILITY EXTRAS
// ══════════════════════════════════════════════════════════════

import { save, user } from '../../lib/db.js';
import { numOf } from '../../lib/utils.js';
import config from '../../config.js';
import { uniqueCommands } from '../../lib/loader.js';

const boxCooldowns = new Map();
const challengeCooldowns = new Map();

export default [
  {
    name: 'صندوق_المفاجآت',
    aliases: ['افتح_الصندوق', 'مفاجأة'],
    desc: 'فتح صندوق مفاجآت عشوائي للحصول على جوائز مالية أو ألقاب طريفة',
    usage: ['.صندوق_المفاجآت'],
    async run({ m, reply }) {
      const sender = m.sender;
      const u = user(sender);
      const key = numOf(sender);
      const now = Date.now();
      const last = boxCooldowns.get(key) || 0;
      if (now - last < 10 * 60 * 1000) {
        const wait = Math.ceil((10 * 60 * 1000 - (now - last)) / 60000);
        return reply(`⏳ الصندوق مقفول حالياً! ارجع افتحه بعد *${wait}* دقيقة.`);
      }
      boxCooldowns.set(key, now);

      const outcomes = [
        { type: 'cash', amount: 2500, text: '💎 كنز ذهبي! لقيت جوه الصندوق *2,500* كوينز وتمت إضافتهم لرصيدك!' },
        { type: 'cash', amount: 1000, text: '💰 حقيبة نقود! كسبت *1,000* كوينز في البنك!' },
        { type: 'cash', amount: 5000, text: '👑 الجائزة الكبرى! لقيت الماسة الملكية وكسبت *5,000* كوينز!' },
        { type: 'cash', amount: 300, text: '🪙 لقيت فكة بسيطة (*300* كوينز)، أحسن من مفيش 😂!' },
        { type: 'fun', amount: 0, text: '🦆 فتحت الصندوق طلعلك بطة بتقولك: "كواك!" — حظ أوفر المرة الجاية 😂' },
        { type: 'fun', amount: 150, text: '🍕 لقيت بيتزا سخنة ومعاها *150* كوينز هدية!' }
      ];
      const pick = outcomes[Math.floor(Math.random() * outcomes.length)];
      if (pick.amount > 0) {
        if (typeof u.bank === 'number') u.bank += pick.amount;
        else u.money = (u.money || 0) + pick.amount;
        save();
      }

      return reply(`🎁 *صندوق المفاجآت*\n\n@${key}: ${pick.text}`, [sender]);
    }
  },

  {
    name: 'منشن_عشوائي',
    aliases: ['اختار_عضو', 'قرعة_الجروب'],
    desc: 'اختيار عضو عشوائي من الجروب بالقرعة لأي سؤال أو تحدي',
    usage: ['.منشن_عشوائي مين هيعزمنا النهاردة؟'],
    group: true,
    async run({ sock, jid, text, reply }) {
      let participants = [];
      try {
        const meta = await sock.groupMetadata(jid);
        const botNum = numOf(sock.user?.id || '');
        participants = meta.participants
          .map(p => p.phoneNumber || p.id)
          .filter(id => id && numOf(id) !== botNum);
      } catch {}

      if (!participants.length) {
        return reply('❌ تعذر جلب أعضاء المجموعة حالياً.');
      }

      const chosen = participants[Math.floor(Math.random() * participants.length)];
      const reason = (text || '').trim();
      const header = reason ? `🎯 *السؤال / السبب:* ${reason}\n\n` : '';
      return reply(`🎲 *قرعة الجروب العشوائية!*\n\n${header}✨ الاختيار وقع على: @${numOf(chosen)} 👏`, [chosen]);
    }
  },

  {
    name: 'تحدي_اليوم',
    aliases: ['تحدي_سريع', 'مهمة_اليوم'],
    desc: 'تحدي سريع ممتع في الجروب مع مكافأة كوينز',
    usage: ['.تحدي_اليوم'],
    async run({ m, reply }) {
      const sender = m.sender;
      const key = numOf(sender);
      const now = Date.now();
      const last = challengeCooldowns.get(key) || 0;
      if (now - last < 5 * 60 * 1000) {
        const wait = Math.ceil((5 * 60 * 1000 - (now - last)) / 60000);
        return reply(`⏳ خدت تحدي قريب! استنى *${wait}* دقيقة للتحدي الجاي.`);
      }
      challengeCooldowns.set(key, now);

      const challenges = [
        'اكتب جملة كاملة في الجروب من غير ما تستخدم حرف (ا) 😂',
        'ابعت آخر إيموجي استخدمته وقول استخدمته في إيه!',
        'اعمل منشن لأكتر شخص بتثق فيه في الجروب وقوله كلمة حلوة ❤️',
        'اكتب اسم فيلمك المفضل من 3 كلمات بدون ما تقول اسمه صراحة 🎬',
        'اعترف بآخر أكلة أكلتها النهاردة بكل صراحة 🍔',
        'حط حالة أو رد على رسالة في الجروب بأول كلمة تيجي في بالك دلوقتي ⚡'
      ];
      const ch = challenges[Math.floor(Math.random() * challenges.length)];
      const reward = 250;
      const u = user(sender);
      if (typeof u.bank === 'number') u.bank += reward;
      else u.money = (u.money || 0) + reward;
      save();

      return reply(`🔥 *تحدي اليوم لـ @${key}:*\n\n📌 ${ch}\n\n💰 تم إضافة *+${reward} كوينز* مقدماً لتشجيعك!`, [sender]);
    }
  },

  {
    name: 'كشف_الشخصية',
    aliases: ['تحليل_شخصية', 'شخصيتي'],
    desc: 'تحليل شخصية ترفيهي بالذكاء والنسب المئوية للعضو أو الشخص الممنشن',
    usage: ['.كشف_الشخصية [@عضو]'],
    async run({ m, args, reply }) {
      const mentioned = m.message?.extendedTextMessage?.contextInfo?.mentionedJid?.[0] || null;
      const target = m.quoted?.sender || mentioned || (args[0] && /\d{7,}/.test(args[0]) ? args[0].replace(/\D/g, '') + '@s.whatsapp.net' : m.sender);
      const tNum = numOf(target);

      const rng = (min, max) => min + Math.floor(Math.random() * (max - min + 1));
      const iq = rng(60, 100);
      const charisma = rng(55, 100);
      const luck = rng(40, 100);
      const patience = rng(30, 100);
      const anger = rng(10, 95);
      const types = ['القائد الهادئ 🦁', 'العقل المدبر 🧠', 'نجم الجروب 🌟', 'الفنان المبدع 🎨', 'صاحب الدم الخفيف 😂'];
      const pType = types[Math.floor(Math.random() * types.length)];

      return reply(
`╭━━━〔 🔍 *بطاقة تحليل الشخصية* 〕━━━╮
│
│ 👤 *العضو:* @${tNum}
│ 🏷️ *النمط:* ${pType}
│
│ 🧠 *الذكاء:* ${iq}%
│ 😎 *الكاريزما:* ${charisma}%
│ 🍀 *الحظ:* ${luck}%
│ 🧘 *الصبر:* ${patience}%
│ 🔥 *العصبية:* ${anger}%
│
╰━━━━━━━━━━━━━━━━━━━━━━━━━━╯`,
        [target]
      );
    }
  },

  {
    name: 'ملاحظتي',
    aliases: ['نوتة', 'تدوين', 'مفكرتي'],
    desc: 'مفكرة شخصية لحفظ وعرض وحذف ملاحظاتك داخل البوت',
    usage: ['.ملاحظتي اضف <النص>', '.ملاحظتي', '.ملاحظتي مسح <الرقم|الكل>'],
    async run({ m, text, reply }) {
      const u = user(m.sender);
      u.notes ??= [];
      const raw = (text || '').trim();

      if (!raw) {
        if (!u.notes.length) {
          return reply('📒 *مفكرتك فارغة حالياً.*\n\n💡 لإضافة ملاحظة:\n*.ملاحظتي اضف شراء شاحن*\n💡 للحذف:\n*.ملاحظتي مسح 1* أو *.ملاحظتي مسح الكل*');
        }
        const list = u.notes.map((n, i) => `${i + 1}. ${n.text}`).join('\n');
        return reply(`📒 *ملاحظاتك الشخصية (${u.notes.length}):*\n\n${list}\n\n💡 _للحذف اكتب: .ملاحظتي مسح <الرقم>_`);
      }

      if (/^(اضف|أضف|add)\s+/i.test(raw)) {
        const noteText = raw.replace(/^(اضف|أضف|add)\s+/i, '').trim();
        if (!noteText) return reply('⚠️ اكتب نص الملاحظة بعد كلمة اضف.');
        if (u.notes.length >= 25) return reply('⚠️ وصلت للحد الأقصى (25 ملاحظة). امسح بعض الملاحظات القديمة أولاً.');
        u.notes.push({ text: noteText, at: Date.now() });
        save();
        return reply(`✅ تم حفظ الملاحظة رقم *#${u.notes.length}* بنجاح!`);
      }

      if (/^(مسح|حذف|del)\s*/i.test(raw)) {
        const arg = raw.replace(/^(مسح|حذف|del)\s*/i, '').trim();
        if (arg === 'الكل' || arg === 'all') {
          u.notes = [];
          save();
          return reply('🗑️ تم مسح جميع ملاحظاتك بنجاح.');
        }
        const idx = parseInt(arg, 10) - 1;
        if (Number.isNaN(idx) || idx < 0 || idx >= u.notes.length) {
          return reply('⚠️ حدد رقم ملاحظة صحيح للحذف، مثل: *.ملاحظتي مسح 1*');
        }
        const removed = u.notes.splice(idx, 1)[0];
        save();
        return reply(`🗑️ تم حذف الملاحظة: "${removed.text}"`);
      }

      // If user typed text directly without "اضف", save it directly!
      if (u.notes.length >= 25) return reply('⚠️ وصلت للحد الأقصى (25 ملاحظة).');
      u.notes.push({ text: raw, at: Date.now() });
      save();
      return reply(`✅ تم حفظ الملاحظة رقم *#${u.notes.length}* في مفكرتك!`);
    }
  },

  {
    name: 'نشر_البوت',
    aliases: ['مشاركة_البوت', 'ادعمني', 'share_bot', 'كارت_البوت'],
    desc: 'الحصول على كارت احترافي جاهز لنشر ومشاركة البوت مع أصدقائك والجروبات',
    usage: ['.نشر_البوت'],
    async run({ sock, reply }) {
      const botNum = numOf(sock.user?.id || config.botNumber || '');
      const total = uniqueCommands().filter(c => !c.owner && c.section !== 'owner').length;
      const webUrl = process.env.RAILWAY_PUBLIC_DOMAIN ? `https://${process.env.RAILWAY_PUBLIC_DOMAIN}` : '';

      const card =
`╭━━━〔 ⚡ *NO & NO BOT • QUANTUM 2030* ⚡ 〕━━━╮
│
│ 🤖 *أقوى بوت واتساب متكامل — مجاني ومفتوح للجميع!*
│ 📦 يضم أكثر من *${total}* أمر احترافي في كل المجالات:
│
│ 🧠 *ذكاء اصطناعي:* شات، توليد وتعديل صور، تلخيص، تفريغ صوت
│ 🎵 *تحميلات:* أغاني كاملة MP3، يوتيوب، تيك توك، انستا، فيسبوك
│ 🔊 *استيكرات صوتية:* استيكر بصوت، موجات صوتية، كارت سبوتيفاي
│ 📄 *أدوات ذكية:* فك ViewOnce وملفات Word، PDF، فحص روابط
│ 🛡️ *حماية الجروبات:* منع شتايم، قفل ليلي، سبام، تحليلات
│ 🎮 *ألعاب وبنك:* مافيا، أتوبيس كومبليت، شركات، زواج، تحديات
│ 🌐 *بوت فرعي خاص:* تقدر تنصّب البوت على رقمك بأمر *.تنصيب*
│
│ 🔗 *تواصل مع البوت مباشرة:*
│ ${botNum ? `https://wa.me/${botNum}?text=.اوامر` : 'اكتب .اوامر في أي جروب متواجد به البوت'}${webUrl ? `\n│ 🌐 *الموقع الرسمي:* ${webUrl}` : ''}${config.channelLink ? `\n│ 📢 *قناة التحديثات:* ${config.channelLink}` : ''}
╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯`;

      return reply(card);
    }
  },

  {
    name: 'دليل_البوت',
    aliases: ['شرح_البوت', 'ابدأ', 'start', 'guide'],
    desc: 'دليل سريع للمستخدمين الجدد للتعرف على أهم أوامر البوت',
    usage: ['.دليل_البوت'],
    async run({ reply }) {
      return reply(
`╭━━━〔 📖 *دليل الاستخدام السريع* 〕━━━╮
│
│ 👋 *أهلاً بك في NO & NO Bot!*
│
│ 1️⃣ *قائمة الأوامر:* اكتب *.اوامر* أو رقم القسم مثل *.1*
│ 2️⃣ *البحث السريع:* *.بحث <كلمة>* للوصول لأي أمر فوراً
│ 3️⃣ *تحميل أغاني:* *.اغنية_كاملة <اسم الأغنية>*
│ 4️⃣ *استيكر بصوت:* رد على فيديو بـ *.استيكر_صوتي*
│ 5️⃣ *فك العرض لمرة واحدة أو Word:* رد بـ *.فك*
│ 6️⃣ *الزواج والترفيه:* *.زواج @عضو* | *.مافيا* | *.صندوق_المفاجآت*
│ 7️⃣ *عمل بوت على رقمك:* *.تنصيب 2010xxxxxxxx*
│ 8️⃣ *الدعم والتواصل:* *.تذكرة <رسالتك للمطور>*
│
╰━━━━━━━━━━━━━━━━━━━━━━━━━━╯`
      );
    }
  }
];
