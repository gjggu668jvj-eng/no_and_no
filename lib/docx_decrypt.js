import crypto from 'crypto';

/**
 * Minimal OLE2 Compound Binary File (CFB) reader for extracting
 * EncryptionInfo and EncryptedPackage streams from encrypted .docx files.
 */
function parseOle2Streams(buf) {
  if (buf.length < 512 || buf.readUInt32BE(0) !== 0xD0CF11E0 || buf.readUInt32BE(4) !== 0xA1B11AE1) {
    throw new Error('Not a valid OLE2 file');
  }

  const sectorShift = buf.readUInt16LE(0x1E);
  const sectorSize = 1 << sectorShift;
  const miniSectorShift = buf.readUInt16LE(0x20);
  const miniSectorSize = 1 << miniSectorShift;
  const dirStartSector = buf.readUInt32LE(0x30);
  const miniCutoff = buf.readUInt32LE(0x38);
  const miniFatStartSector = buf.readUInt32LE(0x3C);
  const numMiniFatSectors = buf.readUInt32LE(0x40);
  const difatStartSector = buf.readUInt32LE(0x44);
  const numDifatSectors = buf.readUInt32LE(0x48);

  const sectorOffset = (secId) => 512 + secId * sectorSize;

  // Collect FAT sector IDs from header DIFAT (109 entries at 0x4C) + DIFAT chain
  const fatSectors = [];
  for (let i = 0; i < 109; i++) {
    const sid = buf.readUInt32LE(0x4C + i * 4);
    if (sid < 0xFFFFFFFC) fatSectors.push(sid);
  }
  let difatSec = difatStartSector;
  for (let d = 0; d < numDifatSectors && difatSec < 0xFFFFFFFC; d++) {
    const off = sectorOffset(difatSec);
    const entriesPerSec = (sectorSize / 4) - 1;
    for (let i = 0; i < entriesPerSec; i++) {
      const sid = buf.readUInt32LE(off + i * 4);
      if (sid < 0xFFFFFFFC) fatSectors.push(sid);
    }
    difatSec = buf.readUInt32LE(off + entriesPerSec * 4);
  }

  // Build FAT table
  const fat = [];
  for (const fsid of fatSectors) {
    const off = sectorOffset(fsid);
    for (let i = 0; i < sectorSize / 4; i++) {
      fat.push(buf.readUInt32LE(off + i * 4));
    }
  }

  const readChain = (startSec, maxLen = Infinity) => {
    const chunks = [];
    let sec = startSec;
    let total = 0;
    const seen = new Set();
    while (sec < 0xFFFFFFFC && !seen.has(sec) && total < maxLen) {
      seen.add(sec);
      const off = sectorOffset(sec);
      const slice = buf.subarray(off, Math.min(off + sectorSize, buf.length));
      chunks.push(slice);
      total += slice.length;
      sec = fat[sec];
    }
    const out = Buffer.concat(chunks);
    return Number.isFinite(maxLen) ? out.subarray(0, maxLen) : out;
  };

  // Read Directory stream
  const dirBuf = readChain(dirStartSector);
  const entries = [];
  for (let off = 0; off + 128 <= dirBuf.length; off += 128) {
    const nameLen = dirBuf.readUInt16LE(off + 0x40);
    const type = dirBuf[off + 0x42];
    if (type === 0 || nameLen < 2) continue;
    const name = dirBuf.subarray(off, off + nameLen - 2).toString('utf16le');
    const startSec = dirBuf.readUInt32LE(off + 0x74);
    const sizeLow = dirBuf.readUInt32LE(off + 0x78);
    const sizeHigh = sectorSize >= 4096 ? dirBuf.readUInt32LE(off + 0x7C) : 0;
    const size = sizeLow + sizeHigh * 0x100000000;
    entries.push({ name, type, startSec, size });
  }

  const root = entries.find(e => e.type === 5);
  const miniStream = root ? readChain(root.startSec, root.size) : Buffer.alloc(0);

  // Build Mini-FAT
  const miniFat = [];
  if (numMiniFatSectors > 0 && miniFatStartSector < 0xFFFFFFFC) {
    const mfBuf = readChain(miniFatStartSector);
    for (let i = 0; i + 4 <= mfBuf.length; i += 4) {
      miniFat.push(mfBuf.readUInt32LE(i));
    }
  }

  const readMiniChain = (startSec, size) => {
    const chunks = [];
    let sec = startSec;
    let total = 0;
    const seen = new Set();
    while (sec < 0xFFFFFFFC && !seen.has(sec) && total < size) {
      seen.add(sec);
      const off = sec * miniSectorSize;
      const slice = miniStream.subarray(off, Math.min(off + miniSectorSize, miniStream.length));
      chunks.push(slice);
      total += slice.length;
      sec = miniFat[sec];
    }
    return Buffer.concat(chunks).subarray(0, size);
  };

  const streams = {};
  for (const e of entries) {
    if (e.type !== 2) continue;
    streams[e.name] = e.size < miniCutoff
      ? readMiniChain(e.startSec, e.size)
      : readChain(e.startSec, e.size);
  }
  return streams;
}

function normalizeHashAlg(alg) {
  const s = (alg || 'SHA512').toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (s === 'SHA1') return 'sha1';
  if (s === 'SHA256') return 'sha256';
  if (s === 'SHA384') return 'sha384';
  return 'sha512';
}

function hashBuf(alg, data) {
  return crypto.createHash(alg).update(data).digest();
}

function padOrTruncate(buf, len) {
  if (buf.length === len) return buf;
  if (buf.length > len) return buf.subarray(0, len);
  const out = Buffer.alloc(len, 0x36);
  buf.copy(out);
  return out;
}

function aesCbcDecrypt(key, iv, data) {
  const bits = key.length * 8;
  const decipher = crypto.createDecipheriv(`aes-${bits}-cbc`, key, iv);
  decipher.setAutoPadding(false);
  return Buffer.concat([decipher.update(data), decipher.final()]);
}

function getXmlAttr(xmlTag, attr) {
  const m = xmlTag.match(new RegExp(`${attr}\\s*=\\s*"([^"]*)"`, 'i'));
  return m ? m[1] : null;
}

function decryptAgile(encInfo, encPkg, password) {
  const xml = encInfo.subarray(8).toString('utf8');
  const keyDataTag = xml.match(/<keyData\b[^>]*>/i)?.[0];
  const encKeyTag = xml.match(/<[^>]*encryptedKey\b[^>]*>/i)?.[0];
  if (!keyDataTag || !encKeyTag) throw new Error('تنسيق التشفير غير مدعوم في EncryptionInfo.');

  const kdSalt = Buffer.from(getXmlAttr(keyDataTag, 'saltValue'), 'base64');
  const kdBlockSize = parseInt(getXmlAttr(keyDataTag, 'blockSize') || '16', 10);
  const kdHashAlg = normalizeHashAlg(getXmlAttr(keyDataTag, 'hashAlgorithm'));

  const spinCount = parseInt(getXmlAttr(encKeyTag, 'spinCount') || '100000', 10);
  const ekSalt = Buffer.from(getXmlAttr(encKeyTag, 'saltValue'), 'base64');
  const ekKeyBytes = parseInt(getXmlAttr(encKeyTag, 'keyBits') || '256', 10) / 8;
  const ekHashSize = parseInt(getXmlAttr(encKeyTag, 'hashSize') || '64', 10);
  const ekHashAlg = normalizeHashAlg(getXmlAttr(encKeyTag, 'hashAlgorithm'));
  const encVerifierInput = Buffer.from(getXmlAttr(encKeyTag, 'encryptedVerifierHashInput'), 'base64');
  const encVerifierValue = Buffer.from(getXmlAttr(encKeyTag, 'encryptedVerifierHashValue'), 'base64');
  const encKeyValue = Buffer.from(getXmlAttr(encKeyTag, 'encryptedKeyValue'), 'base64');

  // MS-OFFCRYPTO 2.3.4.11: H_n = Hash(iter + H_{n-1})
  const pwdBuf = Buffer.from(password, 'utf16le');
  let h = hashBuf(ekHashAlg, Buffer.concat([ekSalt, pwdBuf]));
  const iterBuf = Buffer.allocUnsafe(4);
  for (let i = 0; i < spinCount; i++) {
    iterBuf.writeUInt32LE(i, 0);
    h = hashBuf(ekHashAlg, Buffer.concat([iterBuf, h]));
  }

  const deriveKey = (blockKey) => padOrTruncate(hashBuf(ekHashAlg, Buffer.concat([h, Buffer.from(blockKey)])), ekKeyBytes);

  const keyInput = deriveKey([0xfe, 0xa7, 0xd2, 0x76, 0x3b, 0x4b, 0x9e, 0x79]);
  const keyValue = deriveKey([0xd7, 0xaa, 0x0f, 0x6d, 0x30, 0x61, 0x34, 0x4e]);
  const keyDoc = deriveKey([0x14, 0x6e, 0x0b, 0xe7, 0xab, 0xac, 0xd0, 0xd6]);

  const verifierInput = aesCbcDecrypt(keyInput, ekSalt, encVerifierInput);
  const expectedHash = hashBuf(ekHashAlg, verifierInput).subarray(0, ekHashSize);
  const actualHash = aesCbcDecrypt(keyValue, ekSalt, encVerifierValue).subarray(0, ekHashSize);

  if (!expectedHash.equals(actualHash)) {
    return null; // Wrong password
  }

  const docKey = aesCbcDecrypt(keyDoc, ekSalt, encKeyValue).subarray(0, ekKeyBytes);
  const origSize = Number(encPkg.readBigUInt64LE(0));
  const payload = encPkg.subarray(8);
  const chunks = [];
  const segBuf = Buffer.allocUnsafe(4);

  for (let seg = 0, off = 0; off < payload.length; seg++, off += 4096) {
    segBuf.writeUInt32LE(seg, 0);
    const iv = padOrTruncate(hashBuf(kdHashAlg, Buffer.concat([kdSalt, segBuf])), kdBlockSize);
    const slice = payload.subarray(off, Math.min(off + 4096, payload.length));
    chunks.push(aesCbcDecrypt(docKey, iv, slice));
  }

  return Buffer.concat(chunks).subarray(0, origSize);
}

/**
 * Decrypts a password-encrypted Office Open XML (.docx/.docm) buffer.
 * Returns the decrypted ZIP Buffer, or throws an Arabic error if password is wrong.
 */
export function decryptDocxWithPassword(oleBuf, password) {
  if (!password) {
    throw new Error('🔒 هذا الملف مشفر بكلمة سر فتح. اكتب الباسورد مع الأمر، مثال:\n*.فك 10285*');
  }

  const streams = parseOle2Streams(oleBuf);
  const encInfo = streams['EncryptionInfo'];
  const encPkg = streams['EncryptedPackage'];
  if (!encInfo || !encPkg) {
    throw new Error('الملف ليس مستند Word مشفر بصيغة Office Open XML.');
  }

  const verMajor = encInfo.readUInt16LE(0);
  const verMinor = encInfo.readUInt16LE(2);
  if (verMajor === 4 && verMinor === 4) {
    const out = decryptAgile(encInfo, encPkg, String(password));
    if (!out) {
      throw new Error('❌ كلمة المرور غير صحيحة! تأكد من الباسورد وجرب مرة أخرى.');
    }
    return out;
  }

  throw new Error(`نوع التشفير (v${verMajor}.${verMinor}) غير مدعوم حالياً — يدعم الأمر تشفير Office الحديث (Agile AES).`);
}
