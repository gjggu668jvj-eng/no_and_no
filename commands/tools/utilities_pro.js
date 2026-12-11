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

      if (['ايقاف', 'وقف', 'stop'].includes(a0)) {
        if (global.__activeUsernameHunt) {
          global.__activeUsernameHunt.stopped = true;
          return reply('🛑 *تم إيقاف فحص اليوزرات الجاري.*');
        }
        return reply('ℹ️ لا يوجد فحص يوزرات شغال حالياً.');
      }

      const checkTelegramDetail = async (u) => {
        try {
          const tRes = await fetch(`https://t.me/${u}`, { headers: { 'User-Agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(7000) });
          if (tRes.status === 429) return { free: false, rateLimited: true, reason: 'ضغط مؤقت' };
          if (!tRes.ok) return { free: false, reason: 'خطأ اتصال' };
          const html = await tRes.text();
          if (html.includes('tgme_page_title') || html.includes('tgme_page_extra')) {
            return { free: false, reason: 'مستخدم بالفعل ❌' };
          }
          // نفحص Fragment فقط بعد التأكد أن t.me فاضي لتخفيف الضغط وتجنب الحظر
          const fRes = await fetch(`https://fragment.com/username/${u}`, { headers: { 'User-Agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(7000) }).catch(() => null);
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
              return { free: true, reason: u.length >= 5 ? 'متاح مجاناً للتسجيل ✅' : 'متاح ثلاثي غير مستخدم وغير مرفوع على Fragment ✅' };
            }
          }
          return { free: true, reason: 'غير مستخدم ✅' };
        } catch {
          return { free: false, reason: 'تعذر الفحص' };
        }
      };

      const checkOne = async (platform, u) => {
        try {
          if (platform === 'telegram') return await checkTelegramDetail(u);
          if (platform === 'github') {
            const r = await fetch(`https://github.com/${u}`, { method: 'HEAD', signal: AbortSignal.timeout(5000) });
            return { free: r.status === 404, rateLimited: r.status === 429 };
          }
          if (platform === 'roblox') {
            const r = await fetch(`https://auth.roblox.com/v1/usernames/validate?username=${encodeURIComponent(u)}&birthday=2000-01-01`, { signal: AbortSignal.timeout(5000) });
            if (!r.ok) return { free: false, rateLimited: r.status === 429 };
            const d = await r.json();
            return { free: d?.code === 0 };
          }
          if (platform === 'tiktok') {
            const r = await fetch(`https://www.tiktok.com/@${u}`, { headers: { 'User-Agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(6000) });
            if (r.status === 404) return { free: true };
            if (r.status === 429) return { free: false, rateLimited: true };
            const html = await r.text();
            return { free: html.includes('"statusCode":10221') || html.includes("Couldn't find this account") };
          }
        } catch {}
        return { free: false };
      };

      if (['واتس', 'واتساب', 'wa', 'whatsapp'].includes(a0)) {
        return reply(
          `ℹ️ *تنبيه مهم بخصوص يوزرات الواتساب:*\n` +
          `واتساب لا يتيح حتى الآن أي واجهة عامة لفحص توفر اليوزرات (` + '`@username`' + `) من الخارج لأن الحسابات ما زالت مرتبطة بأرقام الهواتف وميزة اليوزرات قيد الإطلاق التدريجي داخل التطبيق فقط.\n\n` +
          `💡 أما في **تيليجرام** فالأمر يفحص حياً بهدوء (+1000 يوزر) ويستبعد Fragment:\n` +
          `▫️ \`.يوزر_ثلاثي\` (فحص هادئ حتى 1200 يوزر)\n` +
          `▫️ \`.يوزر_ثلاثي ايقاف\` (لإيقاف الفحص)\n` +
          `▫️ \`.يوزر_ثلاثي فحص abc\` (فحص أي يوزر بدقة)`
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
│ 🎵 *TikTok:* ${tt.free ? 'متاح وفاضي ✅' : 'محجوز ❌'}
│ 🐙 *GitHub:* ${gh.free ? 'متاح وفاضي ✅' : 'محجوز ❌'}
│ 🎮 *Roblox:* ${rb.free ? 'متاح وفاضي ✅' : 'محجوز ❌'}
│
╰━━━━━━━━━━━━━━━━━━━━━━━━━╯`
        );
      }

      if (global.__activeUsernameHunt && !global.__activeUsernameHunt.stopped) {
        return reply(`⏳ يوجد فحص شغال حالياً (تم فحص ${global.__activeUsernameHunt.checked} / ${global.__activeUsernameHunt.total}).\nلإيقافه اكتب: \`.يوزر_ثلاثي ايقاف\``);
      }

      let platform = 'telegram';
      let pLabel = 'Telegram ✈️';
      if (['تيك', 'تيكتوك', 'tiktok', 'tt'].includes(a0)) { platform = 'tiktok'; pLabel = 'TikTok 🎵'; }
      else if (['روبلوكس', 'roblox', 'rb'].includes(a0)) { platform = 'roblox'; pLabel = 'Roblox 🎮'; }
      else if (['جيتهب', 'جيت', 'github', 'gh'].includes(a0)) { platform = 'github'; pLabel = 'GitHub 🐙'; }

      if (platform === 'telegram' && args.some(x => String(x).trim() === '3')) {
        return reply(
          `ℹ️ *معلومة مؤكدة:* كل يوزرات تيليجرام الـ 3 أحرف (و4 أحرف) محجوزة لمنصة *Fragment* بالفلوس ولا توجد أي يوزرات ثلاثية مجانية على تيليجرام.\n` +
          `✅ للتسجيل المجاني في تيليجرام اكتب \`.يوزر_ثلاثي\` (يبحث في 5 أحرف غير مرفوعة على Fragment)،\n` +
          `✅ وللثلاثي الحقيقي اكتب: \`.يوزر_ثلاثي جيتهب\` أو \`.يوزر_ثلاثي روبلوكس\``
        );
      }

      const customCount = args.map(x => parseInt(x, 10)).find(n => !isNaN(n) && n >= 50 && n <= 5000);
      const totalToScan = customCount || 1200;
      const len = platform === 'telegram' ? 5 : 3;
      const lettersOnly = args.some(x => ['حروف', 'letters'].includes(String(x).toLowerCase()));
      const joinedMode = args.some(x => ['متصل', 'joined'].includes(String(x).toLowerCase()));
      const chars = lettersOnly ? 'abcdefghijklmnopqrstuvwxyz' : 'abcdefghijklmnopqrstuvwxyz0123456789';
      const firstChars = 'abcdefghijklmnopqrstuvwxyz';
      const genUser = () => {
        const c1 = firstChars[Math.floor(Math.random() * firstChars.length)];
        if (platform === 'telegram' && !joinedMode) {
          const c2 = chars[Math.floor(Math.random() * chars.length)];
          const c3 = chars[Math.floor(Math.random() * chars.length)];
          return `${c1}_${c2}_${c3}`;
        }
        let out = c1;
        for (let i = 1; i < len; i++) out += chars[Math.floor(Math.random() * chars.length)];
        return out;
      };

      const hunt = { stopped: false, checked: 0, total: totalToScan, found: [] };
      global.__activeUsernameHunt = hunt;

      const styleDesc = platform === 'telegram'
        ? (joinedMode ? 'خماسي متصل مجاني غير مرفوع على Fragment' : 'ثلاثي مفصول بـ _ (مثل @s_5_n) مجاني غير مرفوع على Fragment')
        : 'ثلاثي مجاني';

      await react('🎯');
      await reply(
        `🎯 *بدأ الفحص الهادئ والمستقر على ${pLabel}!*\n` +
        `🔎 المستهدف: *${totalToScan}* يوزر (${styleDesc})\n` +
        `🐢 السرعة: *هادئة* (دفعات صغيرة لتجنب الحظر)\n` +
        `📩 هيبعتلك أي يوزرات يلاقيها أول بأول، وللإيقاف اكتب: \`.يوزر_ثلاثي ايقاف\``
      );

      (async () => {
        const tested = new Set();
        let unsentBatch = [];
        let lastProgressAt = 0;
        try {
          while (!hunt.stopped && hunt.checked < totalToScan && hunt.found.length < 25) {
            const batch = [];
            let guard = 0;
            while (batch.length < 4 && hunt.checked + batch.length < totalToScan && guard < 100) {
              guard++;
              const u = genUser();
              if (!tested.has(u)) { tested.add(u); batch.push(u); }
            }
            if (!batch.length) break;
            const results = await Promise.all(batch.map(async u => ({ u, ...(await checkOne(platform, u)) })));
            hunt.checked += batch.length;
            let hitRateLimit = false;
            for (const r of results) {
              if (r.rateLimited) hitRateLimit = true;
              if (r.free && !hunt.found.includes(r.u)) {
                hunt.found.push(r.u);
                unsentBatch.push(r.u);
              }
            }
            if (unsentBatch.length >= 5) {
              const list = unsentBatch.map((u, i) => `│ ${i + 1}. \`@${u}\` ✅`).join('\n');
              unsentBatch = [];
              await reply(`🎯 *دفعة يوزرات متاحة الآن (${pLabel}) [${hunt.checked}/${totalToScan}]:*\n\n${list}`);
            } else if (hunt.checked - lastProgressAt >= 200 && hunt.checked < totalToScan) {
              lastProgressAt = hunt.checked;
              await reply(`⏳ *تقدم الفحص (${pLabel}):* تم فحص *${hunt.checked} / ${totalToScan}* | متاح حتى الآن: *${hunt.found.length}*`);
            }
            await new Promise(r => setTimeout(r, hitRateLimit ? 3500 : 850));
          }
          if (unsentBatch.length) {
            const list = unsentBatch.map((u, i) => `│ ${i + 1}. \`@${u}\` ✅`).join('\n');
            await reply(`🎯 *يوزرات متاحة (${pLabel}):*\n\n${list}`);
          }
          await reply(
            `✅ *انتهى الفحص الهادئ على ${pLabel}!*\n` +
            `🔎 تم فحص: *${hunt.checked}* يوزر\n` +
            `💎 إجمالي المتاح الذي تم صيده: *${hunt.found.length}*`
          );
        } finally {
          hunt.stopped = true;
          if (global.__activeUsernameHunt === hunt) global.__activeUsernameHunt = null;
        }
      })();
      return;
    }
  },

  // 9. فحص أرقام واتساب المميزة بأمان (للمطور فقط)
  {
    name: 'رقم_واتس',
    aliases: ['فحص_رقم', 'صيد_رقم', 'checknum'],
    category: 'tools',
    owner: true,
    desc: 'فحص هل رقم واتساب (أو مجموعة أرقام مميزة بحد أقصى 15) مسجل على واتساب أم لا بأمان',
    usage: ['.رقم_واتس 201012345678', '.رقم_واتس 201012345678 201112223334'],
    async run({ sock, args, reply, react }) {
      const nums = args
        .map(a => {
          let p = String(a).replace(/\D/g, '');
          if (p.startsWith('01') && p.length === 11) p = '2' + p;
          return p;
        })
        .filter(p => p.length >= 10 && p.length <= 15)
        .slice(0, 15);

      if (!nums.length) {
        return reply('💡 *الاستخدام (بحد أقصى 15 رقم لحماية البوت من الحظر):*\n`.رقم_واتس 201012345678`\nأو عدة أرقام مفصولة بمسافة.');
      }

      await react('📱');
      const lines = [];
      for (const n of nums) {
        try {
          const [res] = await sock.onWhatsApp(`${n}@s.whatsapp.net`);
          lines.push(`│ 📱 *+${n}* — ${res?.exists ? 'مسجل على واتساب 🟢' : 'غير مسجل (فاضي) ⚪'}`);
        } catch {
          lines.push(`│ 📱 *+${n}* — تعذر الفحص ⚠️`);
        }
        if (nums.length > 1) await new Promise(r => setTimeout(r, 900));
      }
      return reply(`╭━━━〔 📱 *فحص أرقام واتساب الآمن* 〕━━━╮\n│\n${lines.join('\n')}\n│\n╰━━━━━━━━━━━━━━━━━━━━━━━━╯`);
    }
  }
];
