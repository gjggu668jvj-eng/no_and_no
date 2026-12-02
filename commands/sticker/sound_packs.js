// ══════════════════════════════════════════════════════════════
// 🎨 NO & NO - EGYPTIAN SOUND STICKER PACKS & CUSTOM PACKS
// ══════════════════════════════════════════════════════════════

import fs from 'fs';
import path from 'path';
import sharp from 'sharp';
import { downloadMediaMessage } from '@whiskeysockets/baileys';
import {
  addStickerExif,
  videoToAnimatedWebp,
  imageToStaticWebp,
  toTwoPassOpus,
  sendNativeSoundSticker
} from '../../lib/sound_sticker.js';
import { fetchFile } from '../downloads/download.js';
import { isUrl, numOf } from '../../lib/utils.js';
import config from '../../config.js';

const PACKS_FILE = path.join(process.cwd(), 'database', 'sticker_packs.json');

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

function makePackCoverSvg(title, subtitle, bg1 = '#0f172a', bg2 = '#4f46e5') {
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${bg1}"/><stop offset="100%" stop-color="${bg2}"/></linearGradient></defs>
    <rect width="512" height="512" rx="90" fill="url(#g)"/>
    <rect x="24" y="24" width="464" height="464" rx="74" fill="none" stroke="#38bdf8" stroke-width="6" stroke-opacity="0.7"/>
    <text x="256" y="195" font-size="64" text-anchor="middle" fill="#ffffff" font-family="Tahoma, Arial, sans-serif" font-weight="bold">🔊</text>
    <text x="256" y="285" font-size="38" text-anchor="middle" fill="#ffffff" font-family="Tahoma, Arial, sans-serif" font-weight="bold">${esc(title)}</text>
    <text x="256" y="345" font-size="24" text-anchor="middle" fill="#bae6fd" font-family="Tahoma, Arial, sans-serif">${esc(subtitle)}</text>
    <text x="256" y="435" font-size="20" text-anchor="middle" fill="#38bdf8" font-family="Tahoma, Arial, sans-serif">NO &amp; NO • 2030</text>
  </svg>`;
}

export const EGYPTIAN_PACKS = {
  '1': {
    key: 'افشات_افلام',
    title: '🎬 أفشات أفلام مصرية',
    desc: 'عادل إمام، اللمبي، الكبير أوي، وإبراهيم الأبيض',
    items: [
      { label: 'اللمبي — يا لهوي يا خرابي', query: 'اللمبي يالهوي مضحك', miQuery: 'el lemby', color: '#7c3aed' },
      { label: 'عادل إمام — متعودة دايما', query: 'عادل امام متعودة دايما', miQuery: 'adel imam', color: '#0284c7' },
      { label: 'الكبير أوي — يا مراري', query: 'الكبير اوي يا مراري', miQuery: 'el kabeer', color: '#059669' },
      { label: 'ابراهيم الابيض — مفيش الكلام ده', query: 'ابراهيم الابيض مفيش الكلام ده', miQuery: 'egyptian meme', color: '#dc2626' }
    ]
  },
  '2': {
    key: 'تريندات_تيك',
    title: '📱 تريندات تيك توك مصرية',
    desc: 'أشهر ريكوردات وتحديات تيك توك المصرية المنتشرة',
    items: [
      { label: 'دلع تكاتك', query: 'دلع تكاتك', miQuery: 'egyptian tiktok', color: '#db2777' },
      { label: 'على وضعنا يا زميلي', query: 'على وضعنا تيك توك مصري', miQuery: 'arabic meme', color: '#4f46e5' },
      { label: 'انا اسف يا ريس', query: 'انا اسف ياريس ميم مصري', miQuery: 'arabic funny', color: '#0d9488' },
      { label: 'صوت ضحك تيك توك مصري', query: 'ضحك هستيري مصري تيك توك', miQuery: 'arabic laugh', color: '#ea580c' }
    ]
  },
  '3': {
    key: 'كورة_وتحفيل',
    title: '⚽ تحفيل كورة مصري',
    desc: 'أفشات المعلقين والأهلي والزمالك للتحفيل',
    items: [
      { label: 'القاضية ممكن — مدحت شلبي', query: 'القاضية ممكن مدحت شلبي', miQuery: 'medhat shalaby', color: '#b91c1c' },
      { label: 'يا نهار ابيض — عصام الشوالي', query: 'عصام الشوالي يا نهار ابيض', miQuery: 'goal celebration', color: '#2563eb' },
      { label: 'جووول عالمي', query: 'تعليق مدحت شلبي هدف', miQuery: 'siuuu', color: '#16a34a' },
      { label: 'احنا اسياد افريقيا', query: 'تحفيل كورة مصري', miQuery: 'referee whistle', color: '#9333ea' }
    ]
  },
  '4': {
    key: 'ريأكشنات_ضحك',
    title: '😂 ريأكشنات وضحك سريع',
    desc: 'ردود صوتية سريعة للشات والمقالب',
    items: [
      { label: 'ضحكة شريرة', query: 'ضحكة شريرة ميم', miQuery: 'laugh', color: '#1e293b' },
      { label: 'صوت صدمة — وات ذا هيل', query: 'what the hell meme sound', miQuery: 'what the hell', color: '#7c2d12' },
      { label: 'تصفيق وتشجيع', query: 'تصفيق وتشجيع مؤثرات', miQuery: 'applause', color: '#0369a1' },
      { label: 'صوت جرس انذار مضحك', query: 'funny alarm sound effect', miQuery: 'alarm', color: '#be123c' }
    ]
  }
};

async function fetchPackAudioBuffer(item) {
  // 1. محرك الصوتيات الرئيسي (SoundCloud Direct / yt-dlp)
  try {
    const audioPath = await fetchFile('audio', item.query);
    try {
      const buf = fs.readFileSync(audioPath);
      if (buf.length > 2000) return buf;
    } finally {
      try { fs.unlinkSync(audioPath); } catch {}
    }
  } catch (e) {
    console.log('[حزمة_مصرية fetchFile fallback]:', item.query, e?.message);
  }
  // 2. بديل سحابي مضمون 100%: MyInstants Direct MP3
  const q = item.miQuery || item.query;
  const r = await fetch(`https://www.myinstants.com/en/search/?name=${encodeURIComponent(q)}`, {
    headers: { 'User-Agent': 'Mozilla/5.0' },
    signal: AbortSignal.timeout(10000)
  });
  const html = await r.text();
  const match = html.match(/\/media\/sounds\/[^'"\s]+\.mp3/);
  if (!match) throw new Error('لم يتم العثور على مقطع صوتي');
  const mp3Res = await fetch(`https://www.myinstants.com${match[0]}`, {
    headers: { 'User-Agent': 'Mozilla/5.0' },
    signal: AbortSignal.timeout(15000)
  });
  if (!mp3Res.ok) throw new Error(`HTTP ${mp3Res.status}`);
  return Buffer.from(await mp3Res.arrayBuffer());
}

export default [
  {
    name: 'تيك_ستيكر',
    aliases: ['تيك_ملصق', 'ttsticker', 'ملصق_تيك'],
    desc: 'تحويل أي فيديو تيك توك مباشرة إلى Sound Sticker أصلي ناطق بالصوت',
    usage: ['.تيك_ستيكر <رابط تيك توك أو اسم تريند>'],
    async run({ sock, jid, m, text, reply, react }) {
      if (!text) {
        return reply('💡 *طريقة استخدام .تيك_ستيكر:*\nأرسل رابط تيك توك أو اسم مقطع مشهور:\nمثال: `.تيك_ستيكر https://vt.tiktok.com/...`');
      }
      await react('⏳');
      await reply('🎬 *جاري سحب فيديو تيك توك وتحويله إلى Sound Sticker أصلي...* 🔊');
      try {
        const q = isUrl(text.trim()) ? text.trim() : `${text.trim()} tiktok`;
        const filePath = await fetchFile('video', q);
        try {
          const videoBuf = fs.readFileSync(filePath);
          const anim = await videoToAnimatedWebp(videoBuf, { durationSec: 10 });
          let oggBuf = null;
          try { oggBuf = await toTwoPassOpus(videoBuf, 'mp4', { durationSec: 10 }); } catch {}
          await sendNativeSoundSticker(sock, jid, m, { webpBuf: anim.buffer, oggBuf, isAnimated: true, size: anim.size });
          await react('✅');
        } finally {
          try { fs.unlinkSync(filePath); } catch {}
        }
      } catch (e) {
        return reply(`❌ تعذر تحويل مقطع تيك توك: ${e.message}`);
      }
    }
  },

  {
    name: 'حزمة_مصرية',
    aliases: ['حزمة_صوتية', 'حزم_مصرية', 'egy_pack'],
    desc: 'إرسال حزم استيكرات صوتية مصرية جاهزة (أفشات أفلام، تريندات تيك توك، كورة، وريأكشنات)',
    usage: ['.حزمة_مصرية [1-4 أو اسم القسم مثل: تريندات_تيك]'],
    async run({ sock, jid, m, text, reply, react }) {
      const q = (text || '').trim().toLowerCase();
      const pack = EGYPTIAN_PACKS[q] || Object.values(EGYPTIAN_PACKS).find(p => p.key === q || p.title.includes(q));

      if (!q || !pack) {
        const list = Object.entries(EGYPTIAN_PACKS)
          .map(([num, p]) => `│ *[${num}]* ${p.title}\n│    ↳ ${p.desc} (\`.حزمة_مصرية ${num}\`)`)
          .join('\n│\n');
        return reply(`╭━━━〔 🇪🇬 *حزم الاستيكرات الصوتية المصرية* 〕━━━╮\n│\n${list}\n│\n╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯`);
      }

      await react('🔊');
      await reply(`⏳ *جاري تجهيز وإرسال ${pack.title} (${pack.items.length} استيكرات صوتية)...*`);

      let sent = 0;
      let lastErr = '';
      for (const item of pack.items) {
        try {
          const audioBuf = await fetchPackAudioBuffer(item);
          const oggBuf = await toTwoPassOpus(audioBuf, 'mp3', { durationSec: 10 });
          const svg = makePackCoverSvg(item.label.split('—')[0].trim(), item.label.split('—')[1]?.trim() || 'اضغط للتشغيل 🔊', '#0f172a', item.color);
          const webpBuf = addStickerExif(await sharp(Buffer.from(svg)).webp({ quality: 85 }).toBuffer(), pack.title, config.developer);
          await sendNativeSoundSticker(sock, jid, m, { webpBuf, oggBuf, isAnimated: false, size: 512 });
          sent++;
        } catch (err) {
          lastErr = err?.message || String(err);
          console.error('[حزمة_مصرية item error]:', item.label, lastErr);
        }
      }

      if (!sent) return reply(`❌ تعذر جلب مقاطع هذه الحزمة حالياً (${lastErr || 'خطأ غير متوقع'})، حاول مرة أخرى بعد لحظات.`);
      await react('✅');
    }
  },

  {
    name: 'انشاء_حزمة',
    aliases: ['انشاء_حزمه', 'create_pack'],
    desc: 'إنشاء حزمة استيكرات خاصة بك (تدعم الاستيكرات العادية والصوتية)',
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
      dbPacks.users[uid][name] = {
        name,
        author: pushName || uid,
        createdAt: Date.now(),
        items: []
      };
      savePacks(dbPacks);
      return reply(`✅ *تم إنشاء حزمة "${name}" بنجاح!*\n\n📌 الآن رد على أي صورة أو فيديو أو استيكر (حتى لو بصوت) واكتب:\n\`.اضف_للحزمة ${name}\``);
    }
  },

  {
    name: 'اضف_للحزمة',
    aliases: ['اضف_حزمة', 'add_pack'],
    desc: 'إضافة صورة أو فيديو أو استيكر صوتي إلى حزمتك بالرد على الرسالة',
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
      if (dbPacks.users[uid][name].items.length >= 20) {
        return reply('⚠️ الحد الأقصى للحزمة الواحدة هو 20 استيكر للحفاظ على سرعة السيرفر.');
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
        if (qAudioMsg) {
          try {
            oggBuf = await downloadMediaMessage({ message: { audioMessage: qAudioMsg } }, 'buffer', {});
          } catch {}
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
      return reply(`✅ *تمت إضافة الاستيكر ${oggBuf ? '(الصوتي 🔊)' : ''} إلى حزمة "${name}"!*\n📦 إجمالي الاستيكرات بالحزمة: *${dbPacks.users[uid][name].items.length}*`);
    }
  },

  {
    name: 'حزمتي',
    aliases: ['حزمي', 'عرض_حزمة', 'my_packs'],
    desc: 'عرض حزمك الخاصة أو إرسال استيكرات حزمة معينة فوراً',
    usage: ['.حزمتي [اسم الحزمة]'],
    async run({ sock, jid, m, text, sender, reply, react }) {
      const dbPacks = loadPacks();
      const uid = numOf(sender);
      const myPacks = dbPacks.users[uid] || {};
      const names = Object.keys(myPacks);
      const q = (text || '').trim();

      if (!q) {
        if (!names.length) {
          return reply('📦 ليس لديك حزم بعد!\nأنشئ أول حزمة لك بالأمر:\n`.انشاء_حزمة حزمتي_الاولى`');
        }
        const lines = names.map((n, i) => `│ ${i + 1}. *${n}* (${myPacks[n].items.length} استيكر)`).join('\n');
        return reply(`╭━━━〔 📦 *حزم الاستيكرات الخاصة بك* 〕━━━╮\n│\n${lines}\n│\n│ 💡 لإرسال حزمة اكتب: \`.حزمتي <الاسم>\`\n│ 💡 لنشرها للجميع: \`.حزم_الجروب نشر <الاسم>\`\n╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯`);
      }

      const pack = myPacks[q];
      if (!pack) return reply(`❌ لا توجد حزمة باسم "${q}" في حسابك.`);
      if (!pack.items.length) return reply(`⚠️ الحزمة "${q}" فارغة! أضف إليها استيكرات بـ \`.اضف_للحزمة ${q}\`.`);

      await react('📦');
      await reply(`📦 *جاري إرسال حزمة "${q}" (${pack.items.length} استيكر)...*`);
      for (const it of pack.items) {
        await sendNativeSoundSticker(sock, jid, m, {
          webpBuf: Buffer.from(it.webp, 'base64'),
          oggBuf: it.ogg ? Buffer.from(it.ogg, 'base64') : null,
          isAnimated: !!it.isAnimated,
          size: it.size || 512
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
        return reply(`🌐 *تم نشر حزمة "${packName}" في مكتبة الحزم العامة بنجاح!* يمكن للجميع استخدامها عبر \`.حزم_الجروب ${packName}\``);
      }

      const q = (text || '').trim();
      const pubNames = Object.keys(dbPacks.public);
      if (!q) {
        if (!pubNames.length) {
          return reply('🌐 مكتبة الحزم العامة فارغة حالياً!\nانشر حزمتك الخاصة بالأمر: `.حزم_الجروب نشر <اسم الحزمة>`\nأو جرب الحزم المصرية الجاهزة: `.حزمة_مصرية`');
        }
        const lines = pubNames.map((n, i) => `│ ${i + 1}. *${n}* — بواسطة ${dbPacks.public[n].author} (${dbPacks.public[n].items.length} استيكر)`).join('\n');
        return reply(`╭━━━〔 🌐 *مكتبة حزم المجتمع* 〕━━━╮\n│\n${lines}\n│\n│ 💡 لتحميل حزمة اكتب: \`.حزم_الجروب <الاسم>\`\n╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯`);
      }

      const pubPack = dbPacks.public[q];
      if (!pubPack) return reply(`❌ لا توجد حزمة منشورة باسم "${q}".`);
      await react('📦');
      for (const it of pubPack.items) {
        await sendNativeSoundSticker(sock, jid, m, {
          webpBuf: Buffer.from(it.webp, 'base64'),
          oggBuf: it.ogg ? Buffer.from(it.ogg, 'base64') : null,
          isAnimated: !!it.isAnimated,
          size: it.size || 512
        });
      }
      await react('✅');
    }
  }
];
