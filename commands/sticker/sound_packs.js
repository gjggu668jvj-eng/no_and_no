// ══════════════════════════════════════════════════════════════
// 🎨 NO & NO - 30-STICKER ANIMATED ARABIC PACKS & BUNDLE STUDIO
// ══════════════════════════════════════════════════════════════

import fs from 'fs';
import path from 'path';
import { downloadMediaMessage } from '@whiskeysockets/baileys';
import {
  addStickerExif,
  videoToAnimatedWebp,
  imageToStaticWebp,
  toTwoPassOpus,
  sendNativeSoundSticker,
  makeAnimatedStickerWebp,
  animateImageBufferToWebp,
  sendStickerPackBundle
} from '../../lib/sound_sticker.js';
import { fetchFile, ytdlp } from '../downloads/download.js';
import { isUrl, numOf } from '../../lib/utils.js';
import config from '../../config.js';

const PACKS_FILE = path.join(process.cwd(), 'database', 'sticker_packs.json');
const MAX_PACK_STICKERS = 30;

function loadPacks() {
  try {
    if (fs.existsSync(PACKS_FILE)) {
      return JSON.parse(fs.readFileSync(PACKS_FILE, 'utf8') || '{}');
    }
  } catch {}
  return { users: {}, public: {} };
}

function savePacks(data) {
  try {
    fs.mkdirSync(path.dirname(PACKS_FILE), { recursive: true });
    fs.writeFileSync(PACKS_FILE, JSON.stringify(data));
  } catch (e) {
    console.error('savePacks error:', e.message);
  }
}

const PACK_COLORS = ['#7c3aed', '#0284c7', '#059669', '#dc2626', '#db2777', '#4f46e5', '#0d9488', '#ea580c', '#9333ea', '#2563eb'];

function buildArabicItems(rawList) {
  return rawList.map((entry, idx) => {
    const [title, sub] = entry.split('—').map(s => s.trim());
    return {
      label: entry,
      title: title || entry,
      subtitle: sub || 'تريند مصري 🔥',
      query: entry.replace(/—/g, ' ').trim(),
      color: PACK_COLORS[idx % PACK_COLORS.length]
    };
  });
}

export const EGYPTIAN_PACKS = {
  '1': {
    key: 'افشات_افلام',
    title: '🎬 أفشات أفلام مصرية (30 استيكر)',
    desc: 'عادل إمام، اللمبي، الكبير أوي، وإبراهيم الأبيض — متحركة وعربي 100%',
    items: buildArabicItems([
      'اللمبي — يا لهوي يا خرابي', 'عادل إمام — متعودة دايما', 'الكبير أوي — يا مراري',
      'إبراهيم الأبيض — مفيش الكلام ده', 'حزلقوم — إيه ده يا عم', 'سمير غانم — يا خراشي',
      'الناظر — عاشور عملها', 'مرجان أحمد مرجان — الحلزونة', 'فول الصين العظيم — محيي الشرقاوي',
      'جاءنا البيان التالي — نادر سيف الدين', 'تيتة رهيبة — يا نهار أبيض', 'عسل أسود — مصر حلوة يا عم',
      'إكس لارج — يا ساتر يارب', 'طير إنت — بهيج', 'لا تراجع ولا استسلام — حزلقوم',
      'بوحة — الصباح يا معلم', 'الباشا تلميذ — بسيوني', 'أبو علي — يا ولا',
      'صعيدي في الجامعة — خلف', 'اللمبي — في إيه يا عم', 'الكبير — فزاع يا فزاع',
      'عادل إمام — أنا بخاف من الكلب', 'حسن حسني — يا ابني اسمع', 'طلعت زكريا — إيه الحلاوة دي',
      'بيومي فؤاد — مش فاهم حاجة', 'محمد هنيدي — يا نهار إسوح', 'أحمد حلمي — كده رضا',
      'الزعيم — الدنيا دوارة', 'سعيد صالح — مدرسة المشاغبين', 'إسماعيل ياسين — يا لهوي'
    ])
  },
  '2': {
    key: 'تريندات_تيك',
    title: '📱 تريندات تيك توك مصرية (30 استيكر)',
    desc: 'أشهر ريكوردات وتحديات تيك توك المصرية — متحركة وعربي 100%',
    items: buildArabicItems([
      'دلع تكاتك — زوقو زقة', 'على وضعنا — يا زميلي', 'أنا آسف — يا ريس',
      'ضحك تيك توك — هستيري مصري', 'أنت معلم — وأحنا منك نتعلم', 'إيه العظمة دي — يا فنان',
      'كده كتير — أوي يا جدعان', 'الدنيا باظت — خالص', 'استنى بس — أفهمك',
      'مش معقول — الكلام ده', 'بص شوف — بيعمل إيه', 'يا ساتر — يا رب سترك',
      'أحلى مسا — على الرجالة', 'فوق يا عم — اصحى للكلام', 'إنت بتقول إيه — يا راجل',
      'تمام التمام — كله في السليم', 'ماشي يا سيدي — هنشوف', 'الروقان — على الآخر',
      'شغل عالي — جداً يا نجم', 'مية مية — ولا فراخ الجمعية', 'يا بختك — يا عم',
      'كلام كبار — متقربش', 'إحنا هنا — ومسيطرين', 'ثانية واحدة — راجعلك',
      'قشطة عليك — يا معلم', 'هوبا — يلا بينا', 'سيبك من ده — وركز',
      'يا سلام — على الإبداع', 'من الآخر — خلصت', 'كله تمام — يا فندم'
    ])
  },
  '3': {
    key: 'كورة_وتحفيل',
    title: '⚽ تحفيل كورة مصري (30 استيكر)',
    desc: 'أفشات المعلقين والأهلي والزمالك — متحركة وعربي 100%',
    items: buildArabicItems([
      'القاضية ممكن — مدحت شلبي', 'يا نهار أبيض — عصام الشوالي', 'جووول عالمي — يا سلام',
      'إحنا أسياد — أفريقيا', 'حطها في المقص — يا فنان', 'فين الخصم — مش شايفه',
      'الكورة — جول يا حبيبي', 'أهلاوي — وأفتخر', 'زملكاوي — ملكي',
      'التالتة شمال — بتهز جبال', 'حارس — ولا في الأحلام', 'تسلل واضح — يا حكم',
      'ضربة جزاء — مستحقة', 'كارت أحمر — بره', 'هاتريك — تاريخي',
      'دوري الأبطال — في الجزيرة', 'تحفيل رسمي — على الجروب', 'الماتش خلص — مبروك',
      'ريمونتادا — ولا أروع', 'صاروخ — أرض جو', 'تيكي تاكا — مصرية',
      'كابتن مصر — الأسطورة', 'الجمهور — مولعها', 'صفارة النهاية — انتصرنا',
      'فرحة الفوز — ملهاش مثيل', 'دفاع حديدي — ممنوع المرور', 'تمريرة سحرية — يا لعيب',
      'كأس البطولة — بتاعنا', 'ملعب النار — ولع', 'يلا — على العالمية'
    ])
  },
  '4': {
    key: 'ريأكشنات_ضحك',
    title: '😂 ريأكشنات وضحك مصري (30 استيكر)',
    desc: 'ردود وريأكشنات عربية متحركة ومضحكة للشات',
    items: buildArabicItems([
      'ضحكة شريرة — هههههه', 'يا صدمتي — فيكم', 'تصفيق حار — برافو',
      'جرس إنذار — خطر', 'مش قادر — من الضحك', 'حصل خير — ولا يهمك',
      'إيه ده — بجد ولا هزار', 'أنا بره — الليلة دي', 'اسكت خالص — متتكلمش',
      'يا لهوي — الحقونا', 'عين الحسود — فيها عود', 'بصراحة — عندك حق',
      'كفك — يا صاحبي', 'صباح الفل — والياسمين', 'تصبحوا — على خير',
      'مين اللي قال — كده', 'أنا جيت — وسعولي', 'سلام عليكم — يا رجالة',
      'مع السلامة — يا غالي', 'نورت الجروب — يا نجم', 'فكرة عبقرية — جداً',
      'مفيش فايدة — خلاص', 'ربنا يهديك — يا عم', 'دمك خفيف — أوي',
      'حبيبي يا غالي — تسلم', 'أحلى تحية — للجميع', 'مفاجأة — غير متوقعة',
      'صمت تام — هدوء', 'استغفر الله — العظيم', 'الحمد لله — دائماً'
    ])
  }
};

async function fetchRealEgyptianVisualWebp(item, packTitle, usedImageUrls = new Set()) {
  for (const q of [`${item.title} ميم`, item.title, 'ميمز مصرية مضحكة']) {
    try {
      const r = await fetch(`https://api.siputzx.my.id/api/s/pinterest?query=${encodeURIComponent(q)}`, {
        signal: AbortSignal.timeout(8000)
      });
      if (!r.ok) continue;
      const d = await r.json();
      const picks = (d?.data || []).filter(x => {
        const u = x?.gif_url || x?.image_url || x?.url;
        return u && !usedImageUrls.has(u);
      });
      if (!picks.length) continue;
      const pick = picks[Math.floor(Math.random() * Math.min(8, picks.length))];
      const mediaUrl = pick.gif_url || pick.image_url || pick.url;
      usedImageUrls.add(mediaUrl);
      const ir = await fetch(mediaUrl, { headers: { 'User-Agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(10000) });
      if (!ir.ok) continue;
      const imgBuf = Buffer.from(await ir.arrayBuffer());
      if (imgBuf.length > 2000) {
        return await animateImageBufferToWebp(imgBuf, { pack: packTitle, author: config.developer });
      }
    } catch {}
  }
  return await makeAnimatedStickerWebp(item.title, item.subtitle, item.color, { pack: packTitle, author: config.developer });
}

async function fetchUniqueVideoForItem(query, usedVideoIds = new Set()) {
  try {
    const out = await ytdlp(['--flat-playlist', '--no-warnings', '--print', 'id', `ytsearch5:${query}`], 20000);
    const ids = out.trim().split(/\s+/).filter(id => id && !usedVideoIds.has(id));
    if (ids.length) {
      const chosenId = ids[0];
      usedVideoIds.add(chosenId);
      return await fetchFile('video', `https://youtu.be/${chosenId}`);
    }
  } catch {}
  return await fetchFile('video', query);
}

async function fetchArabicSoundBuffer(item) {
  try {
    const audioPath = await fetchFile('audio', item.query);
    try {
      const buf = fs.readFileSync(audioPath);
      if (buf.length > 2000) return buf;
    } finally {
      try { fs.unlinkSync(audioPath); } catch {}
    }
  } catch (e) {
    console.log('[حزمة_مصرية صوت]:', item.query, e?.message);
  }
  // بديل عربي سريع: البحث في MyInstants بالاسم العربي مباشرة
  for (const q of [item.title, item.query]) {
    try {
      const r = await fetch(`https://www.myinstants.com/en/search/?name=${encodeURIComponent(q)}`, {
        headers: { 'User-Agent': 'Mozilla/5.0' },
        signal: AbortSignal.timeout(8000)
      });
      const html = await r.text();
      const match = html.match(/\/media\/sounds\/[^'"\s]+\.mp3/);
      if (match) {
        const mp3 = await fetch(`https://www.myinstants.com${match[0]}`, {
          headers: { 'User-Agent': 'Mozilla/5.0' },
          signal: AbortSignal.timeout(12000)
        });
        if (mp3.ok) return Buffer.from(await mp3.arrayBuffer());
      }
    } catch {}
  }
  throw new Error('تعذر جلب الصوت العربي');
}

export default [
  {
    name: 'تيك_ستيكر',
    aliases: ['تيك_ملصق', 'ttsticker', 'ملصق_تيك'],
    desc: 'تحويل فيديو تيك توك (رابط أو عدة روابط) مباشرة إلى Sound Sticker أصلي ناطق بالصوت',
    usage: ['.تيك_ستيكر <رابط تيك توك أو عدة روابط>'],
    async run({ sock, jid, m, text, quotedText, reply, react }) {
      const src = (text || quotedText || '').trim();
      if (!src) {
        return reply('💡 *طريقة استخدام .تيك_ستيكر:*\nأرسل رابط تيك توك (أو عدة روابط تيك توك معاً):\nمثال: `.تيك_ستيكر https://vt.tiktok.com/...`');
      }
      const urls = [...new Set(src.match(/https?:\/\/[^\s]+tiktok\.com[^\s]*/gi) || [])];
      const targets = urls.length ? urls.slice(0, 15) : [isUrl(src) ? src : `${src} تيك توك مصري`];

      await react('⏳');
      await reply(`🎬 *جاري سحب (${targets.length}) فيديو تيك توك وتحويله إلى Sound Sticker أصلي متحرك...* 🔊`);
      let sent = 0;
      for (const q of targets) {
        try {
          const filePath = await fetchFile('video', q);
          try {
            const videoBuf = fs.readFileSync(filePath);
            const anim = await videoToAnimatedWebp(videoBuf, { durationSec: 10 });
            let oggBuf = null;
            try { oggBuf = await toTwoPassOpus(videoBuf, 'mp4', { durationSec: 10 }); } catch {}
            await sendNativeSoundSticker(sock, jid, m, { webpBuf: anim.buffer, oggBuf, isAnimated: true, size: anim.size });
            sent++;
            await new Promise(r => setTimeout(r, 1500));
          } finally {
            try { fs.unlinkSync(filePath); } catch {}
          }
        } catch (e) {
          console.log('[تيك_ستيكر]:', q, e?.message);
        }
      }
      if (!sent) return reply('❌ تعذر سحب فيديو تيك توك من الرابط. تأكد أن الرابط صحيح وعام.');
      await react('✅');
    }
  },

  {
    name: 'حزمة_مصرية',
    aliases: ['حزمة_صوتية', 'حزم_مصرية', 'egy_pack'],
    desc: 'إرسال استيكرات فيديوهات مصرية متحركة بصوتها الحقيقي (أو حزمة مجمّعة من 30 استيكر)',
    usage: ['.حزمة_مصرية [1-4] | .حزمة_مصرية [1-4] 30 | .حزمة_مصرية [1-4] حزمة'],
    async run({ sock, jid, m, text, reply, react }) {
      const wantBundle = /\bحزمة\b/.test(text || '');
      const wantRandom = /\bعشوائي\b/.test(text || '');
      const wantAll = /\bالكل\b/.test(text || '');
      let rawClean = (text || '').replace(/\b(حزمة|الكل|صوت|عشوائي)\b/g, '').trim();
      const parts = rawClean.split(/\s+/).filter(Boolean);
      const q = (parts[0] || '').toLowerCase();
      const requestedCount = wantAll ? 30 : (parts[1] && /^\d+$/.test(parts[1]) ? Math.min(30, Math.max(1, parseInt(parts[1], 10))) : 5);

      const pack = EGYPTIAN_PACKS[q] || Object.values(EGYPTIAN_PACKS).find(p => p.key === q || p.title.includes(q));

      if (!q || !pack) {
        const list = Object.entries(EGYPTIAN_PACKS)
          .map(([num, p]) => `│ *[${num}]* ${p.title}\n│    ↳ ${p.desc}\n│    ↳ فيديو بصوت: \`.حزمة_مصرية ${num}\` | عشوائي: \`.حزمة_مصرية ${num} عشوائي\` | مجمّعة: \`.حزمة_مصرية ${num} حزمة\``)
          .join('\n│\n');
        return reply(`╭━━━〔 🇪🇬 *حزم الاستيكرات المصرية المتحركة (30 استيكر)* 〕━━━╮\n│\n${list}\n│\n╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯`);
      }

      await react('🎬');

      if (wantBundle) {
        await reply(`⏳ *جاري تجهيز حزمة "${pack.title}" (30 استيكر متحرك) في حزمة واحدة...* 📦`);
        try {
          const stickers = [];
          for (const item of pack.items.slice(0, MAX_PACK_STICKERS)) {
            const webpBuf = await makeAnimatedStickerWebp(item.title, item.subtitle, item.color, { pack: pack.title, author: config.developer });
            stickers.push({ buffer: webpBuf, isAnimated: true, emojis: ['🇪🇬', '😂', '🔥'] });
          }
          const res = await sendStickerPackBundle(sock, jid, m, {
            name: pack.title,
            publisher: config.developer || 'NO & NO',
            description: pack.desc,
            stickers
          });
          await react('✅');
          if (res.bundled) {
            return reply(`✅ *تم إرسال "${pack.title}" (${res.count} استيكر متحرك) في حزمة واحدة!*`);
          }
        } catch (e) {
          return reply(`❌ تعذر إنشاء الحزمة المجمّعة: ${e.message}`);
        }
        return;
      }

      const pool = wantRandom ? [...pack.items].sort(() => Math.random() - 0.5) : pack.items;
      const itemsToSend = pool.slice(0, requestedCount);
      await reply(`⏳ *جاري سحب فيديوهات ${pack.title} وتحويل كل فيديو لاستيكر متحرك بصوته الحقيقي بدون تكرار (${itemsToSend.length} استيكر)...* 🔊`);
      let sent = 0;
      let lastVidErr = '';
      const usedVideoIds = new Set();
      for (const item of itemsToSend) {
        try {
          // جلب الفيديو المصري الفريد فقط (الاستيكر المتحرك والصوت من نفس الفيديو الحقيقي)
          const videoPath = await fetchUniqueVideoForItem(item.query, usedVideoIds);
          if (!videoPath) continue;
          try {
            const videoBuf = fs.readFileSync(videoPath);
            const anim = await videoToAnimatedWebp(videoBuf, { durationSec: 8, pack: pack.title, author: config.developer });
            let oggBuf = null;
            try { oggBuf = await toTwoPassOpus(videoBuf, 'mp4', { durationSec: 8 }); } catch {}
            await sendNativeSoundSticker(sock, jid, m, { webpBuf: anim.buffer, oggBuf, isAnimated: true, size: anim.size });
            sent++;
            await new Promise(r => setTimeout(r, 1500));
          } finally {
            try { fs.unlinkSync(videoPath); } catch {}
          }
        } catch (err) {
          lastVidErr = err?.message || String(err);
          console.log('[حزمة_مصرية فيديو]:', item.query, lastVidErr);
        }
      }

      if (!sent) {
        return reply(
          `⚠️ *تعذر سحب الفيديوهات من يوتيوب على السيرفر حالياً* (${lastVidErr || 'حماية يوتيوب السحابية'}).\n\n` +
          `💡 *الحل السريع:*\n` +
          `1️⃣ أضف متغير \`YOUTUBE_COOKIES\` في Railway Variables لفتح سحب فيديوهات يوتيوب بلا حظر.\n` +
          `2️⃣ أو أرسل أي رابط تيك توك مع \`.تيك_ستيكر <الرابط>\` أو رد على أي فيديو بـ \`.استيكر_صوتي\` وسيتحول فوراً!`
        );
      }
      await react('✅');
      if (requestedCount < 30) {
        return reply(`✅ *تم إرسال ${sent} استيكرات فيديو بصوتها الحقيقي!*\n💡 لإرسال الـ 30 استيكر بالكامل اكتب: \`.حزمة_مصرية ${q} 30\``);
      }
    }
  },

  {
    name: 'انشاء_حزمة',
    aliases: ['انشاء_حزمه', 'create_pack'],
    desc: 'إنشاء حزمة استيكرات خاصة بك (تتسع حتى 30 استيكر وتُرسل كحزمة واحدة)',
    usage: ['.انشاء_حزمة <اسم الحزمة>'],
    async run({ text, sender, pushName, reply }) {
      const name = (text || '').trim();
      if (!name) return reply('💡 اكتب اسم الحزمة الجديدة: `.انشاء_حزمة حزمة_الصحاب`');
      const dbPacks = loadPacks();
      const uid = numOf(sender);
      dbPacks.users[uid] ??= {};
      if (dbPacks.users[uid][name]) {
        return reply(`⚠️ لديك حزمة بنفس الاسم *${name}* بالفعل! استخدم \`.اضف_للحزمة ${name}\` لإضافة استيكرات إليها.`);
      }
      dbPacks.users[uid][name] = { name, author: pushName || uid, createdAt: Date.now(), items: [] };
      savePacks(dbPacks);
      return reply(`✅ *تم إنشاء حزمة "${name}" بنجاح (السعة: 30 استيكر)!*\n\n📌 رد على أي صورة أو فيديو أو استيكر واكتب:\n\`.اضف_للحزمة ${name}\``);
    }
  },

  {
    name: 'اضف_للحزمة',
    aliases: ['اضف_حزمة', 'add_pack'],
    desc: 'إضافة صورة أو فيديو متحرك أو استيكر صوتي إلى حزمتك (حتى 30 استيكر)',
    usage: ['رد على صورة/فيديو/استيكر واكتب: .اضف_للحزمة <اسم الحزمة>'],
    async run({ text, sender, pushName, getMedia, quoted, reply, react }) {
      const name = (text || '').trim();
      if (!name) return reply('💡 اكتب اسم الحزمة بعد الأمر بالرد على الصورة/الفيديو/الاستيكر:\n`.اضف_للحزمة حزمة_الصحاب`');

      const dbPacks = loadPacks();
      const uid = numOf(sender);
      dbPacks.users[uid] ??= {};
      if (!dbPacks.users[uid][name]) {
        dbPacks.users[uid][name] = { name, author: pushName || uid, createdAt: Date.now(), items: [] };
      }
      if (dbPacks.users[uid][name].items.length >= MAX_PACK_STICKERS) {
        return reply(`⚠️ وصلت للحد الأقصى للحزمة الواحدة (${MAX_PACK_STICKERS} استيكر)! أنشئ حزمة جديدة بـ \`.انشاء_حزمة\`.`);
      }

      await react('⏳');
      let webpBuf = null;
      let oggBuf = null;
      let isAnimated = false;
      let size = 512;

      const media = await getMedia(['stickerMessage', 'imageMessage', 'videoMessage']).catch(() => null);
      const qAudioMsg = quoted?.message?.audioStickerMessage?.message?.stickerMessage?.audioMessage ||
                        quoted?.message?.stickerMessage?.audioMessage || null;

      if (media?.type === 'videoMessage') {
        const anim = await videoToAnimatedWebp(media.buffer, { pack: name, author: pushName || config.developer });
        webpBuf = anim.buffer;
        size = anim.size;
        isAnimated = true;
        try { oggBuf = await toTwoPassOpus(media.buffer, 'mp4'); } catch {}
      } else if (media?.type === 'imageMessage') {
        webpBuf = await imageToStaticWebp(media.buffer, { pack: name, author: pushName || config.developer });
      } else if (media?.type === 'stickerMessage') {
        webpBuf = addStickerExif(media.buffer, name, pushName || config.developer);
        isAnimated = Boolean(quoted?.message?.stickerMessage?.isAnimated);
        if (qAudioMsg) {
          try { oggBuf = await downloadMediaMessage({ message: { audioMessage: qAudioMsg } }, 'buffer', {}); } catch {}
        }
      } else {
        return reply('↩️ رد على صورة أو فيديو أو استيكر لإضافته إلى الحزمة!');
      }

      dbPacks.users[uid][name].items.push({
        webp: webpBuf.toString('base64'),
        ogg: oggBuf ? oggBuf.toString('base64') : null,
        isAnimated,
        size
      });
      savePacks(dbPacks);
      await react('✅');
      return reply(`✅ *تمت إضافة الاستيكر ${oggBuf ? '(الصوتي 🔊)' : isAnimated ? '(المتحرك 🎬)' : ''} إلى حزمة "${name}"!*\n📦 الإجمالي الآن: *${dbPacks.users[uid][name].items.length} / ${MAX_PACK_STICKERS}*`);
    }
  },

  {
    name: 'حزمتي',
    aliases: ['حزمي', 'عرض_حزمة', 'my_packs', 'تصدير_حزمة'],
    desc: 'عرض حزمك أو إرسال أي حزمة مجمّعة في حزمة ملصقات واحدة',
    usage: ['.حزمتي [اسم الحزمة] | .حزمتي <الاسم> صوت'],
    async run({ sock, jid, m, text, sender, reply, react }) {
      const dbPacks = loadPacks();
      const uid = numOf(sender);
      const myPacks = dbPacks.users[uid] || {};
      const names = Object.keys(myPacks);
      const wantSound = /\bصوت\b/.test(text || '');
      const q = (text || '').replace(/\bصوت\b/g, '').trim();

      if (!q) {
        if (!names.length) {
          return reply('📦 ليس لديك حزم بعد!\nأنشئ أول حزمة لك بالأمر:\n`.انشاء_حزمة حزمتي_الاولى`');
        }
        const lines = names.map((n, i) => `│ ${i + 1}. *${n}* (${myPacks[n].items.length}/${MAX_PACK_STICKERS} استيكر)`).join('\n');
        return reply(`╭━━━〔 📦 *حزم الاستيكرات الخاصة بك* 〕━━━╮\n│\n${lines}\n│\n│ 💡 لإرسال حزمة مجمّعة: \`.حزمتي <الاسم>\`\n│ 💡 لإرسالها بالصوت: \`.حزمتي <الاسم> صوت\`\n│ 💡 لحذف حزمة: \`.حذف_حزمة <الاسم>\`\n│ 💡 لتغيير الاسم: \`.تغيير_اسم_الحزمة القديم | الجديد\`\n│ 💡 لدمج حزمتين: \`.دمج_حزم حزمة1 + حزمة2\`\n╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯`);
      }

      const pack = myPacks[q];
      if (!pack) return reply(`❌ لا توجد حزمة باسم "${q}" في حسابك.`);
      if (!pack.items.length) return reply(`⚠️ الحزمة "${q}" فارغة! أضف إليها استيكرات بـ \`.اضف_للحزمة ${q}\`.`);

      await react('📦');
      if (wantSound) {
        for (const it of pack.items) {
          await sendNativeSoundSticker(sock, jid, m, {
            webpBuf: Buffer.from(it.webp, 'base64'),
            oggBuf: it.ogg ? Buffer.from(it.ogg, 'base64') : null,
            isAnimated: !!it.isAnimated,
            size: it.size || 512
          });
        }
      } else {
        const stickers = pack.items.map(it => ({ buffer: Buffer.from(it.webp, 'base64'), isAnimated: !!it.isAnimated }));
        await sendStickerPackBundle(sock, jid, m, {
          name: pack.name,
          publisher: pack.author || config.developer,
          description: `حزمة ${pack.name} (${pack.items.length} استيكر)`,
          stickers
        });
      }
      await react('✅');
    }
  },

  {
    name: 'حزم_الجروب',
    aliases: ['مكتبة_الحزم', 'نشر_حزمة', 'public_packs'],
    desc: 'مكتبة حزم الاستيكرات المشتركة بين الأعضاء ونشر حزمك للجميع',
    usage: ['.حزم_الجروب | .حزم_الجروب نشر <اسم حزمتك> | .حزم_الجروب <اسم الحزمة>'],
    async run({ sock, jid, m, args, text, sender, reply, react }) {
      const dbPacks = loadPacks();
      dbPacks.public ??= {};
      const uid = numOf(sender);

      if (args[0] === 'نشر' && args[1]) {
        const packName = args.slice(1).join(' ').trim();
        const mine = dbPacks.users[uid]?.[packName];
        if (!mine || !mine.items.length) {
          return reply(`❌ تأكد أن لديك حزمة غير فارغة باسم "${packName}" قبل نشرها.`);
        }
        dbPacks.public[packName] = mine;
        savePacks(dbPacks);
        return reply(`🌐 *تم نشر حزمة "${packName}" في مكتبة الحزم العامة بنجاح!* يمكن للجميع تحميلها مجمّعة عبر \`.حزم_الجروب ${packName}\``);
      }

      const q = (text || '').trim();
      const pubNames = Object.keys(dbPacks.public);
      if (!q) {
        if (!pubNames.length) {
          return reply('🌐 مكتبة الحزم العامة فارغة حالياً!\nانشر حزمتك الخاصة بالأمر: `.حزم_الجروب نشر <اسم الحزمة>`\nأو جرب الحزم المصرية المتحركة: `.حزمة_مصرية`');
        }
        const lines = pubNames.map((n, i) => `│ ${i + 1}. *${n}* — بواسطة ${dbPacks.public[n].author} (${dbPacks.public[n].items.length} استيكر)`).join('\n');
        return reply(`╭━━━〔 🌐 *مكتبة حزم المجتمع* 〕━━━╮\n│\n${lines}\n│\n│ 💡 لتحميل حزمة مجمّعة اكتب: \`.حزم_الجروب <الاسم>\`\n╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯`);
      }

      const pubPack = dbPacks.public[q];
      if (!pubPack) return reply(`❌ لا توجد حزمة منشورة باسم "${q}".`);
      await react('📦');
      const stickers = pubPack.items.map(it => ({ buffer: Buffer.from(it.webp, 'base64'), isAnimated: !!it.isAnimated }));
      await sendStickerPackBundle(sock, jid, m, {
        name: pubPack.name,
        publisher: pubPack.author || config.developer,
        description: `حزمة مجتمع NO & NO`,
        stickers
      });
      await react('✅');
    }
  },

  {
    name: 'حذف_من_الحزمة',
    aliases: ['ازالة_من_الحزمة'],
    desc: 'حذف استيكر محدد برقمه من حزمتك الخاصة',
    usage: ['.حذف_من_الحزمة <اسم الحزمة> <رقم الاستيكر>'],
    async run({ args, sender, reply }) {
      if (args.length < 2) return reply('💡 مثال: `.حذف_من_الحزمة حزمتي 3`');
      const idx = parseInt(args[args.length - 1], 10);
      const name = args.slice(0, -1).join(' ').trim();
      const dbPacks = loadPacks();
      const uid = numOf(sender);
      const pack = dbPacks.users[uid]?.[name];
      if (!pack) return reply(`❌ لا توجد حزمة باسم "${name}".`);
      if (isNaN(idx) || idx < 1 || idx > pack.items.length) return reply(`❌ أدخل رقم استيكر صحيح من 1 إلى ${pack.items.length}.`);
      pack.items.splice(idx - 1, 1);
      savePacks(dbPacks);
      return reply(`🗑️ تم حذف الاستيكر رقم (${idx}) من حزمة "${name}". المتبقي: *${pack.items.length}* استيكر.`);
    }
  },

  {
    name: 'حذف_حزمة',
    aliases: ['مسح_حزمة'],
    desc: 'حذف حزمة استيكرات كاملة من حسابك',
    usage: ['.حذف_حزمة <اسم الحزمة>'],
    async run({ text, sender, reply }) {
      const name = (text || '').trim();
      if (!name) return reply('💡 اكتب اسم الحزمة المراد حذفها: `.حذف_حزمة حزمتي`');
      const dbPacks = loadPacks();
      const uid = numOf(sender);
      if (!dbPacks.users[uid]?.[name]) return reply(`❌ لا توجد حزمة باسم "${name}".`);
      delete dbPacks.users[uid][name];
      savePacks(dbPacks);
      return reply(`🗑️ تم حذف الحزمة "${name}" بالكامل بنجاح.`);
    }
  },

  {
    name: 'تغيير_اسم_الحزمة',
    aliases: ['اعادة_تسمية_حزمة'],
    desc: 'تغيير اسم أي حزمة استيكرات خاصة بك',
    usage: ['.تغيير_اسم_الحزمة الاسم_القديم | الاسم_الجديد'],
    async run({ text, sender, reply }) {
      const parts = (text || '').split('|').map(s => s.trim()).filter(Boolean);
      if (parts.length < 2) return reply('💡 اكتب الاسم القديم ثم الجديد مفصولين بـ `|`:\n`.تغيير_اسم_الحزمة حزمتي | حزمة الصحاب`');
      const [oldName, newName] = parts;
      const dbPacks = loadPacks();
      const uid = numOf(sender);
      if (!dbPacks.users[uid]?.[oldName]) return reply(`❌ لا توجد حزمة باسم "${oldName}".`);
      dbPacks.users[uid][newName] = { ...dbPacks.users[uid][oldName], name: newName };
      delete dbPacks.users[uid][oldName];
      savePacks(dbPacks);
      return reply(`✅ تم تغيير اسم الحزمة من *"${oldName}"* إلى *"${newName}"* بنجاح!`);
    }
  },

  {
    name: 'دمج_حزم',
    aliases: ['دمج_الحزم'],
    desc: 'دمج حزمتين من حزمك في حزمة واحدة (بحد أقصى 30 استيكر)',
    usage: ['.دمج_حزم حزمة1 + حزمة2'],
    async run({ text, sender, pushName, reply }) {
      const parts = (text || '').split('+').map(s => s.trim()).filter(Boolean);
      if (parts.length < 2) return reply('💡 مثال: `.دمج_حزم حزمة1 + حزمة2`');
      const [p1, p2] = parts;
      const dbPacks = loadPacks();
      const uid = numOf(sender);
      const pack1 = dbPacks.users[uid]?.[p1];
      const pack2 = dbPacks.users[uid]?.[p2];
      if (!pack1 || !pack2) return reply('❌ تأكد من وجود الحزمتين في حسابك أولاً.');
      const mergedName = `${p1}_${p2}`.slice(0, 28);
      const combined = [...pack1.items, ...pack2.items].slice(0, MAX_PACK_STICKERS);
      dbPacks.users[uid][mergedName] = { name: mergedName, author: pushName || uid, createdAt: Date.now(), items: combined };
      savePacks(dbPacks);
      return reply(`✅ *تم دمج الحزمتين في "${mergedName}" (${combined.length} استيكر)!*\n💡 لإرسالها مجمّعة: \`.حزمتي ${mergedName}\``);
    }
  },

  {
    name: 'تفاصيل_الحزمة',
    aliases: ['محتوى_الحزمة', 'pack_info'],
    desc: 'عرض قائمة كل الاستيكرات داخل حزمة محددة ونوع كل استيكر (صوتي/متحرك/ثابت)',
    usage: ['.تفاصيل_الحزمة <اسم الحزمة>'],
    async run({ text, sender, reply }) {
      const name = (text || '').trim();
      if (!name) return reply('💡 اكتب اسم الحزمة: `.تفاصيل_الحزمة حزمتي`');
      const dbPacks = loadPacks();
      const uid = numOf(sender);
      const pack = dbPacks.users[uid]?.[name] || dbPacks.public?.[name];
      if (!pack) return reply(`❌ لا توجد حزمة باسم "${name}".`);
      if (!pack.items.length) return reply(`⚠️ الحزمة "${name}" فارغة حالياً.`);
      const lines = pack.items.map((it, i) => {
        const tag = it.ogg ? '🔊 صوتي' : it.isAnimated ? '🎬 متحرك' : '🖼️ ثابت';
        return `│ [${String(i + 1).padStart(2, '0')}] ${tag}`;
      }).join('\n');
      return reply(`╭━━━〔 📦 *تفاصيل حزمة: ${pack.name}* (${pack.items.length}/${MAX_PACK_STICKERS}) 〕━━━╮\n│ 👤 *المؤلف:* ${pack.author || 'غير معروف'}\n│\n${lines}\n│\n│ 💡 لحذف رقم معين: \`.حذف_من_الحزمة ${pack.name} <الرقم>\`\n╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯`);
    }
  },

  {
    name: 'نسخ_حزمة',
    aliases: ['استيراد_حزمة', 'clone_pack'],
    desc: 'نسخ أي حزمة من مكتبة الجروب العامة إلى حزمك الخاصة للتعديل عليها',
    usage: ['.نسخ_حزمة <اسم الحزمة العامة>'],
    async run({ text, sender, pushName, reply }) {
      const name = (text || '').trim();
      if (!name) return reply('💡 اكتب اسم الحزمة من مكتبة الجروب: `.نسخ_حزمة <الاسم>`');
      const dbPacks = loadPacks();
      const pubPack = dbPacks.public?.[name];
      if (!pubPack) return reply(`❌ لا توجد حزمة عامة باسم "${name}" في \`.حزم_الجروب\`.`);
      const uid = numOf(sender);
      dbPacks.users[uid] ??= {};
      const newName = dbPacks.users[uid][name] ? `${name}_نسخة` : name;
      dbPacks.users[uid][newName] = {
        name: newName,
        author: pushName || uid,
        createdAt: Date.now(),
        items: [...pubPack.items]
      };
      savePacks(dbPacks);
      return reply(`✅ *تم نسخ حزمة "${name}" إلى حسابك باسم "${newName}" (${pubPack.items.length} استيكر)!*\n💡 أرسلها الآن بـ: \`.حزمتي ${newName}\``);
    }
  }
];
