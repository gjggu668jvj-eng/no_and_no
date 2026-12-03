// ══════════════════════════════════════════════════════════════
// 🛠️ NO & NO - PRO MEDIA, PDF & DATE TOOLS
// ══════════════════════════════════════════════════════════════

import fs from 'fs';
import os from 'os';
import path from 'path';
import sharp from 'sharp';
import { runFfmpeg } from '../../lib/sound_sticker.js';
import { isUrl } from '../../lib/utils.js';

/**
 * Pure-JS PDF 1.4 builder that embeds a JPEG image as a real single-page PDF.
 */
function buildSingleImagePdf(jpegBuf, width, height) {
  const wPt = Math.max(200, Math.min(800, width));
  const hPt = Math.round((wPt / Math.max(1, width)) * height);
  const contentStream = `q\n${wPt} 0 0 ${hPt} 0 0 cm\n/Im0 Do\nQ\n`;

  const objs = [];
  objs.push(`1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n`);
  objs.push(`2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n`);
  objs.push(`3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${wPt} ${hPt}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>\nendobj\n`);

  const imgHeader = Buffer.from(`4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBuf.length} >>\nstream\n`, 'ascii');
  const imgFooter = Buffer.from(`\nendstream\nendobj\n`, 'ascii');
  objs.push(Buffer.concat([imgHeader, jpegBuf, imgFooter]));
  objs.push(`5 0 obj\n<< /Length ${Buffer.byteLength(contentStream, 'ascii')} >>\nstream\n${contentStream}endstream\nendobj\n`);

  const parts = [Buffer.from('%PDF-1.4\n', 'ascii')];
  const offsets = [0];
  let pos = parts[0].length;
  for (const o of objs) {
    offsets.push(pos);
    const b = Buffer.isBuffer(o) ? o : Buffer.from(o, 'ascii');
    parts.push(b);
    pos += b.length;
  }

  const xrefPos = pos;
  let xref = `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objs.length; i++) {
    xref += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  xref += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF`;
  parts.push(Buffer.from(xref, 'ascii'));
  return Buffer.concat(parts);
}

export default [
  {
    name: 'صوت_لنص',
    aliases: ['تفريغ_صوت', 'whisper', 'stt'],
    desc: 'تحويل أي ريكورد أو ملف صوتي إلى نص مكتوب بدقة عالية عبر Groq Whisper',
    usage: ['رد على ريكورد صوتي واكتب: .صوت_لنص'],
    async run({ getMedia, reply, react }) {
      const media = await getMedia(['audioMessage', 'documentMessage']).catch(() => null);
      if (!media?.buffer) return reply('🎙️ رد على رسالة صوتية أو ريكورد واكتب: *.صوت_لنص*');
      const apiKey = process.env.GROQ_API_KEY;
      if (!apiKey) return reply('❌ مفتاح `GROQ_API_KEY` غير مفعّل في إعدادات السيرفر.');

      await react('🎙️');
      try {
        const form = new FormData();
        form.append('file', new Blob([media.buffer], { type: 'audio/ogg' }), 'voice.ogg');
        form.append('model', 'whisper-large-v3-turbo');
        form.append('language', 'ar');

        const res = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', {
          method: 'POST',
          headers: { Authorization: `Bearer ${apiKey}` },
          body: form,
          signal: AbortSignal.timeout(30000)
        });
        const data = await res.json();
        if (!res.ok || !data?.text) {
          return reply(`❌ تعذر تفريغ الصوت: ${data?.error?.message || res.status}`);
        }
        return reply(`┏━━━〔 🎙️ *تفريغ الصوت لنص (Whisper)* 〕━━━┓\n┃\n┃ ${data.text.trim()}\n┃\n┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛`);
      } catch (e) {
        return reply(`❌ خطأ في تحويل الصوت: ${e.message}`);
      }
    }
  },

  {
    name: 'فحص_رابط',
    aliases: ['تتبع_رابط', 'كشف_رابط', 'unshorten'],
    desc: 'تتبع تحويلات أي رابط مختصر أو مشبوه وكشف الرابط النهائي وحالة HTTPS',
    usage: ['.فحص_رابط <الرابط>'],
    async run({ text, quotedText, reply, react }) {
      const urlMatch = (text || quotedText || '').match(/https?:\/\/[^\s]+/i);
      if (!urlMatch) return reply('🔗 أرسل رابطاً بعد الأمر أو رد على رسالة فيها رابط:\nمثال: `.فحص_رابط https://bit.ly/...`');
      await react('🔍');
      let current = urlMatch[0];
      const hops = [current];
      try {
        for (let i = 0; i < 8; i++) {
          const r = await fetch(current, { method: 'GET', redirect: 'manual', headers: { 'User-Agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(8000) });
          const loc = r.headers.get('location');
          if (r.status >= 300 && r.status < 400 && loc) {
            current = new URL(loc, current).href;
            hops.push(current);
          } else {
            break;
          }
        }
        const isHttps = current.startsWith('https://');
        return reply(`┏━━━〔 🔍 *تقرير فحص وتتبع الرابط* 〕━━━┓\n┃\n┃ 🔢 *عدد التحويلات:* ${hops.length - 1}\n┃ 🔒 *الأمان (HTTPS):* ${isHttps ? 'آمن (HTTPS) ✅' : 'غير مشفر (HTTP) ⚠️'}\n┃ 🎯 *الرابط النهائي:*\n┃ ${current}\n┃\n┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛`);
      } catch (e) {
        return reply(`❌ تعذر فحص الرابط: ${e.message}`);
      }
    }
  },

  {
    name: 'ضغط_فيديو',
    aliases: ['تصغير_فيديو', 'compress_video'],
    desc: 'ضغط وتقليل حجم الفيديو عبر FFmpeg مع الحفاظ على جودة جيدة',
    usage: ['رد على فيديو واكتب: .ضغط_فيديو'],
    async run({ sock, jid, m, getMedia, reply, react }) {
      const media = await getMedia(['videoMessage']).catch(() => null);
      if (!media?.buffer) return reply('🎬 رد على مقطع فيديو واكتب: *.ضغط_فيديو*');
      await react('⏳');
      await reply('🎬 *جاري ضغط الفيديو وتقليل حجمه...* ⏳');
      const tmp = path.join(os.tmpdir(), `cmp_${Date.now()}`);
      const inF = `${tmp}_in.mp4`;
      const outF = `${tmp}_out.mp4`;
      fs.writeFileSync(inF, media.buffer);
      try {
        await runFfmpeg(['-y', '-v', 'error', '-i', inF, '-vf', "scale='min(640,iw)':-2", '-c:v', 'libx264', '-crf', '30', '-preset', 'veryfast', '-c:a', 'aac', '-b:a', '96k', outF]);
        const outBuf = fs.readFileSync(outF);
        const oldMb = (media.buffer.length / 1024 / 1024).toFixed(2);
        const newMb = (outBuf.length / 1024 / 1024).toFixed(2);
        await sock.sendMessage(jid, { video: outBuf, caption: `✅ *تم ضغط الفيديو بنجاح!*\n📦 الحجم قبل: ${oldMb} MB ↢ بعد: *${newMb} MB*` }, { quoted: m });
        await react('✅');
      } catch (e) {
        return reply(`❌ تعذر ضغط الفيديو: ${e.message}`);
      } finally {
        try { fs.unlinkSync(inF); } catch {}
        try { fs.unlinkSync(outF); } catch {}
      }
    }
  },

  {
    name: 'علامة_مائية',
    aliases: ['توقيع_صورة', 'watermark'],
    desc: 'إضافة شريط علامة مائية وتوقيع احترافي على أي صورة',
    usage: ['رد على صورة واكتب: .علامة_مائية <النص>'],
    async run({ sock, jid, m, text, getMedia, reply, react }) {
      const media = await getMedia(['imageMessage']).catch(() => null);
      if (!media?.buffer) return reply('🖼️ رد على صورة واكتب: *.علامة_مائية اسمك*');
      const label = (text || 'NO & NO BOT').trim().slice(0, 40);
      await react('✍️');
      try {
        const meta = await sharp(media.buffer).metadata();
        const w = meta.width || 800;
        const h = meta.height || 800;
        const barH = Math.max(54, Math.round(h * 0.09));
        const fontSize = Math.max(22, Math.round(barH * 0.48));
        const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
          <rect x="0" y="${h - barH}" width="${w}" height="${barH}" fill="#000000" fill-opacity="0.58"/>
          <text x="${Math.round(w / 2)}" y="${h - Math.round(barH * 0.32)}" font-size="${fontSize}" text-anchor="middle" fill="#ffffff" font-family="Tahoma, Arial, sans-serif" font-weight="bold">${esc(label)}</text>
        </svg>`;
        const outBuf = await sharp(media.buffer).composite([{ input: Buffer.from(svg), top: 0, left: 0 }]).jpeg({ quality: 90 }).toBuffer();
        await sock.sendMessage(jid, { image: outBuf, caption: `✍️ *تمت إضافة العلامة المائية:* ${label}` }, { quoted: m });
        await react('✅');
      } catch (e) {
        return reply(`❌ خطأ: ${e.message}`);
      }
    }
  },

  {
    name: 'قص_صورة',
    aliases: ['مقاس_صورة', 'crop'],
    desc: 'قص وتعديل مقاس الصورة (مربع 1:1 / ستوري 9:16 / عريض 16:9)',
    usage: ['رد على صورة واكتب: .قص_صورة مربع | ستوري | عريض'],
    async run({ sock, jid, m, text, getMedia, reply, react }) {
      const media = await getMedia(['imageMessage']).catch(() => null);
      if (!media?.buffer) return reply('✂️ رد على صورة واكتب: `.قص_صورة مربع` أو `ستوري` أو `عريض`');
      const mode = (text || 'مربع').trim().toLowerCase();
      let w = 1080, h = 1080, label = 'مربع (1:1)';
      if (mode.includes('ستوري') || mode.includes('طولي') || mode.includes('9')) { w = 720; h = 1280; label = 'ستوري (9:16)'; }
      else if (mode.includes('عريض') || mode.includes('يوتيوب') || mode.includes('16')) { w = 1280; h = 720; label = 'عريض (16:9)'; }

      await react('✂️');
      try {
        const outBuf = await sharp(media.buffer).resize(w, h, { fit: 'cover' }).jpeg({ quality: 90 }).toBuffer();
        await sock.sendMessage(jid, { image: outBuf, caption: `✂️ *تم قص الصورة بمقاس:* ${label}` }, { quoted: m });
        await react('✅');
      } catch (e) {
        return reply(`❌ خطأ في القص: ${e.message}`);
      }
    }
  },

  {
    name: 'اصنع_pdf',
    aliases: ['صورة_pdf', 'topdf', 'pdf'],
    desc: 'تحويل أي صورة إلى ملف PDF حقيقي وإرساله كمستند',
    usage: ['رد على صورة واكتب: .اصنع_pdf [اسم الملف]'],
    async run({ sock, jid, m, text, getMedia, reply, react }) {
      const media = await getMedia(['imageMessage']).catch(() => null);
      if (!media?.buffer) return reply('📄 رد على صورة واكتب: *.اصنع_pdf*');
      await react('📄');
      try {
        const { data: jpegBuf, info } = await sharp(media.buffer).jpeg({ quality: 90 }).toBuffer({ resolveWithObject: true });
        const pdfBuf = buildSingleImagePdf(jpegBuf, info.width, info.height);
        const fileName = `${(text || 'no_and_no_doc').replace(/[^a-zA-Z0-9_\-\u0600-\u06FF]/g, '_')}.pdf`;
        await sock.sendMessage(jid, { document: pdfBuf, mimetype: 'application/pdf', fileName }, { quoted: m });
        await react('✅');
      } catch (e) {
        return reply(`❌ تعذر إنشاء ملف PDF: ${e.message}`);
      }
    }
  },

  {
    name: 'هجري_ميلادي',
    aliases: ['تحويل_تاريخ', 'التاريخ_الهجري'],
    desc: 'عرض وتحويل التاريخ اليومي بين الهجري والميلادي بدقة',
    usage: ['.هجري_ميلادي [YYYY-MM-DD اختياري]'],
    async run({ text, reply }) {
      const d = text && /^\d{4}-\d{1,2}-\d{1,2}$/.test(text.trim()) ? new Date(text.trim()) : new Date();
      if (isNaN(d.getTime())) return reply('❌ صيغة التاريخ غير صحيحة. مثال: `.هجري_ميلادي 2026-03-20`');
      const hijri = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', { dateStyle: 'full' }).format(d);
      const greg = new Intl.DateTimeFormat('ar-EG', { dateStyle: 'full' }).format(d);
      return reply(`┏━━━〔 📅 *المحول الدقيق للتاريخ* 〕━━━┓\n┃\n┃ 🌙 *الهجري:* ${hijri}\n┃ 📆 *الميلادي:* ${greg}\n┃\n┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛`);
    }
  },

  {
    name: 'عد_تنازلي',
    aliases: ['كم_باقي', 'countdown'],
    desc: 'حساب الوقت المتبقي بالأيام والساعات لأي تاريخ أو مناسبة قادمة',
    usage: ['.عد_تنازلي 2027-01-01 رأس السنة'],
    async run({ args, reply }) {
      if (!args[0] || !/^\d{4}-\d{1,2}-\d{1,2}$/.test(args[0])) {
        return reply('💡 اكتب التاريخ بصيغة `YYYY-MM-DD` واسم المناسبة:\nمثال: `.عد_تنازلي 2027-03-01 رمضان`');
      }
      const target = new Date(`${args[0]}T00:00:00+02:00`);
      if (isNaN(target.getTime())) return reply('❌ تاريخ غير صالح.');
      const diff = target.getTime() - Date.now();
      const title = args.slice(1).join(' ') || args[0];
      if (diff <= 0) return reply(`🎉 المناسبة *${title}* قد حانت أو انتهت بالفعل!`);
      const days = Math.floor(diff / 86400000);
      const hrs = Math.floor((diff % 86400000) / 3600000);
      const mins = Math.floor((diff % 3600000) / 60000);
      return reply(`⏳ *العد التنازلي لـ (${title}):*\n🗓️ متبقي: *${days}* يوم و *${hrs}* ساعة و *${mins}* دقيقة!`);
    }
  }
];
