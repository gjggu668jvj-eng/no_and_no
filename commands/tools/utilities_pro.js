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
  }
];
