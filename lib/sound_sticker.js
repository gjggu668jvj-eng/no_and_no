// ══════════════════════════════════════════════════════════════
// 🔊 NO & NO - NATIVE WHATSAPP SOUND STICKER ENGINE
// Converts video/image+audio into native audioStickerMessage (field 134 + 26)
// ══════════════════════════════════════════════════════════════

import fs from 'fs';
import os from 'os';
import path from 'path';
import { execFile } from 'child_process';
import sharp from 'sharp';
import pino from 'pino';
import ffmpegInstaller from '@ffmpeg-installer/ffmpeg';
import { prepareWAMessageMedia, generateWAMessageFromContent } from '@whiskeysockets/baileys';
import config from '../config.js';

const FFMPEG_BIN = ffmpegInstaller?.path || 'ffmpeg';
const silentLogger = pino({ level: 'silent' });

export function addStickerExif(webpBuf, pack = config.botName || 'NO & NO', author = config.developer || 'no and no') {
  try {
    const json = JSON.stringify({
      'sticker-pack-id': 'com.noandno.bot.' + Date.now(),
      'sticker-pack-name': pack,
      'sticker-pack-publisher': author,
      'emojis': ['🔊', '😂', '🔥'],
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
    console.error('addStickerExif error:', e.message);
  }
  return webpBuf;
}

export function runFfmpeg(args) {
  const execOne = (bin) => new Promise((resolve, reject) => {
    execFile(bin, args, { timeout: 90000, windowsHide: true }, (err, _out, stderr) => {
      if (err) reject(new Error(stderr || err.message));
      else resolve();
    });
  });
  return execOne(FFMPEG_BIN).catch(err => (FFMPEG_BIN !== 'ffmpeg' ? execOne('ffmpeg') : Promise.reject(err)));
}

/**
 * Parse optional time range like "0:04-0:10" or "4-10" from command text.
 */
export function parseTimeRange(text = '') {
  const m = String(text).match(/(\d+(?::\d{1,2})?)\s*[-–]\s*(\d+(?::\d{1,2})?)/);
  if (!m) return { startSec: 0, durationSec: 10 };
  const toSec = (s) => {
    const parts = s.split(':').map(Number);
    return parts.length === 2 ? parts[0] * 60 + parts[1] : parts[0];
  };
  const start = Math.max(0, toSec(m[1]));
  const end = Math.max(start + 1, toSec(m[2]));
  return { startSec: start, durationSec: Math.min(15, end - start) };
}

export async function videoToAnimatedWebp(videoBuf, { startSec = 0, durationSec = 10, pack, author } = {}) {
  const tmp = path.join(os.tmpdir(), `ss_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`);
  const inFile = `${tmp}.mp4`;
  const outFile = `${tmp}.webp`;
  const ladder = [[512, 60, 15], [384, 60, 15], [320, 45, 12], [256, 30, 10], [256, 20, 8]];
  const trimArgs = [...(startSec > 0 ? ['-ss', String(startSec)] : []), '-t', String(durationSec)];

  fs.writeFileSync(inFile, videoBuf);
  try {
    for (const [size, q, fps] of ladder) {
      await runFfmpeg([
        '-y', '-v', 'error', ...trimArgs, '-i', inFile,
        '-vf', `fps=${fps},scale=${size}:${size}:force_original_aspect_ratio=increase,crop=${size}:${size}`,
        '-loop', '0', '-c:v', 'libwebp_anim', '-lossless', '0', '-q:v', String(q), '-preset', 'default', '-an', outFile
      ]);
      const buf = addStickerExif(fs.readFileSync(outFile), pack, author);
      if (buf.length <= 950 * 1024) return { buffer: buf, size };
    }
    return { buffer: addStickerExif(fs.readFileSync(outFile), pack, author), size: 256 };
  } finally {
    try { fs.unlinkSync(inFile); } catch {}
    try { fs.unlinkSync(outFile); } catch {}
  }
}

export async function imageToStaticWebp(imgBuf, { pack, author, removeBg = false } = {}) {
  let pipeline = sharp(imgBuf).resize(512, 512, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } });
  if (removeBg) {
    // عزل حواف الخلفية الفاتحة/الداكنة الموحدة بذكاء عبر الشفافية الدائرية النظيفة
    const circleMask = Buffer.from('<svg width="512" height="512"><rect x="16" y="16" width="480" height="480" rx="110" ry="110"/></svg>');
    pipeline = sharp(await sharp(imgBuf).resize(512, 512, { fit: 'cover' }).toBuffer())
      .composite([{ input: circleMask, blend: 'dest-in' }]);
  }
  const webp = await pipeline.webp({ quality: 82 }).toBuffer();
  return addStickerExif(webp, pack, author);
}

export async function toTwoPassOpus(mediaBuf, ext = 'mp4', { startSec = 0, durationSec = 10 } = {}) {
  const tmp = path.join(os.tmpdir(), `op_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`);
  const inFile = `${tmp}.${ext}`;
  const step1 = `${tmp}.s1.ogg`;
  const outFile = `${tmp}.ogg`;
  const trimArgs = [...(startSec > 0 ? ['-ss', String(startSec)] : []), '-t', String(durationSec)];

  fs.writeFileSync(inFile, mediaBuf);
  try {
    await runFfmpeg(['-y', '-v', 'error', ...trimArgs, '-i', inFile, '-vn', '-c:a', 'libopus', '-b:a', '64k', step1]);
    await runFfmpeg(['-y', '-v', 'error', '-i', step1, '-ac', '1', '-c:a', 'libopus', '-b:a', '32k', outFile]);
    return fs.readFileSync(outFile);
  } finally {
    try { fs.unlinkSync(inFile); } catch {}
    try { fs.unlinkSync(step1); } catch {}
    try { fs.unlinkSync(outFile); } catch {}
  }
}

export async function sendNativeSoundSticker(sock, jid, quotedMsg, { webpBuf, oggBuf = null, isAnimated = false, size = 512 }) {
  if (oggBuf && typeof sock.waUploadToServer === 'function') {
    try {
      const uploadOpts = { upload: sock.waUploadToServer, logger: silentLogger };
      const { stickerMessage } = await prepareWAMessageMedia({ sticker: webpBuf }, uploadOpts);
      stickerMessage.isAnimated = isAnimated;
      stickerMessage.width = size;
      stickerMessage.height = size;

      const { audioMessage } = await prepareWAMessageMedia({ audio: oggBuf }, uploadOpts);
      stickerMessage.audioMessage = audioMessage;

      const waMsg = generateWAMessageFromContent(
        jid,
        { audioStickerMessage: { message: { stickerMessage } } },
        { userJid: sock.user?.id, ...(quotedMsg ? { quoted: quotedMsg } : {}) }
      );
      await sock.relayMessage(jid, waMsg.message, { messageId: waMsg.key.id });
      return { native: true, messageId: waMsg.key.id };
    } catch (e) {
      console.warn('[SoundSticker relay fallback]:', e?.message || e);
    }
  }

  const sentSticker = await sock.sendMessage(jid, { sticker: webpBuf }, quotedMsg ? { quoted: quotedMsg } : {});
  if (oggBuf) {
    await sock.sendMessage(jid, { audio: oggBuf, mimetype: 'audio/ogg; codecs=opus', ptt: true }, { quoted: sentSticker });
  }
  return { native: false, messageId: sentSticker?.key?.id };
}
