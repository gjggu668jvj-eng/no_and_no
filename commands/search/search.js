// ══════════════════════════════════════════════════════════════
// 🔍 TOKIBOT - REAL SEARCH ENGINES & WIKIPEDIA
// ══════════════════════════════════════════════════════════════

export default [
  {
    name: 'ويكي',
    aliases: ['ويكيبيديا', 'wikipedia', 'wiki'],
    desc: 'البحث في موسوعة ويكيبيديا العالمية باللغة العربية',
    usage: ['.ويكي <موضوع البحث>'],
    async run({ text, reply }) {
      if (!text) return reply('💡 اكتب موضوع البحث: *.ويكي الثقب الأسود* أو *.ويكي البرمجة*');
      try {
        const res = await fetch(`https://ar.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(text.trim())}`);
        if (!res.ok) return reply('❌ لم يتم العثور على مقال في ويكيبيديا بهذا العنوان.');
        const data = await res.json();
        return reply(`╭───『 📖 ويكيبيديا: ${data.title} 』───╮\n│\n${data.extract}\n│\n🔗 *رابط المقال:* ${data.content_urls?.desktop?.page || ''}\n╰────────────────────────╯`);
      } catch (e) {
        reply(`❌ خطأ: ${e.message}`);
      }
    }
  },

  {
    name: 'ايبي',
    aliases: ['ip', 'موقع_ايبي'],
    desc: 'فحص عنوان IP وكشف الدولة والمدينة ومزود الإنترنت والـ VPN',
    usage: ['.ايبي <عنوان IP>'],
    async run({ text, reply }) {
      const ip = (text || '').trim();
      if (!ip) return reply('💡 اكتب عنوان الـ IP بعد الأمر: *.ايبي 8.8.8.8*');
      try {
        const res = await fetch(`http://ip-api.com/json/${encodeURIComponent(ip)}?fields=status,country,countryCode,regionName,city,isp,org,as,timezone,lat,lon,proxy,hosting`);
        const d = await res.json();
        if (d.status === 'success') {
          return reply(`╭━━━〔 🌐 *تحليل عنوان IP المتقدم* 〕━━━╮
│ 🎯 *العنوان:* ${ip}
│ 📍 *الدولة:* ${d.country} (${d.countryCode})
│ 🏙️ *المدينة/المنطقة:* ${d.city} — ${d.regionName}
│ 🏢 *مزود الخدمة:* ${d.isp}
│ 🛰️ *الشبكة (AS):* ${d.as || '—'}
│ 🛡️ *VPN / استضافة:* ${d.proxy || d.hosting ? 'نعم ⚠️' : 'اتصال طبيعي ✅'}
│ ⏱️ *التوقيت:* ${d.timezone}
│ 🗺️ *الخريطة:* https://maps.google.com/?q=${d.lat},${d.lon}
╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯`);
        }
        return reply('❌ عنوان IP غير صالح.');
      } catch (e) {
        reply(`❌ خطأ: ${e.message}`);
      }
    }
  },

  {
    name: 'شازام',
    aliases: ['shazam', 'كشف_الصوت'],
    desc: 'البحث والتعرف على الأغاني والمقاطع عبر قاعدة iTunes العالمية',
    usage: ['.شازام <اسم الأغنية أو جزء من كلماتها>'],
    async run({ sock, jid, m, text, quotedText, reply }) {
      const q = (text || quotedText || '').trim();
      if (!q) return reply('🎵 اكتب اسم الأغنية أو جزء من كلماتها أو رد على رسالة فيها اسمها:\nمثال: `.شازام تملي معاك`');
      try {
        const res = await fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(q)}&media=music&limit=3`);
        const data = await res.json();
        const top = data?.results?.[0];
        if (!top) return reply(`❌ لم يتم العثور على مطابقة صوتية لـ "${q}".`);
        const caption = `╭━━━〔 🎵 *نتيجة التعرف الموسيقي* 〕━━━╮
│ 🎶 *الأغنية:* ${top.trackName}
│ 🎤 *الفنان:* ${top.artistName}
│ 💿 *الألبوم:* ${top.collectionName || '—'}
│ 📅 *الإصدار:* ${(top.releaseDate || '').slice(0, 10)}
│ 🔗 *الاستماع:* ${top.trackViewUrl || ''}
╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯`;
        if (top.artworkUrl100) {
          const hdArt = top.artworkUrl100.replace('100x100bb', '600x600bb');
          await sock.sendMessage(jid, { image: { url: hdArt }, caption }, { quoted: m });
          if (top.previewUrl) {
            await sock.sendMessage(jid, { audio: { url: top.previewUrl }, mimetype: 'audio/mp4' }, { quoted: m }).catch(() => {});
          }
          return;
        }
        return reply(caption);
      } catch (e) {
        return reply(`❌ تعذر الفحص الموسيقي: ${e.message}`);
      }
    }
  }
];
