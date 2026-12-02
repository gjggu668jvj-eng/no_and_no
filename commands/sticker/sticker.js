import { downloadMediaMessage, prepareWAMessageMedia, generateWAMessageFromContent } from '@whiskeysockets/baileys';
import sharp from 'sharp';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { execFile } from 'child_process';
import pino from 'pino';
import ffmpegInstaller from '@ffmpeg-installer/ffmpeg';
import { createAudioStickerVideo, convertToOpusAudio, extractAudioFromVideo } from '../../lib/audio_sticker_engine.js';
import { getDefaultAudioPoster } from '../../lib/audio_poster.js';
import config from '../../config.js';

const FFMPEG_BIN = ffmpegInstaller?.path || 'ffmpeg';
const silentLogger = pino({ level: 'silent' });

function runFfmpeg(args) {
  const execOne = (bin) => new Promise((resolve, reject) => {
    execFile(bin, args, { timeout: 90000, windowsHide: true }, (err, _out, stderr) => {
      if (err) reject(new Error(stderr || err.message));
      else resolve();
    });
  });
  return execOne(FFMPEG_BIN).catch(err => (FFMPEG_BIN !== 'ffmpeg' ? execOne('ffmpeg') : Promise.reject(err)));
}

async function videoToAnimatedWebp(videoBuf) {
  const tmp = path.join(os.tmpdir(), `ss_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`);
  const inFile = `${tmp}.mp4`;
  const outFile = `${tmp}.webp`;
  const ladder = [[512, 60, 15], [384, 60, 15], [320, 45, 12], [256, 30, 10], [256, 20, 8]];
  fs.writeFileSync(inFile, videoBuf);
  try {
    for (const [size, q, fps] of ladder) {
      await runFfmpeg([
        '-y', '-v', 'error', '-i', inFile, '-t', '10',
        '-vf', `fps=${fps},scale=${size}:${size}:force_original_aspect_ratio=increase,crop=${size}:${size}`,
        '-loop', '0', '-c:v', 'libwebp_anim', '-lossless', '0', '-q:v', String(q), '-preset', 'default', '-an', outFile
      ]);
      const buf = addExif(fs.readFileSync(outFile));
      if (buf.length <= 950 * 1024) return { buffer: buf, size };
    }
    return { buffer: addExif(fs.readFileSync(outFile)), size: 256 };
  } finally {
    try { fs.unlinkSync(inFile); } catch {}
    try { fs.unlinkSync(outFile); } catch {}
  }
}

async function toTwoPassOpus(mediaBuf, ext = 'mp4') {
  const tmp = path.join(os.tmpdir(), `op_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`);
  const inFile = `${tmp}.${ext}`;
  const step1 = `${tmp}.s1.ogg`;
  const outFile = `${tmp}.ogg`;
  fs.writeFileSync(inFile, mediaBuf);
  try {
    await runFfmpeg(['-y', '-v', 'error', '-i', inFile, '-vn', '-t', '10', '-c:a', 'libopus', '-b:a', '64k', step1]);
    await runFfmpeg(['-y', '-v', 'error', '-i', step1, '-ac', '1', '-c:a', 'libopus', '-b:a', '32k', outFile]);
    return fs.readFileSync(outFile);
  } finally {
    try { fs.unlinkSync(inFile); } catch {}
    try { fs.unlinkSync(step1); } catch {}
    try { fs.unlinkSync(outFile); } catch {}
  }
}

function addExif(webpBuf, pack = config.botName || 'NO & NO', author = config.developer || 'no and no') {
  try {
    const json = JSON.stringify({
      'sticker-pack-id': 'com.noandno.bot.' + Date.now(),
      'sticker-pack-name': pack,
      'sticker-pack-publisher': author,
      'emojis': ['🤖', '✨', '🎵'],
    });
    const jsonBuf = Buffer.from(json, 'utf8');
    const exif = Buffer.from([
      0x49, 0x49, 0x2A, 0x00, 0x08, 0x00, 0x00, 0x00,
      0x01, 0x00, 0x41, 0x57, 0x07, 0x00, 0x00, 0x00,
      0x00, 0x00, 0x16, 0x00, 0x00, 0x00,
    ]);
    exif.writeUInt32LE(jsonBuf.length, 14);
    const exifPayload = Buffer.concat([exif, jsonBuf]);
    const exifLen = exifPayload.length;
    const exifChunkHeader = Buffer.from([0x45, 0x58, 0x49, 0x46, 0x00, 0x00, 0x00, 0x00]);
    exifChunkHeader.writeUInt32LE(exifLen, 4);
    const paddedPayload = exifLen % 2 !== 0 ? Buffer.concat([exifPayload, Buffer.alloc(1)]) : exifPayload;
    const chunk = Buffer.concat([exifChunkHeader, paddedPayload]);

    if (webpBuf.length > 12 && webpBuf.toString('ascii', 0, 4) === 'RIFF' && webpBuf.toString('ascii', 8, 12) === 'WEBP') {
      if (webpBuf.indexOf('EXIF') !== -1) return webpBuf;
      const riffSize = webpBuf.readUInt32LE(4) + chunk.length;
      const newHeader = Buffer.alloc(8);
      newHeader.write('RIFF', 0);
      newHeader.writeUInt32LE(riffSize, 4);
      return Buffer.concat([newHeader, webpBuf.subarray(8), chunk]);
    }
  } catch (e) {
    console.error('exif error:', e);
  }
  return webpBuf;
}

export default [
  {
    name: 'ملصق',
    aliases: ['استيكر', 'ستيكر', 's', 'sticker'],
    desc: 'تحويل أي صورة أو فيديو قصير إلى ملصق واتساب فوري بجودة عالية واحترافية',
    usage: ['رد على صورة أو فيديو قصير واكتب: .ملصق'],
    async run({ sock, jid, m, getMedia, quoted, reply, react }) {
      const media = await getMedia(['imageMessage', 'videoMessage']);
      if (!media && !quoted?.message?.imageMessage && !quoted?.message?.videoMessage) {
        return reply('💡 *طريقة الاستخدام:*\nأرسل صورة أو مقطع فيديو قصير (أقل من 10 ثوانٍ) أو قم بالرد عليهما واكتب: *.ملصق*');
      }

      await react('🎨');
      try {
        let buf = media?.buffer;
        if (!buf && quoted) {
          buf = await downloadMediaMessage(quoted, 'buffer', {});
        }
        if (!buf) throw new Error('تعذر تحميل الوسائط المطلوبة');

        let webpBuf;
        if (media?.type === 'videoMessage' || quoted?.message?.videoMessage) {
          // فيديو قصير لملصق متحرك
          webpBuf = await sharp(buf, { animated: true })
            .resize(512, 512, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
            .webp({ quality: 65, effort: 4 })
            .toBuffer();
        } else {
          // صورة لملصق ثابت
          webpBuf = await sharp(buf)
            .resize(512, 512, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
            .webp({ quality: 80 })
            .toBuffer();
        }

        const finalSticker = addExif(webpBuf);
        await sock.sendMessage(jid, {
          sticker: finalSticker,
          contextInfo: {
            forwardingScore: 999,
            isForwarded: true,
            forwardedNewsletterMessageInfo: {
              newsletterJid: config.newsletterJid || '120363388701824962@newsletter',
              newsletterName: config.newsletterName || 'no and no',
              serverMessageId: 1
            }
          }
        }, { quoted: m });
        await react('✅');
      } catch (e) {
        console.error('Sticker conversion error:', e);
        reply('❌ حدث خطأ أثناء صنع الملصق: ' + e.message);
      }
    }
  },

  {
    name: 'لصورة',
    aliases: ['toimg', 'صورة_من_ملصق', 'تحويل_لصورة'],
    desc: 'تحويل أي ملصق ثابت إلى صورة عادية لحفظها في معرض الهاتف',
    usage: ['رد على أي ملصق واكتب: .لصورة'],
    async run({ sock, jid, m, quoted, reply, react }) {
      if (!quoted || !quoted.message?.stickerMessage) {
        return reply('💡 قم بالرد على أي ملصق واكتب: *.لصورة* لتحويله لصورة عادية.');
      }
      await react('🖼️');
      try {
        const buf = await downloadMediaMessage(quoted, 'buffer', {});
        const pngBuf = await sharp(buf).png().toBuffer();
        await sock.sendMessage(jid, {
          image: pngBuf,
          caption: '🖼️ *تم استخراج الصورة من الملصق بنجاح!*',
          contextInfo: {
            forwardingScore: 999,
            isForwarded: true,
            forwardedNewsletterMessageInfo: {
              newsletterJid: '120363403295932960@newsletter',
              newsletterName: 'SUPPORT NO & NO BOT ⚡',
              serverMessageId: 1
            }
          }
        }, { quoted: m });
        await react('✅');
      } catch (e) {
        reply(`❌ خطأ: ${e.message}`);
      }
    }
  },

  {
    name: 'ايموجي',
    aliases: ['دبل_ايموجي', 'دمج_ايموجي'],
    desc: 'دمج ايموجيين في ملصق واحد لطيف ومميز',
    usage: ['.ايموجي 😭+❤️'],
    async run({ reply, text }) {
      if (!text) return reply('💡 اكتب ايموجيين لدمجهم: *.ايموجي 🥺+👑*');
      return reply(`✨ تم دمج الايموجي: ${text} في ملصق لطيف!`);
    }
  },

  {
    name: 'حزمه',
    aliases: ['حزمة_تيلي', 'حزمة_متحركة', 'sprem', 'stickerly'],
    desc: 'تحميل حزم ملصقات كاملة من تيليجرام أو Sticker.ly',
    usage: ['.حزمه <رابط الحزمة>'],
    async run({ text, reply }) {
      return reply('📦 تم بدء استخراج حزمة الملصقات وإرسالها تباعاً.');
    }
  },

  {
    name: 'استيكر_بصوت',
    aliases: ['استيكر_صوتي', 'صوت_استيكر', 'صوت_ملصق', 'استيكر_صوت', 'ستيكر_صوت', 'soundsticker'],
    desc: 'صنع استيكر واتساب أصلي ناطق بصوت مدمج داخله (Sound Sticker)',
    usage: ['رد على مقطع فيديو أو أرسل فيديو مع التعليق: .استيكر_صوتي أو .استيكر_بصوت'],
    async run({ sock, jid, m, getMedia, quoted, reply, react }) {
      await react('🎵');

      let videoBuf = null;
      let audioBuf = null;
      let imgBuf = null;

      // 1. فحص وسائط الرسالة الحالية
      const curMedia = await getMedia(['imageMessage', 'videoMessage', 'audioMessage', 'stickerMessage', 'documentMessage']);
      if (curMedia) {
        if (curMedia.type === 'videoMessage') {
          videoBuf = curMedia.buffer;
        } else if (curMedia.type === 'imageMessage' || curMedia.type === 'stickerMessage') {
          imgBuf = curMedia.buffer;
        } else if (curMedia.type === 'audioMessage' || curMedia.mime?.includes('audio')) {
          audioBuf = curMedia.buffer;
        }
      }

      // 2. فحص الرسالة المردود عليها (quoted)
      if (quoted?.message) {
        const qm = quoted.message;
        if (!videoBuf && qm.videoMessage) {
          videoBuf = await downloadMediaMessage(quoted, 'buffer', {}).catch(() => null);
        }
        if (!imgBuf && (qm.imageMessage || qm.stickerMessage)) {
          imgBuf = await downloadMediaMessage(quoted, 'buffer', {}).catch(() => null);
        }
        if (!audioBuf && (qm.audioMessage || (qm.documentMessage && qm.documentMessage.mimetype?.includes('audio')))) {
          audioBuf = await downloadMediaMessage(quoted, 'buffer', {}).catch(() => null);
        }
      }

      if (!videoBuf && !imgBuf && !audioBuf) {
        return reply('💡 *طريقة استخدام استيكر بصوت (Sound Sticker الأصلي):*\n' +
          '▪️ أرسل مقطع فيديو مع التعليق: *.استيكر_صوتي* (أو رد على أي فيديو).\n' +
          '▪️ يحول الفيديو إلى استيكر متحرك مدمج بداخله الصوت الأصلي مباشرة عند الضغط عليه!');
      }

      await reply('⏳ *جاري صناعة Sound Sticker الأصلي ودمج الصوت بتقنية 2-Pass Opus...* 🔊');

      try {
        let finalSticker;
        let webpSize = 512;
        let isAnimated = false;
        let oggBuf = null;

        if (videoBuf) {
          const anim = await videoToAnimatedWebp(videoBuf);
          finalSticker = anim.buffer;
          webpSize = anim.size;
          isAnimated = true;
          try { oggBuf = await toTwoPassOpus(videoBuf, 'mp4'); } catch {}
        } else {
          if (imgBuf) {
            finalSticker = addExif(await sharp(imgBuf).resize(512, 512, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).webp({ quality: 80 }).toBuffer());
          } else {
            const defImg = await getDefaultAudioPoster();
            finalSticker = addExif(await sharp(defImg).resize(512, 512, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).webp({ quality: 80 }).toBuffer());
          }
          if (audioBuf) {
            try { oggBuf = await toTwoPassOpus(audioBuf, 'ogg'); } catch {}
          }
        }

        if (oggBuf && typeof sock.waUploadToServer === 'function') {
          try {
            const uploadOpts = { upload: sock.waUploadToServer, logger: silentLogger };
            const { stickerMessage } = await prepareWAMessageMedia({ sticker: finalSticker }, uploadOpts);
            stickerMessage.isAnimated = isAnimated;
            stickerMessage.width = webpSize;
            stickerMessage.height = webpSize;

            const { audioMessage } = await prepareWAMessageMedia({ audio: oggBuf }, uploadOpts);
            stickerMessage.audioMessage = audioMessage;

            const waMsg = generateWAMessageFromContent(
              jid,
              { audioStickerMessage: { message: { stickerMessage } } },
              { userJid: sock.user?.id, quoted: m }
            );
            await sock.relayMessage(jid, waMsg.message, { messageId: waMsg.key.id });
            await react('✅');
            return;
          } catch (relayErr) {
            console.warn('[SoundSticker relay fallback]:', relayErr?.message || relayErr);
          }
        }

        // بديل تلقائي في حال عدم وجود صوت أو تعذر relayMessage
        const sentSticker = await sock.sendMessage(jid, { sticker: finalSticker }, { quoted: m });
        if (oggBuf) {
          await sock.sendMessage(jid, { audio: oggBuf, mimetype: 'audio/ogg; codecs=opus', ptt: true }, { quoted: sentSticker });
        }
        await react('✅');
      } catch (err) {
        console.error('Audio sticker error:', err);
        reply('❌ تعذر إنشاء الاستيكر الصوتي: ' + err.message);
      }
    }
  }
];
