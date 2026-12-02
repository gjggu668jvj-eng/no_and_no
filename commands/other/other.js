// ══════════════════════════════════════════════════════════════
// 🌹 NO & NO - REAL QURAN & TEXT STYLIZER (2026)
// ══════════════════════════════════════════════════════════════

export default [
  {
    name: 'قران',
    aliases: ['تلاوة', 'قرآن'],
    desc: 'تلاوات قرآنية خاشعة بصوت مشاري العفاسي (اختر رقم السورة 1-114 أو عشوائي)',
    usage: ['.قران [رقم السورة من 1 إلى 114]'],
    async run({ sock, jid, m, args, reply }) {
      const n = parseInt(args[0], 10);
      const surahNum = (!isNaN(n) && n >= 1 && n <= 114) ? n : [1, 18, 36, 55, 67, 78, 112, 113, 114][Math.floor(Math.random() * 9)];
      const padded = String(surahNum).padStart(3, '0');
      const url = `https://server8.mp3quran.net/afs/${padded}.mp3`;
      await reply(`📖 *جاري إرسال تلاوة السورة رقم (${surahNum}) بصوت الشيخ مشاري العفاسي...* 🌿`);
      try {
        await sock.sendMessage(jid, { audio: { url }, mimetype: 'audio/mp4' }, { quoted: m });
      } catch {
        reply('🌿 « الَّذِينَ آمَنُوا وَتَطْمَئِنُّ قُلُوبُهُم بِذِكْرِ اللَّهِ ۗ أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ »');
      }
    }
  },

  {
    name: 'ستايل',
    aliases: ['عين', 'احم', 'زخرفة_سريعة'],
    desc: 'زخرفة وتنسيق الأسماء والنصوص العربية والإنجليزية بأنماط فاخرة',
    usage: ['.ستايل <النص أو الاسم>'],
    async run({ text, pushName, reply }) {
      const s = (text || pushName || 'NO & NO').trim();
      const styles = [
        `꧁༒☬ ${s} ☬༒꧂`,
        `『 ★ ${s} ★ 』`,
        `✦═══ 👑 ${s} 👑 ═══✦`,
        `【 ❖ ${s.split('').join('ـ')} ❖ 】`,
        `⚡ 𝓝𝓞 & 𝓝𝓞 • ${s} ⚡`,
        `╭─〔 ✨ ${s} ✨ 〕─╮`
      ];
      return reply(`╭━━━〔 ✨ *زخرفة الأسماء الحديثة* 〕━━━╮\n│\n` + styles.map((st, i) => `│ ${i + 1}. ${st}`).join('\n') + `\n│\n╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯`);
    }
  }
];
