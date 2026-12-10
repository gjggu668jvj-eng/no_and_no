// ══════════════════════════════════════════════════════════════
// 🎚️ NO & NO - PRO AUDIO STUDIO & FREQUENCY EQUALIZER
// تعديل الأغاني والصوتيات (رفع/خفض الذبذبات، 8D، سلو، 432Hz، إكوالايزر)
// ══════════════════════════════════════════════════════════════

import fs from 'fs';
import os from 'os';
import path from 'path';
import { execFile } from 'child_process';
import { promisify } from 'util';
import { createRequire } from 'module';
import ffmpegInstaller from '@ffmpeg-installer/ffmpeg';
import { fetchFile } from '../downloads/download.js';

const execFileAsync = promisify(execFile);
const require = createRequire(import.meta.url);
let ffmpegStaticPath = null;
try { ffmpegStaticPath = require('ffmpeg-static'); } catch {}
const FFMPEG_BIN = (ffmpegStaticPath && fs.existsSync(ffmpegStaticPath) ? ffmpegStaticPath : null) || ffmpegInstaller?.path || 'ffmpeg';
const TMP = path.join(os.tmpdir(), 'no-and-no-audio');
fs.mkdirSync(TMP, { recursive: true });

async function processAudioEffect({ sock, jid, m, text, getMedia, reply, react }, filter, label, asPtt = false) {
  let tmpIn = null;
  let tmpOut = null;
  try {
    let inputPath = null;
    const media = await getMedia(['audioMessage']).catch(() => null);
    if (media?.buffer) {
      tmpIn = path.join(TMP, `in_${Date.now()}_${Math.random().toString(36).slice(2, 6)}.audio`);
      fs.writeFileSync(tmpIn, media.buffer);
      inputPath = tmpIn;
    } else if (text && text.trim()) {
      await reply(`🎧 *جاري تحميل الصوت وتطبيق (${label})...* ⏳`);
      tmpIn = await fetchFile('audio', text.trim());
      inputPath = tmpIn;
    } else {
      return reply(`🎚️ *رد على أي أغنية أو ريكورد* أو اكتب اسم الأغنية بعد الأمر!\nمثال: \`.رفع_الذبذبات موال طارق الشيخ\``);
    }

    await react('🎚️');
    const ext = asPtt ? 'ogg' : 'mp3';
    tmpOut = path.join(TMP, `out_${Date.now()}_${Math.random().toString(36).slice(2, 6)}.${ext}`);
    const codecArgs = asPtt
      ? ['-c:a', 'libopus', '-b:a', '64k']
      : ['-ar', '44100', '-ac', '2', '-c:a', 'libmp3lame', '-b:a', '128k', '-write_xing', '0'];

    await execFileAsync(FFMPEG_BIN, ['-y', '-i', inputPath, '-vn', '-map_metadata', '-1', '-af', filter, ...codecArgs, tmpOut], { timeout: 120000 });
    const outBuf = fs.readFileSync(tmpOut);
    let seconds = 0;
    try {
      await execFileAsync(FFMPEG_BIN, ['-i', tmpOut]).catch(e => {
        const mSec = String(e?.stderr || '').match(/Duration:\s*(\d+):(\d+):(\d+)/);
        if (mSec) seconds = parseInt(mSec[1], 10) * 3600 + parseInt(mSec[2], 10) * 60 + parseInt(mSec[3], 10);
      });
    } catch {}

    await sock.sendMessage(jid, {
      audio: outBuf,
      mimetype: asPtt ? 'audio/ogg; codecs=opus' : 'audio/mpeg',
      ptt: asPtt,
      ...(seconds ? { seconds } : {})
    }, { quoted: m });
    await react('✅');
  } catch (e) {
    return reply(`❌ تعذر معالجة الصوت (${label}): ${e.message}`);
  } finally {
    try { if (tmpIn && fs.existsSync(tmpIn)) fs.unlinkSync(tmpIn); } catch {}
    try { if (tmpOut && fs.existsSync(tmpOut)) fs.unlinkSync(tmpOut); } catch {}
  }
}

export default [
  {
    name: 'استوديو',
    aliases: ['استوديو_الصوت', 'تعديل_الاغاني', 'audiostudio'],
    desc: 'قائمة أوامر تعديل الأغاني والذبذبات والاستوديو الصوتي',
    async run({ reply }) {
      return reply(
`╭━━━〔 🎚️ *استوديو تعديل الأغاني والذبذبات* 〕━━━╮
│
│ 📌 *رد على أي أغنية/ريكورد أو اكتب اسمها بعد الأمر:*
│
│ 🔊 *.رفع_الذبذبات* — رفع البيس والذبذبات + تضخيم نقي
│ 🎧 *.خفض_الذبذبات* — تنعيم وتخفيض الترددات (Lo-Fi دافئ)
│ 🐢 *.تبطيء* — سلو + صدى سينمائي (Slowed & Reverb)
│ ⚡ *.تسريع* — تسريع إيقاع الأغنية (Nightcore)
│ 🌀 *.صوت_8d* — صوت محيطي يدور حول الرأس (8D)
│ 🏛️ *.صدى* — تأثير صدى قاعة حفلات
│ ✨ *.تردد_432* — ضبط التردد على 432Hz المريح للأذن
│ 🎛️ *.تعديل_صوت <بيس|حدة|سرعة> <القيمة>* — تحكم مخصص
│ 🎙️ *.موال [الاسم]* — تحميل مواويل شعبية وصعيدية كاملة
│
╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯`
      );
    }
  },

  {
    name: 'رفع_الذبذبات',
    aliases: ['بيس_عالي', 'رفع_تردد', 'تضخيم_الصوت', 'bassboost'],
    desc: 'رفع ذبذبات البيس وتضخيم الصوت بنقاء عالي للأغاني والريكوردات',
    usage: ['.رفع_الذبذبات (بالرد على أغنية أو كتابة اسمها)'],
    async run(c) {
      await processAudioEffect(c, 'bass=g=12:f=100:w=0.6,treble=g=4:f=4000,acompressor=threshold=-14dB:ratio=3,loudnorm', 'رفع الذبذبات والبيس 🔊');
    }
  },

  {
    name: 'خفض_الذبذبات',
    aliases: ['خفض_تردد', 'تنعيم_الصوت', 'لوفاي', 'lofi'],
    desc: 'تخفيض الترددات الحادة وتنعيم الصوت (Lo-Fi دافئ ومريح)',
    usage: ['.خفض_الذبذبات (بالرد على أغنية أو كتابة اسمها)'],
    async run(c) {
      await processAudioEffect(c, 'lowpass=f=2200,highpass=f=80,aecho=0.8:0.7:55:0.25,volume=0.95', 'خفض الذبذبات وتنعيم الصوت 🎧');
    }
  },

  {
    name: 'تبطيء',
    aliases: ['سلو', 'slowed', 'بطئ_موسيقى'],
    desc: 'تبطيء الأغنية مع صدى ناعم (Slowed + Reverb)',
    async run(c) {
      await processAudioEffect(c, 'asetrate=44100*0.86,aresample=44100,aecho=0.8:0.88:55:0.35', 'تبطيء + صدى 🐢');
    }
  },

  {
    name: 'تسريع',
    aliases: ['نايتكور', 'nightcore', 'سريع_موسيقى'],
    desc: 'تسريع إيقاع الأغنية (Nightcore)',
    async run(c) {
      await processAudioEffect(c, 'asetrate=44100*1.20,aresample=44100,atempo=1.02', 'تسريع Nightcore ⚡');
    }
  },

  {
    name: 'صوت_8d',
    aliases: ['ثري_دي', '8d', 'محيطي'],
    desc: 'تحويل الأغنية إلى صوت محيطي 8D يدور حول الأذن',
    async run(c) {
      await processAudioEffect(c, 'apulsator=hz=0.14', 'صوت محيطي 8D 🌀');
    }
  },

  {
    name: 'صدى',
    aliases: ['ايكو', 'reverb', 'echo'],
    desc: 'إضافة صدى احترافي عميق للأغنية أو الصوت',
    async run(c) {
      await processAudioEffect(c, 'aecho=0.8:0.9:60|120:0.45|0.3', 'صدى احترافي 🏛️');
    }
  },

  {
    name: 'تردد_432',
    aliases: ['432hz', 'تردد_مريح'],
    desc: 'تحويل تردد الأغنية إلى 432Hz المريح للأذن',
    async run(c) {
      await processAudioEffect(c, 'asetrate=44100*0.981818,aresample=44100', 'تردد 432Hz ✨');
    }
  },

  {
    name: 'تعديل_صوت',
    aliases: ['اكوالايزر', 'eq', 'فلتر_صوت'],
    desc: 'تعديل مخصص لذبذبات الصوت (بيس / حدة / سرعة / صدى)',
    usage: ['.تعديل_صوت بيس 15', '.تعديل_صوت بيس -8', '.تعديل_صوت سرعة 1.25', '.تعديل_صوت حدة 8'],
    async run(c) {
      const { args, reply } = c;
      const mode = (args[0] || '').trim().toLowerCase();
      const val = parseFloat(String(args[1] || '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
      const songQuery = args.slice(2).join(' ').trim();

      let filter = '';
      let label = '';
      if (['بيس', 'bass', 'ذبذبات'].includes(mode) && !isNaN(val)) {
        const clamped = Math.max(-20, Math.min(20, val));
        filter = `bass=g=${clamped}:f=110:w=0.6,loudnorm`;
        label = `تعديل البيس (${clamped}dB)`;
      } else if (['حدة', 'treble', 'تريبل'].includes(mode) && !isNaN(val)) {
        const clamped = Math.max(-20, Math.min(20, val));
        filter = `treble=g=${clamped}:f=4000,loudnorm`;
        label = `تعديل الحدة (${clamped}dB)`;
      } else if (['سرعة', 'speed'].includes(mode) && !isNaN(val)) {
        const clamped = Math.max(0.5, Math.min(2.0, val));
        filter = `atempo=${clamped}`;
        label = `تعديل السرعة (${clamped}x)`;
      } else {
        return reply(
`🎛️ *التحكم المخصص في الصوت والذبذبات:*
▫️ \`.تعديل_صوت بيس 15\` (من -20 إلى 20)
▫️ \`.تعديل_صوت حدة 8\` (من -20 إلى 20)
▫️ \`.تعديل_صوت سرعة 1.2\` (من 0.5 إلى 2.0)
*(رد على الأغنية/الريكورد أو اكتب اسم الأغنية بعد القيمة)*`
        );
      }
      await processAudioEffect({ ...c, text: songQuery }, filter, label);
    }
  }
];
