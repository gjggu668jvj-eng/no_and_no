import { ask } from '../ai/old_ai.js';

// WMO weather interpretation codes
const WEATHER_CODES = {
  0: '☀️ سماء صافية مشمسة',
  1: '🌤️ صافٍ إلى غائم جزئياً',
  2: '⛅ غائم جزئياً',
  3: '☁️ غائم كلياً',
  45: '🌫️ ضباب خفيف',
  48: '🌫️ ضباب كثيف مع صقيع',
  51: '🌦️ رذاذ مطر خفيف',
  53: '🌦️ رذاذ مطر معتدل',
  55: '🌧️ رذاذ مطر كثيف',
  61: '🌧️ أمطار خفيفة',
  63: '🌧️ أمطار معتدلة',
  65: '🌧️⛈️ أمطار غزيرة وقوية',
  71: '🌨️ تساقط ثلوج خفيفة',
  73: '🌨️ تساقط ثلوج معتدلة',
  75: '❄️ تساقط ثلوج كثيفة',
  80: '🌦️ زخات مطر خفيفة',
  81: '🌧️ زخات مطر متوسطة',
  82: '⛈️ زخات مطر عنيفة',
  95: '⛈️ عواصف رعدية',
  96: '⛈️🌨️ عواصف رعدية مصحوبة بالبَرَد'
};

export default [
  // 1. Live Weather Command
  {
    name: 'طقس',
    aliases: ['weather', 'الطقس', 'جو'],
    category: 'tools',
    desc: 'معرفة حالة الطقس الحية لأي مدينة أو محافظة: /طقس القاهرة',
    async run({ sock, m, args, reply, react }) {
      const city = args.join(' ').trim() || 'Cairo';
      try {
        await react('🌤️');
        // Geocode city
        const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=ar`);
        const geoData = await geoRes.json();

        if (!geoData.results || geoData.results.length === 0) {
          return reply(`❌ تعذر العثور على مدينة أو محافظة باسم: *${city}*.\nيرجى كتابة الاسم بشكل صحيح (مثال: /طقس القاهرة أو /طقس الإسكندرية أو /طقس الرياض).`);
        }

        const loc = geoData.results[0];
        const weatherRes = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${loc.latitude}&longitude=${loc.longitude}&current_weather=true&timezone=auto`);
        const weatherData = await weatherRes.json();
        const current = weatherData.current_weather;

        const weatherDesc = WEATHER_CODES[current.weathercode] || '🌤️ معتدل';
        const isDayIcon = current.is_day ? '☀️ نهاراً' : '🌙 ليلاً';

        const text =
`╭━━━〔 🌤️ النشرة الجوية الحية 〕━━━╮
┃ 📍 المدينة: *${loc.name}* (${loc.country || ''})
┃ 🌡️ درجة الحرارة: *${current.temperature}°C*
┃ 📜 الحالة: *${weatherDesc}*
┃ 🌬️ سرعة الرياح: *${current.windspeed} كم/ساعة*
┃ 🧭 اتجاه الرياح: *${current.winddirection}°*
┃ 🕒 التوقيت: *${isDayIcon}* (${current.time.split('T')[1] || ''})
╰━━━━━━━━━━━━━━━━━━━━╯
✨ _بيانات الأرصاد الجوية دقيقة ومحدثة آنياً_`;

        reply(text);
      } catch (err) {
        console.error('Weather error:', err);
        reply('⚠️ حدث خطأ أثناء جلب بيانات الطقس، حاول مرة أخرى لاحقاً.');
      }
    }
  },

  // 2. Barcode & QR Code Generator
  

  // 3. Shorten URL Command
  

  // 4. Live Currency & Exchange Rates
  

  // 5. Live Gold Price Egypt
  

  // 6. AI Chef / Recipe
  {
    name: 'طبخة',
    aliases: ['recipe', 'اكلة', 'وصفة', 'شيف'],
    category: 'tools',
    desc: 'وصفات طبخ وأفكار أكل سريعة بالذكاء الاصطناعي: /طبخة مكرونة بالبشاميل',
    async run({ args, reply, react }) {
      const food = args.join(' ').trim();
      if (!food) {
        return reply('🍳 اكتب اسم الأكلة أو المكونات اللي عندك:\nمثال: */طبخة شاورما فراخ* أو */طبخة عندي بيض وجبنة وطماطم اعمل ايه؟*');
      }
      try {
        await react('👨‍🍳');
        const system = 'أنت شيف محترف مصري ولطيف. قدم وصفة سريعة، واضحة ومكتوبة بالعامية المصرية الودية تشمل: المكونات المضبوطة، خطوات التحضير بالترتيب 1 2 3، وسر الصنعة أو نصيحة ذهبية.';
        const prompt = `عايز وصفة أو فكرة لـ: ${food}`;
        const aiResponse = await ask(system, prompt);
        reply(`👨‍🍳 *الشيف نو آند نو يقدم لك:*\n\n${aiResponse}`);
      } catch (err) {
        console.error('Chef error:', err);
        reply('⚠️ عذراً، الشيف مشغول حالياً، جرب كمان شوية!');
      }
    }
  },

  // 7. AI Programmer / Code Helper
  {
    name: 'برمجة',
    aliases: ['code', 'كود', 'مبرمج'],
    category: 'tools',
    desc: 'مساعد برمجي متقدم: يكتب كود، يصلح أخطاء، أو يشرح أي خوارزمية',
    async run({ args, reply, react }) {
      const query = args.join(' ').trim();
      if (!query) {
        return reply('💻 اكتب المشكلة البرمجية أو الكود المطلوب:\nمثال: */برمجة كود بايثون لتحميل فيديو يوتيوب*');
      }
      try {
        await react('💻');
        const system = 'أنت مهندس برمجيات أول محترف وخبير في جميع لغات البرمجة (Python, JavaScript, TypeScript, C++, Java, Dart, PHP, HTML/CSS). اشرح باختصار شديد وضع الكود داخل Code Block مع التعليقات التوضيحية.';
        const aiResponse = await ask(system, query);
        reply(`💻 *حل المبرمج الذكي:*\n\n${aiResponse}`);
      } catch (err) {
        console.error('Code error:', err);
        reply('⚠️ تعذر توليد الكود، حاول مرة أخرى.');
      }
    }
  },

  // 8. صياد اليوزرات الثلاثية المتاحة (للمطور فقط - تيليجرام وواتساب والمنصات)
  {
    name: 'يوزر_ثلاثي',
    aliases: ['يوزرات_ثلاثية', 'ثلاثي', 'صيد_يوزر', 'فحص_يوزر', 'user3'],
    category: 'tools',
    owner: true,
    desc: 'البحث الحي عن يوزرات ثلاثية/خماسية فاضية (تيليجرام / تيك توك / جيتهب / روبلوكس) — للمطور فقط',
    usage: ['.يوزر_ثلاثي', '.يوزر_ثلاثي تيلي 5', '.يوزر_ثلاثي فحص x9q'],
    async run({ args, reply, react }) {
      const a0 = (args[0] || '').trim().toLowerCase();
      const a1 = (args[1] || '').trim().replace(/^@/, '');

      const checkTelegramDetail = async (u) => {
        try {
          const [tRes, fRes] = await Promise.all([
            fetch(`https://t.me/${u}`, { headers: { 'User-Agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(6000) }),
            fetch(`https://fragment.com/username/${u}`, { headers: { 'User-Agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(6000) }).catch(() => null)
          ]);
          if (!tRes.ok) return { free: false, reason: 'خطأ اتصال' };
          const html = await tRes.text();
          if (html.includes('tgme_page_title') || html.includes('tgme_page_extra')) {
            return { free: false, reason: 'مستخدم بالفعل ❌' };
          }
          if (fRes && fRes.ok) {
            const fHtml = await fRes.text();
            const fStatus = (fHtml.match(/tm-status-[a-z-]+[^>]*>([^<]+)</i)?.[1] || '').trim();
            if (/for sale|available|auction/i.test(fStatus)) {
              return { free: false, reason: `مرفوع على Fragment (${fStatus}) 💰` };
            }
            if (/sold|taken/i.test(fStatus)) {
              return { free: false, reason: `محجوز (${fStatus}) ❌` };
            }
            if (/unavailable/i.test(fStatus)) {
              return { free: u.length >= 5, reason: u.length >= 5 ? 'متاح مجاناً للتسجيل في تيليجرام ✅' : 'غير مستخدم (أقل من 5 أحرف يحتاج Fragment) ⚠️' };
            }
          }
          return { free: u.length >= 5, reason: 'غير مستخدم ✅' };
        } catch {
          return { free: false, reason: 'تعذر الفحص' };
        }
      };

      const checkOne = async (platform, u) => {
        try {
          if (platform === 'telegram') {
            const res = await checkTelegramDetail(u);
            return res.free;
          }
          if (platform === 'github') {
            const r = await fetch(`https://github.com/${u}`, { method: 'HEAD', signal: AbortSignal.timeout(5000) });
            return r.status === 404;
          }
          if (platform === 'roblox') {
            const r = await fetch(`https://auth.roblox.com/v1/usernames/validate?username=${encodeURIComponent(u)}&birthday=2000-01-01`, { signal: AbortSignal.timeout(5000) });
            if (!r.ok) return false;
            const d = await r.json();
            return d?.code === 0;
          }
          if (platform === 'tiktok') {
            const r = await fetch(`https://www.tiktok.com/@${u}`, { headers: { 'User-Agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(6000) });
            if (r.status === 404) return true;
            const html = await r.text();
            return html.includes('"statusCode":10221') || html.includes("Couldn't find this account");
          }
        } catch {}
        return false;
      };

      if (['واتس', 'واتساب', 'wa', 'whatsapp'].includes(a0)) {
        return reply(
          `ℹ️ *تنبيه مهم بخصوص يوزرات الواتساب:*\n` +
          `واتساب لا يتيح حتى الآن أي واجهة عامة لفحص توفر اليوزرات (` + '`@username`' + `) من الخارج لأن الحسابات ما زالت مرتبطة بأرقام الهواتف وميزة اليوزرات قيد الإطلاق التدريجي داخل التطبيق فقط.\n\n` +
          `💡 أما في **تيليجرام** فالأمر يفحص حياً الآن ويستبعد اليوزرات المرفوعة على Fragment:\n` +
          `▫️ \`.يوزر_ثلاثي\` (يوزرات خماسية مجانية متاحة فوراً في تيليجرام)\n` +
          `▫️ \`.يوزر_ثلاثي فحص abc\` (فحص أي يوزر ثلاثي أو خماسي بدقة)`
        );
      }

      // فحص يوزر محدد على كل المنصات
      if (['فحص', 'check'].includes(a0) && a1) {
        await react('🔎');
        const [tgInfo, tt, gh, rb] = await Promise.all([
          checkTelegramDetail(a1),
          checkOne('tiktok', a1),
          checkOne('github', a1),
          checkOne('roblox', a1)
        ]);
        return reply(
`╭━━━〔 🔎 *فحص اليوزر: @${a1}* 〕━━━╮
│
│ ✈️ *Telegram:* ${tgInfo.reason}
│ 🎵 *TikTok:* ${tt ? 'متاح وفاضي ✅' : 'محجوز ❌'}
│ 🐙 *GitHub:* ${gh ? 'متاح وفاضي ✅' : 'محجوز ❌'}
│ 🎮 *Roblox:* ${rb ? 'متاح وفاضي ✅' : 'محجوز ❌'}
│
╰━━━━━━━━━━━━━━━━━━━━━━━━━╯`
        );
      }

      let platform = 'telegram';
      let pLabel = 'Telegram ✈️';
      if (['تيك', 'تيكتوك', 'tiktok', 'tt'].includes(a0)) { platform = 'tiktok'; pLabel = 'TikTok 🎵'; }
      else if (['روبلوكس', 'roblox', 'rb'].includes(a0)) { platform = 'roblox'; pLabel = 'Roblox 🎮'; }
      else if (['جيتهب', 'جيت', 'github', 'gh'].includes(a0)) { platform = 'github'; pLabel = 'GitHub 🐙'; }

      // تيليجرام المجاني بدون Fragment يشترط 5 أحرف فأكثر
      const len = platform === 'telegram' ? (args.some(x => String(x).trim() === '3') ? 3 : 5) : 3;
      const lettersOnly = args.some(x => ['حروف', 'letters'].includes(String(x).toLowerCase()));
      const chars = lettersOnly ? 'abcdefghijklmnopqrstuvwxyz' : 'abcdefghijklmnopqrstuvwxyz0123456789';
      const firstChars = 'abcdefghijklmnopqrstuvwxyz';
      const genUser = () => {
        let out = firstChars[Math.floor(Math.random() * firstChars.length)];
        for (let i = 1; i < len; i++) out += chars[Math.floor(Math.random() * chars.length)];
        return out;
      };

      await react('🎯');
      await reply(`🎯 *جاري البحث الحي عن يوزرات (${len === 5 ? 'خماسية مجانية غير مرفوعة على Fragment' : 'ثلاثية'}) على ${pLabel}...* ⏳`);

      const tested = new Set();
      const available = [];
      for (let round = 0; round < 3 && available.length < 6; round++) {
        const batch = [];
        while (batch.length < 15) {
          const u = genUser();
          if (!tested.has(u)) { tested.add(u); batch.push(u); }
        }
        const results = await Promise.all(batch.map(async u => ({ u, ok: await checkOne(platform, u) })));
        for (const r of results) {
          if (r.ok && !available.includes(r.u)) available.push(r.u);
        }
      }

      if (!available.length) {
        return reply(
          `😕 لم أجد يوزرات (${len} أحرف) فاضية في هذه المحاولة على *${pLabel}* (تم فحص ${tested.size} يوزر).\n` +
          `💡 جرب مرة أخرى أو جرب:\n` +
          `▫️ \`.يوزر_ثلاثي تيلي 5\` (لليوزرات المجانية على تيليجرام)\n` +
          `▫️ \`.يوزر_ثلاثي جيتهب\` | \`.يوزر_ثلاثي تيك\``
        );
      }

      const list = available.slice(0, 10).map((u, i) => `│ ${i + 1}. \`@${u}\` ✅`).join('\n');
      return reply(
`╭━━━〔 🎯 *يوزرات متاحة (${pLabel})* 〕━━━╮
│
${list}
│
│ 🔎 تم فحص *${tested.size}* يوزر عشوائي.
│ 💡 للفحص الدقيق: \`.يوزر_ثلاثي فحص ${available[0]}\`
╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯`
      );
    }
  }
];
