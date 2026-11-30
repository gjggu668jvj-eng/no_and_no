// ══════════════════════════════════════════════════════════════
// 🌌 NO & NO • QUANTUM 2030 NEXT-GEN SUITE
// ══════════════════════════════════════════════════════════════

import { queryCustomAI, PERSONAS } from '../../lib/no_ai_engine.js';
import { numOf, resolvePhone, money, getRank, bar } from '../../lib/utils.js';

export default [
  // 1. استشراف المستقبل وخارطة طريق 2030
  {
    name: 'توقعات_2030',
    aliases: ['مستقبل', 'خارطة_2030', 'future_2030'],
    desc: 'محرك استشراف المستقبل 2030 وبناء خطة استراتيجية ذكية لأي مجال أو مشروع',
    usage: ['.توقعات_2030 <اسم المجال أو المشروع أو الفكرة>'],
    async run({ jid, text, quotedText, reply, react }) {
      const q = (text || quotedText || '').trim();
      if (!q) {
        return reply(
          '╭━━━〔 🌌 *محرك استشراف 2030* 〕━━━╮\n' +
          '│\n' +
          '│ 💡 اكتب المجال أو الفكرة التي تريد استشراف\n' +
          '│    مستقبلها حتى عام 2030!\n' +
          '│\n' +
          '│ 📌 *أمثلة:*\n' +
          '│ ▪️ *.توقعات_2030 البرمجة والذكاء الاصطناعي*\n' +
          '│ ▪️ *.توقعات_2030 التجارة الإلكترونية*\n' +
          '│\n' +
          '╰━━━━━━━━━━━━━━━━━━━━━━━╯'
        );
      }

      await react('🔮');
      await reply('🔮 *جاري تشغيل المحاكاة الكمية واستشراف مسار 2030...* ⏳');

      try {
        const prompt = `بصفتك خبير استشراف تقني واقتصادي لعام 2030، قدم تحليلاً دقيقاً ومختصراً ومنظماً حول مستقبل "${q}" بحلول عام 2030 في 3 محاور واضحة: (1) التحولات الكبرى، (2) المهارات والأدوات المطلوبة، (3) خطة عمل فورية للبدء اليوم.`;
        const res = await queryCustomAI(jid, prompt, '2');
        const ans = res?.text || 'المستقبل يتجه نحو الأتمتة الكاملة والذكاء الهجين.';

        return reply(
          `╭━━━〔 🌌 *رؤية 2030 الاستراتيجية* 〕━━━╮\n` +
          `│ 🎯 *المحور:* ${q}\n` +
          `╰━━━━━━━━━━━━━━━━━━━━━━━╯\n\n` +
          `${ans}\n\n` +
          `✨ _NO & NO Quantum Foresight 2030_`
        );
      } catch (e) {
        return reply('❌ تعذر تشغيل المحاكاة: ' + e.message);
      }
    }
  },

  // 2. مجلس الذكاء الاصطناعي الثلاثي (AI Council 2030)
  {
    name: 'مجلس_الذكاء',
    aliases: ['مناظرة_ai', 'شورى_ai', 'council'],
    desc: 'طرح سؤال أو قرار على مجلس من 3 شخصيات ذكاء اصطناعي مختلفة للحصول على 3 وجهات نظر',
    usage: ['.مجلس_الذكاء <سؤالك أو قرارك>'],
    async run({ jid, text, quotedText, reply, react }) {
      const q = (text || quotedText || '').trim();
      if (!q) {
        return reply('💡 اكتب سؤالك أو الموضوع بعد الأمر ليتم عرضه على مجلس الذكاء الثلاثي:\n*.مجلس_الذكاء هل أتعلم تطوير الألعاب أم الأمن السيبراني؟*');
      }

      await react('🧠');
      await reply('⚡ *جاري انعقاد مجلس NO & NO للذكاء الثلاثي...* ⏳');

      try {
        const [r1, r2, r3] = await Promise.all([
          queryCustomAI(jid + '_c1', `أجب باختصار شديد (سطرين) بأسلوبك المصري الروش على: ${q}`, '1'),
          queryCustomAI(jid + '_c2', `أجب باختصار شديد (سطرين) كمهندس وخبير تقني على: ${q}`, '2'),
          queryCustomAI(jid + '_c3', `أجب باختصار شديد (سطرين) بحكمة وفلسفة عميقة على: ${q}`, '3')
        ]);

        const out =
          `╭━━━〔 🏛️ *مجلس الذكاء الثلاثي 2030* 〕━━━╮\n` +
          `│ ❓ *الموضوع:* ${q}\n` +
          `╰━━━━━━━━━━━━━━━━━━━━━━━━━╯\n\n` +
          `${PERSONAS['1'].emoji} *${PERSONAS['1'].name}:*\n${r1?.text || '...'}\n\n` +
          `${PERSONAS['2'].emoji} *${PERSONAS['2'].name}:*\n${r2?.text || '...'}\n\n` +
          `${PERSONAS['3'].emoji} *${PERSONAS['3'].name}:*\n${r3?.text || '...'}\n\n` +
          `✨ _قرارك الآن أوضح برؤية ثلاثية الأبعاد!_`;

        return reply(out);
      } catch (e) {
        return reply('❌ حدث خطأ في انعقاد المجلس: ' + e.message);
      }
    }
  },

  // 3. بطاقة الهوية الرقمية 2030 (Quantum Digital ID)
  {
    name: 'بطاقة_2030',
    aliases: ['هوية_رقمية', 'باسبور_رقمي', 'quantum_id'],
    desc: 'إصدار جواز السفر الرقمي والهوية الكمية الخاصة بك لعام 2030',
    async run({ u, sender, target, pushName, isOwner, isAdmin, reply, react }) {
      await react('🪪');
      const who = target || sender;
      const phone = resolvePhone(who);
      const displayNum = phone && phone.length <= 13 ? `+${phone}` : numOf(who);
      const lv = u?.level || 1;
      const xp = u?.xp || 0;
      const wealth = (u?.money || 0) + (u?.bank || 0);
      const badge = isOwner ? '👑 القائد المؤسس (OVERLORD)' : isAdmin ? '🛡️ مشرف نظام (ADMIN)' : getRank(lv);
      const progress = bar(xp % 1000, 1000, 12);
      const qCode = `NX-${displayNum.slice(-4)}-${(lv * 73 + 2030).toString(36).toUpperCase()}`;

      const card =
        `╭━━━〔 🪪 *الهوية الكمية • MATRIX 2030* 〕━━━╮\n` +
        `│\n` +
        `│ 🆔 *الكود الكمي:* \`${qCode}\`\n` +
        `│ 👤 *الاسم:* ${pushName || 'عضو متميز'}\n` +
        `│ 📱 *المعرف الموثق:* ${displayNum}\n` +
        `│ 🎖️ *الرتبة:* ${badge}\n` +
        `│\n` +
        `│ ⚡ *المستوى:* Lv.${lv}  [${progress}]\n` +
        `│ 💎 *الرصيد الكلي:* ${money(wealth)} EGP\n` +
        `│ 🏷️ *اللقب:* ${u?.nick || 'مواطن رقمي 2030'}\n` +
        `│ 🌐 *الحالة:* 🟢 متصل بشبكة NO & NO السحابية\n` +
        `│\n` +
        `╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯`;

      return reply(card, [who]);
    }
  },

  // 4. بصمة الوعي وتحليل الهالة بالذكاء الاصطناعي
  {
    name: 'بصمة_الوعي',
    aliases: ['تحليل_شخصية', 'هالة', 'aura_scan'],
    desc: 'تحليل الشخصية والقدرات الذهنية عبر الذكاء الاصطناعي 2030',
    usage: ['.بصمة_الوعي <اكتب نبذة عنك أو اسمك>'],
    async run({ jid, text, pushName, reply, react }) {
      const input = (text || pushName || 'مستخدم غامض').trim();
      await react('🧬');

      try {
        const prompt = `حلل شخصية و"بصمة وعي" الشخص التالي بأسلوب مستقبلي شيق ومختصر جداً في 4 نقاط (نسبة الذكاء، العنصر الطاقي، نقطة القوة، ونصيحة 2030): ${input}`;
        const res = await queryCustomAI(jid, prompt, '3');
        return reply(
          `╭━━━〔 🧬 *ماسح بصمة الوعي 2030* 〕━━━╮\n` +
          `│ 👤 *العينة:* ${input}\n` +
          `╰━━━━━━━━━━━━━━━━━━━━━━━━━━╯\n\n` +
          `${res?.text || 'طاقة إبداعية عالية واستعداد تام للمستقبل!'}`
        );
      } catch (e) {
        return reply('❌ تعذر فحص البصمة: ' + e.message);
      }
    }
  },

  // 5. درع فحص أمان الروابط والنصوص المشبوهة
  {
    name: 'فحص_امان',
    aliases: ['فحص_رابط', 'حماية_2030', 'link_scan'],
    desc: 'فحص أمان أي رابط أو رسالة مشبوهة ضد التصيد والاختراق',
    usage: ['.فحص_امان <الرابط أو النص>'],
    async run({ text, quotedText, reply, react }) {
      const q = (text || quotedText || '').trim();
      if (!q) return reply('🛡️ أرسل الرابط أو الرسالة المشبوهة بعد الأمر لفحصها أمنياً:\n*.فحص_امان https://example.com*');

      await react('🛡️');
      const suspiciousPatterns = [
        /bit\.ly|tinyurl|t\.co|rb\.gy/i,
        /free[-_]?nitro|claim[-_]?prize|win[-_]?iphone|login[-_]?verify|bank[-_]?update/i,
        /ngrok|trycloudflare|serveo/i,
        /@.*@/
      ];

      const hasHttp = /https?:\/\//i.test(q);
      const isHttps = /https:\/\//i.test(q);
      const warnings = [];

      if (hasHttp && !isHttps) warnings.push('⚠️ الرابط يستخدم بروتوكول HTTP غير المشفر.');
      if (suspiciousPatterns[0].test(q)) warnings.push('⚠️ يحتوي على رابط مختصر قد يخفي الوجهة الحقيقية.');
      if (suspiciousPatterns[1].test(q)) warnings.push('🚨 يحتوي على كلمات شائعة في هجمات التصيد والاحتيال!');
      if (suspiciousPatterns[2].test(q)) warnings.push('🚨 نفق استضافة مؤقت غالباً ما يُستخدم في صفحات الاختراق.');
      if (suspiciousPatterns[3].test(q)) warnings.push('⚠️ تنسيق رابط مخادع يحتوي على رموز إعادة توجيه.');

      const score = Math.max(10, 100 - warnings.length * 25);
      const status = score >= 80 ? '🟢 آمن مبدئياً' : score >= 50 ? '🟡 مشبوه - توخَّ الحذر' : '🔴 خطير جداً - لا تفتحه!';

      let msg =
        `╭━━━〔 🛡️ *درع الفحص السيبراني 2030* 〕━━━╮\n` +
        `│\n` +
        `│ 🔍 *التقييم العام:* ${status}\n` +
        `│ 📊 *مؤشر الأمان:* ${score}%\n` +
        `│\n`;

      if (warnings.length) {
        msg += `│ 📋 *الملاحظات المكتشفة:*\n`;
        warnings.forEach(w => { msg += `│ ${w}\n`; });
      } else {
        msg += `│ ✅ لم يتم رصد أي مؤشرات تصيد أو أنماط خطرة معروفة.\n`;
      }
      msg += `│\n╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯`;

      return reply(msg);
    }
  }
];
