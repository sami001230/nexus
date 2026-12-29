// ============================================================
// تنظیمات ساده داخل کد — نیازی به Environment Variable نیست!
// فقط SECRET را با یک کلید تصادفی حداقل ۱۶ کاراکتری پر کنید.
// ============================================================
const WORKER_CONFIG = {
  SECRET: "",            // کلید رمز مشترک (الزامی، حداقل ۱۶ کاراکتر)
  RELAY_ID: "default",   // شناسه رله (اختیاری)
  UPSTREAM_URL: "",      // اختیاری: آدرس ورکر/سرور بعدی برای حالت زنجیره‌ای
  UPSTREAM_SECRET: "",   // اختیاری: کلید ورکر بعدی
  SITE_NAME: "Editorial Journal & Studio Archive", // نام سایت پوشش (Decoy)
};

// src/protocol.js
var MAGIC_0 = 78;
var MAGIC_1 = 80;
var PROTOCOL_VERSION = 2;
var DIR_C2S = 1;
var DIR_S2C = 2;
var FLAG_DATA = 1;
var FLAG_ACK_ONLY = 2;
var FLAG_CTRL = 4;
var FLAG_OPEN_STREAM = 8;
var FLAG_CLOSE_STREAM = 16;
var FLAG_DATAGRAM = 32;
var NET_TCP = 1;
var NET_UDP = 2;
var CLOSE_EOF = 0;
var CLOSE_SSRF_BLOCKED = 2;
var CLOSE_CONNECT_FAIL = 3;
var CLOSE_QUOTA_EXCEEDED = 4;
var CTRL_PING = 1;
var CTRL_PONG = 2;
var CTRL_REVERSE_REGISTER = 3;
var CTRL_REVERSE_DIAL = 4;
var CTRL_CLOSE_ERR = 5;
var DEFAULT_MAX_CHUNK_BYTES = 32 * 1024;
var HARD_MAX_CHUNK_BYTES = 64 * 1024;
var MAX_FRAMES_PER_BATCH = 32;
var REPLAY_WINDOW_SEC = 90;
var REPLAY_TTL_SEC = 200;
var REPLAY_CACHE_MAX = 16384;
var REPLAY_CACHE_TTL_MS = REPLAY_TTL_SEC * 1e3;
var OUTBOX_MAX_FRAMES = 4096;
var OUTBOX_MAX_BYTES = 2 * 1024 * 1024;
var REORDER_MAX_FRAMES = 256;
var REORDER_MAX_BYTES = 4 * 1024 * 1024;
var HKDF_SALT = new TextEncoder().encode("nl-pb-v2-salt");
var textEncoder = new TextEncoder();
var textDecoder = new TextDecoder();
function getSubtle() {
  if (!globalThis.crypto || !globalThis.crypto.subtle) {
    throw new Error("WebCrypto subtle API is unavailable");
  }
  return globalThis.crypto.subtle;
}
function randomBytes(length) {
  const out = new Uint8Array(length);
  for (let off = 0; off < length; off += 65536) {
    const end = Math.min(off + 65536, length);
    globalThis.crypto.getRandomValues(out.subarray(off, end));
  }
  return out;
}
function concatBytes(...arrays) {
  let total = 0;
  for (const a of arrays) {
    total += a.length;
  }
  const out = new Uint8Array(total);
  let offset = 0;
  for (const a of arrays) {
    out.set(a, offset);
    offset += a.length;
  }
  return out;
}
function bytesToHex(bytes) {
  let hex = "";
  for (let i = 0; i < bytes.length; i++) {
    hex += bytes[i].toString(16).padStart(2, "0");
  }
  return hex;
}
function constantTimeEqual(a, b) {
  if (!(a instanceof Uint8Array) || !(b instanceof Uint8Array)) return false;
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}
function toBase64Url(bytes) {
  let bin = "";
  const chunk = 32768;
  for (let i = 0; i < bytes.length; i += chunk) {
    const sub = bytes.subarray(i, Math.min(i + chunk, bytes.length));
    bin += String.fromCharCode(...sub);
  }
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function fromBase64Url(str) {
  if (typeof str !== "string" || str.length === 0) {
    throw new Error("empty base64url string");
  }
  const cleaned = str.trim().replace(/-/g, "+").replace(/_/g, "/");
  const padLen = (4 - cleaned.length % 4) % 4;
  const padded = cleaned + "=".repeat(padLen);
  const bin = atob(padded);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    out[i] = bin.charCodeAt(i);
  }
  return out;
}
function readUint16BE(buf, off) {
  return (buf[off] << 8 | buf[off + 1]) >>> 0;
}
function writeUint16BE(buf, off, val) {
  buf[off] = val >>> 8 & 255;
  buf[off + 1] = val & 255;
}
function readUint32BE(buf, off) {
  return (buf[off] << 24 | buf[off + 1] << 16 | buf[off + 2] << 8 | buf[off + 3]) >>> 0;
}
function writeUint32BE(buf, off, val) {
  buf[off] = val >>> 24 & 255;
  buf[off + 1] = val >>> 16 & 255;
  buf[off + 2] = val >>> 8 & 255;
  buf[off + 3] = val & 255;
}
function writeUint64BE(buf, off, val) {
  const big = BigInt(val);
  const hi = Number(big >> 32n & 0xffffffffn);
  const lo = Number(big & 0xffffffffn);
  writeUint32BE(buf, off, hi);
  writeUint32BE(buf, off + 4, lo);
}
async function deriveKeys(masterPSK, relayID = "default") {
  if (typeof masterPSK !== "string" && !(masterPSK instanceof Uint8Array)) {
    throw new Error("masterPSK must be string or Uint8Array");
  }
  const ikm = typeof masterPSK === "string" ? textEncoder.encode(masterPSK) : masterPSK;
  if (ikm.length < 16) {
    throw new Error("masterPSK must be at least 16 bytes");
  }
  const rid = relayID && relayID.length > 0 ? relayID : "default";
  const subtle = getSubtle();
  const baseKey = await subtle.importKey("raw", ikm, "HKDF", false, [
    "deriveBits"
  ]);
  const derive32 = async (infoStr) => {
    const bits = await subtle.deriveBits(
      {
        name: "HKDF",
        hash: "SHA-256",
        salt: HKDF_SALT,
        info: textEncoder.encode(infoStr)
      },
      baseKey,
      256
    );
    return new Uint8Array(bits);
  };
  const [kEncRaw, kMacRaw, kTagRaw] = await Promise.all([
    derive32("enc:" + rid),
    derive32("mac:" + rid),
    derive32("tag:" + rid)
  ]);
  const [kEncKey, kMacKey, kTagKey] = await Promise.all([
    subtle.importKey("raw", kEncRaw, { name: "AES-GCM" }, false, [
      "encrypt",
      "decrypt"
    ]),
    subtle.importKey(
      "raw",
      kMacRaw,
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign", "verify"]
    ),
    subtle.importKey(
      "raw",
      kTagRaw,
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign", "verify"]
    )
  ]);
  return {
    relayID: rid,
    kEncRaw,
    kMacRaw,
    kTagRaw,
    kEncKey,
    kMacKey,
    kTagKey
  };
}
async function hmacSha256(hmacKey, data) {
  const sig = await getSubtle().sign("HMAC", hmacKey, data);
  return new Uint8Array(sig);
}
function buildAAD(tsUnix, dirByte, keyTag) {
  const aad = new Uint8Array(13);
  writeUint64BE(aad, 0, tsUnix);
  aad[8] = dirByte & 255;
  aad.set(keyTag.subarray(0, 4), 9);
  return aad;
}
async function sealEnvelope(keys, dirByte, plaintext, nowSec = Math.floor(Date.now() / 1e3)) {
  const nonce = randomBytes(12);
  const tagDigest = await hmacSha256(keys.kTagKey, nonce);
  const keyTag = tagDigest.subarray(0, 4);
  const tsMask = readUint32BE(tagDigest, 4);
  const tsXorVal = (nowSec >>> 0 ^ tsMask) >>> 0;
  const aad = buildAAD(nowSec, dirByte, keyTag);
  const encrypted = await getSubtle().encrypt(
    {
      name: "AES-GCM",
      iv: nonce,
      additionalData: aad,
      tagLength: 128
    },
    keys.kEncKey,
    plaintext
  );
  const sealed = new Uint8Array(encrypted);
  const out = new Uint8Array(20 + sealed.length);
  out.set(nonce, 0);
  out.set(keyTag, 12);
  writeUint32BE(out, 16, tsXorVal);
  out.set(sealed, 20);
  return { wire: out, nonce, keyTag, tsUnix: nowSec };
}
async function openEnvelope(keyRings, dirByte, wire, nowSec = Math.floor(Date.now() / 1e3), replayWindowSec = REPLAY_WINDOW_SEC) {
  const rings = Array.isArray(keyRings) ? keyRings : [keyRings];
  if (!(wire instanceof Uint8Array) || wire.length < 36) {
    throw new Error("envelope too short");
  }
  const nonce = wire.subarray(0, 12);
  const keyTag = wire.subarray(12, 16);
  const tsXorVal = readUint32BE(wire, 16);
  const sealed = wire.subarray(20);
  for (const keys of rings) {
    if (!keys) continue;
    const tagDigest = await hmacSha256(keys.kTagKey, nonce);
    const expectedTag = tagDigest.subarray(0, 4);
    if (!constantTimeEqual(keyTag, expectedTag)) {
      continue;
    }
    const tsMask = readUint32BE(tagDigest, 4);
    const tsUnix = (tsXorVal ^ tsMask) >>> 0;
    if (Math.abs(nowSec - tsUnix) > replayWindowSec) {
      throw new Error("timestamp outside replay window");
    }
    const aad = buildAAD(tsUnix, dirByte, keyTag);
    const plainBuf = await getSubtle().decrypt(
      {
        name: "AES-GCM",
        iv: nonce,
        additionalData: aad,
        tagLength: 128
      },
      keys.kEncKey,
      sealed
    );
    return {
      keys,
      nonce,
      keyTag,
      tsUnix,
      plaintext: new Uint8Array(plainBuf)
    };
  }
  throw new Error("unknown keyTag or authentication failure");
}
var ReplayCache = class {
  constructor(maxEntries = REPLAY_CACHE_MAX, ttlMs = REPLAY_CACHE_TTL_MS) {
    this.maxEntries = maxEntries;
    this.ttlMs = ttlMs;
    this.entries = /* @__PURE__ */ new Map();
  }
  /**
   * Returns true if fresh (inserted), false if duplicate/replay.
   */
  checkAndAdd(keyTag, nonce, nowMs = Date.now()) {
    this.prune(nowMs);
    const k = bytesToHex(keyTag) + ":" + bytesToHex(nonce);
    const existing = this.entries.get(k);
    if (existing !== void 0 && nowMs - existing <= this.ttlMs) {
      return false;
    }
    if (this.entries.size >= this.maxEntries) {
      const oldestKey = this.entries.keys().next().value;
      if (oldestKey !== void 0) {
        this.entries.delete(oldestKey);
      }
    }
    this.entries.set(k, nowMs);
    return true;
  }
  prune(nowMs = Date.now()) {
    for (const [k, ts] of this.entries) {
      if (nowMs - ts > this.ttlMs) {
        this.entries.delete(k);
      } else {
        break;
      }
    }
  }
  get size() {
    return this.entries.size;
  }
};
function encodeBatch({
  sessionID,
  ackSeq = 0,
  sackBitmap = 0,
  frames = [],
  minPad = 16,
  maxPad = 256
}) {
  if (!(sessionID instanceof Uint8Array) || sessionID.length !== 8) {
    throw new Error("sessionID must be 8 bytes");
  }
  const actualFrames = frames.length > 0 ? frames : [{ flags: FLAG_ACK_ONLY, streamID: 0, seq: 0, payload: new Uint8Array(0) }];
  if (actualFrames.length > MAX_FRAMES_PER_BATCH) {
    throw new Error(`too many frames in batch (${actualFrames.length})`);
  }
  let framesByteLen = 0;
  for (const f of actualFrames) {
    const p = f.payload || new Uint8Array(0);
    if (p.length > 65535) {
      throw new Error("subframe payload exceeds uint16");
    }
    framesByteLen += 11 + p.length;
  }
  let padLen = minPad;
  if (maxPad > minPad) {
    const rnd = randomBytes(2);
    const span = maxPad - minPad + 1;
    padLen = minPad + (rnd[0] << 8 | rnd[1]) % span;
  }
  const pad = padLen > 0 ? randomBytes(padLen) : new Uint8Array(0);
  const out = new Uint8Array(20 + framesByteLen + 2 + padLen);
  out[0] = MAGIC_0;
  out[1] = MAGIC_1;
  out[2] = PROTOCOL_VERSION;
  out.set(sessionID, 3);
  writeUint32BE(out, 11, ackSeq >>> 0);
  writeUint32BE(out, 15, sackBitmap >>> 0);
  out[19] = actualFrames.length & 255;
  let off = 20;
  for (const f of actualFrames) {
    const p = f.payload || new Uint8Array(0);
    out[off] = f.flags & 255;
    writeUint32BE(out, off + 1, (f.streamID || 0) >>> 0);
    writeUint32BE(out, off + 5, (f.seq || 0) >>> 0);
    writeUint16BE(out, off + 9, p.length);
    if (p.length > 0) {
      out.set(p, off + 11);
    }
    off += 11 + p.length;
  }
  writeUint16BE(out, off, padLen);
  if (padLen > 0) {
    out.set(pad, off + 2);
  }
  return out;
}
function decodeBatch(buf) {
  if (!(buf instanceof Uint8Array) || buf.length < 22) {
    throw new Error("batch too short");
  }
  if (buf[0] !== MAGIC_0 || buf[1] !== MAGIC_1 || buf[2] !== PROTOCOL_VERSION) {
    throw new Error("invalid batch magic or version");
  }
  const sessionID = buf.slice(3, 11);
  const ackSeq = readUint32BE(buf, 11);
  const sackBitmap = readUint32BE(buf, 15);
  const frameCount = buf[19];
  if (frameCount < 1 || frameCount > MAX_FRAMES_PER_BATCH) {
    throw new Error("invalid frameCount");
  }
  const frames = [];
  let off = 20;
  for (let i = 0; i < frameCount; i++) {
    if (off + 11 > buf.length) {
      throw new Error("truncated frame header");
    }
    const flags = buf[off];
    const streamID = readUint32BE(buf, off + 1);
    const seq = readUint32BE(buf, off + 5);
    const payloadLen = readUint16BE(buf, off + 9);
    off += 11;
    if (off + payloadLen > buf.length) {
      throw new Error("truncated frame payload");
    }
    const payload = buf.slice(off, off + payloadLen);
    off += payloadLen;
    frames.push({ flags, streamID, seq, payload });
  }
  if (off + 2 > buf.length) {
    throw new Error("missing trailing padLen");
  }
  const padLen = readUint16BE(buf, off);
  off += 2;
  if (off + padLen > buf.length) {
    throw new Error("truncated trailing pad");
  }
  if (off + padLen !== buf.length) {
    throw new Error("unexpected trailing bytes after pad");
  }
  return {
    sessionID,
    ackSeq,
    sackBitmap,
    frames,
    padLen
  };
}
function decodeOpenStreamPayload(payload) {
  if (payload.length < 5) {
    throw new Error("OPEN_STREAM payload too short");
  }
  const netType = payload[0];
  const hostLen = payload[1];
  if (hostLen === 0 || 2 + hostLen + 2 > payload.length) {
    throw new Error("invalid OPEN_STREAM hostLen");
  }
  const host = textDecoder.decode(payload.subarray(2, 2 + hostLen));
  const port = readUint16BE(payload, 2 + hostLen);
  const initialData = payload.slice(4 + hostLen);
  return { netType, host, port, initialData };
}
function encodeCloseStreamPayload(reasonCode = CLOSE_EOF, message = "") {
  const msgBytes = textEncoder.encode(message).subarray(0, 255);
  const out = new Uint8Array(2 + msgBytes.length);
  out[0] = reasonCode & 255;
  out[1] = msgBytes.length & 255;
  if (msgBytes.length > 0) {
    out.set(msgBytes, 2);
  }
  return out;
}
function encodeDatagramPayload({
  netType = NET_UDP,
  host,
  port,
  data = new Uint8Array(0)
}) {
  const hostBytes = textEncoder.encode(host);
  if (hostBytes.length === 0 || hostBytes.length > 255) {
    throw new Error("invalid datagram host length");
  }
  const out = new Uint8Array(6 + hostBytes.length + data.length);
  out[0] = netType & 255;
  out[1] = hostBytes.length & 255;
  out.set(hostBytes, 2);
  writeUint16BE(out, 2 + hostBytes.length, port & 65535);
  writeUint16BE(out, 4 + hostBytes.length, data.length & 65535);
  if (data.length > 0) {
    out.set(data, 6 + hostBytes.length);
  }
  return out;
}
function decodeDatagramPayload(payload) {
  if (payload.length < 7) {
    throw new Error("DATAGRAM payload too short");
  }
  const netType = payload[0];
  const hostLen = payload[1];
  if (hostLen === 0 || 6 + hostLen > payload.length) {
    throw new Error("invalid DATAGRAM hostLen");
  }
  const host = textDecoder.decode(payload.subarray(2, 2 + hostLen));
  const port = readUint16BE(payload, 2 + hostLen);
  const dgramLen = readUint16BE(payload, 4 + hostLen);
  if (6 + hostLen + dgramLen > payload.length) {
    throw new Error("truncated DATAGRAM data");
  }
  const data = payload.slice(6 + hostLen, 6 + hostLen + dgramLen);
  return { netType, host, port, data };
}
function encodeCtrlPayload(op, body = new Uint8Array(0)) {
  const out = new Uint8Array(3 + body.length);
  out[0] = op & 255;
  writeUint16BE(out, 1, body.length & 65535);
  if (body.length > 0) {
    out.set(body, 3);
  }
  return out;
}
function decodeCtrlPayload(payload) {
  if (payload.length < 3) {
    throw new Error("CTRL payload too short");
  }
  const op = payload[0];
  const bodyLen = readUint16BE(payload, 1);
  if (3 + bodyLen > payload.length) {
    throw new Error("truncated CTRL body");
  }
  const body = payload.slice(3, 3 + bodyLen);
  return { op, body };
}
async function computeReverseAuthProof(keys, sessionID, relayID) {
  const rid = relayID || keys.relayID || "default";
  const ridBytes = textEncoder.encode(rid);
  const msg = concatBytes(textEncoder.encode("rev:"), sessionID, ridBytes);
  const mac = await hmacSha256(keys.kMacKey, msg);
  return mac.subarray(0, 16);
}
async function decodeAndVerifyReverseCtrlBody(keys, sessionID, body) {
  if (body.length < 18) {
    throw new Error("reverse CTRL body too short");
  }
  const ridLen = body[0];
  if (ridLen === 0 || 1 + ridLen + 16 > body.length) {
    throw new Error("invalid reverse CTRL relayID length");
  }
  const relayID = textDecoder.decode(body.subarray(1, 1 + ridLen));
  const proof = body.subarray(1 + ridLen, 1 + ridLen + 16);
  const expected = await computeReverseAuthProof(keys, sessionID, relayID);
  if (!constantTimeEqual(proof, expected)) {
    throw new Error("invalid reverse authProof");
  }
  return { relayID, proof };
}

// src/decoy.js
var ENDPOINT_HEARTBEAT = "wp_heartbeat";
var ENDPOINT_COMMENTS = "wp_comments";
var ENDPOINT_OEMBED = "wp_oembed";
var ENDPOINT_TELEMETRY = "wp_telemetry";
var ALL_ENDPOINTS = [
  ENDPOINT_HEARTBEAT,
  ENDPOINT_COMMENTS,
  ENDPOINT_OEMBED,
  ENDPOINT_TELEMETRY
];
function detectEndpointKind(pathname) {
  const p = (pathname || "/").toLowerCase();
  if (p.endsWith("/wp-admin/admin-ajax.php") || p.includes("/admin-ajax.php")) {
    return ENDPOINT_HEARTBEAT;
  }
  if (p.endsWith("/wp-json/wp/v2/comments") || p.includes("/wp-json/wp/v2/comments")) {
    return ENDPOINT_COMMENTS;
  }
  if (p.endsWith("/wp-json/oembed/1.0/proxy") || p.includes("/wp-json/oembed/1.0/proxy")) {
    return ENDPOINT_OEMBED;
  }
  if (p.includes("/wp-content/uploads/") && p.endsWith("/telemetry-sync.json")) {
    return ENDPOINT_TELEMETRY;
  }
  return null;
}
function extractCarrierPayload(requestUrl, contentType, bodyText) {
  const url = typeof requestUrl === "string" ? new URL(requestUrl) : requestUrl;
  const kind = detectEndpointKind(url.pathname);
  const ct = (contentType || "").toLowerCase();
  const trimmed = (bodyText || "").trim();
  if (!trimmed) return null;
  let b64 = null;
  let matchedKind = kind;
  if (ct.includes("application/x-www-form-urlencoded")) {
    const params = new URLSearchParams(trimmed);
    const candidate = params.get("data") || params.get("payload") || params.get("token");
    if (candidate) {
      b64 = candidate;
      matchedKind = matchedKind || ENDPOINT_HEARTBEAT;
    }
  } else {
    let json = null;
    try {
      json = JSON.parse(trimmed);
    } catch {
      json = null;
    }
    if (json && typeof json === "object") {
      if (kind === ENDPOINT_HEARTBEAT && typeof json.data === "string") {
        b64 = json.data;
      } else if (kind === ENDPOINT_COMMENTS && typeof json.content === "string") {
        b64 = json.content;
      } else if (kind === ENDPOINT_OEMBED && typeof json.token === "string") {
        b64 = json.token;
      } else if (kind === ENDPOINT_TELEMETRY && typeof json.payload === "string") {
        b64 = json.payload;
      } else {
        const candidate = typeof json.data === "string" && json.data || typeof json.content === "string" && json.content || typeof json.token === "string" && json.token || typeof json.payload === "string" && json.payload || null;
        if (candidate) {
          b64 = candidate;
          if (!matchedKind) {
            if (typeof json.content === "string") matchedKind = ENDPOINT_COMMENTS;
            else if (typeof json.token === "string") matchedKind = ENDPOINT_OEMBED;
            else if (typeof json.payload === "string") matchedKind = ENDPOINT_TELEMETRY;
            else matchedKind = ENDPOINT_HEARTBEAT;
          }
        }
      }
    }
  }
  if (!b64 || b64.length < 48) {
    return null;
  }
  try {
    const envelopeBytes = fromBase64Url(b64);
    if (envelopeBytes.length < 36) return null;
    return {
      endpointKind: matchedKind || ENDPOINT_HEARTBEAT,
      envelopeBytes
    };
  } catch {
    return null;
  }
}
function wrapCarrierResponse(endpointKind, b64urlPayload, nowSec = Math.floor(Date.now() / 1e3), siteOrigin = "https://example.com") {
  const jitter = randomBytes(1)[0] % 5 - 2;
  const ts = nowSec + jitter;
  let body;
  switch (endpointKind) {
    case ENDPOINT_COMMENTS: {
      const idBytes = randomBytes(2);
      const commentId = 1e3 + (idBytes[0] << 8 | idBytes[1]) % 89e3;
      const iso = new Date(nowSec * 1e3).toISOString().replace(/\.\d{3}Z$/, "Z");
      body = JSON.stringify({
        id: commentId,
        status: "approved",
        date_gmt: iso,
        meta: {
          _wp_sync: b64urlPayload
        }
      });
      break;
    }
    case ENDPOINT_OEMBED:
      body = JSON.stringify({
        version: "1.0",
        type: "rich",
        provider_name: "WordPress",
        html: `<!-- ${b64urlPayload} -->`
      });
      break;
    case ENDPOINT_TELEMETRY:
      body = JSON.stringify({
        schema: 1,
        updated: ts,
        checksum: b64urlPayload
      });
      break;
    case ENDPOINT_HEARTBEAT:
    default:
      body = JSON.stringify({
        "wp-auth-check": true,
        server_time: ts,
        rest_nonce: b64urlPayload
      });
      break;
  }
  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=UTF-8",
      "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
      "X-Robots-Tag": "noindex",
      Link: `<${siteOrigin}/wp-json/>; rel="https://api.w.org/"`
    }
  });
}
function buildCarrierRequest(baseUrl, b64urlPayload, endpointKind = null, nowSec = Math.floor(Date.now() / 1e3)) {
  const kind = endpointKind || ALL_ENDPOINTS[randomBytes(1)[0] % ALL_ENDPOINTS.length];
  const base = baseUrl.replace(/\/+$/, "");
  const nowDate = new Date(nowSec * 1e3);
  const yyyy = String(nowDate.getUTCFullYear());
  const mm = String(nowDate.getUTCMonth() + 1).padStart(2, "0");
  const wpNonce = bytesToHex(randomBytes(4));
  const headers = {
    Accept: "application/json, text/javascript, */*; q=0.01",
    "Accept-Language": "en-US,en;q=0.9",
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36",
    "X-Requested-With": "XMLHttpRequest",
    Referer: `${base}/wp-admin/post.php?post=142&action=edit`
  };
  let url;
  let body;
  switch (kind) {
    case ENDPOINT_COMMENTS:
      url = `${base}/wp-json/wp/v2/comments`;
      headers["Content-Type"] = "application/json";
      body = JSON.stringify({
        post: 142,
        content: b64urlPayload,
        author_name: "guest"
      });
      break;
    case ENDPOINT_OEMBED:
      url = `${base}/wp-json/oembed/1.0/proxy`;
      headers["Content-Type"] = "application/json";
      body = JSON.stringify({
        url: `${base}/2026/03/editorial-notes/`,
        format: "json",
        token: b64urlPayload
      });
      break;
    case ENDPOINT_TELEMETRY:
      url = `${base}/wp-content/uploads/${yyyy}/${mm}/telemetry-sync.json`;
      headers["Content-Type"] = "application/json";
      body = JSON.stringify({
        schema: 1,
        client_ts: nowSec + (randomBytes(1)[0] % 5 - 2),
        payload: b64urlPayload
      });
      break;
    case ENDPOINT_HEARTBEAT:
    default: {
      url = `${base}/wp-admin/admin-ajax.php?action=wp_heartbeat&_wpnonce=${wpNonce}`;
      const formMode = (randomBytes(1)[0] & 1) === 0;
      if (formMode) {
        headers["Content-Type"] = "application/x-www-form-urlencoded; charset=UTF-8";
        const form = new URLSearchParams();
        form.set("action", "heartbeat");
        form.set("data", b64urlPayload);
        form.set("screen_id", "edit-post");
        body = form.toString();
      } else {
        headers["Content-Type"] = "application/json";
        body = JSON.stringify({
          action: "heartbeat",
          data: b64urlPayload,
          screen_id: "edit-post"
        });
      }
      break;
    }
  }
  return { endpointKind: kind, url, headers, body };
}
function extractCarrierResponse(endpointKind, responseText) {
  let json;
  try {
    json = JSON.parse(responseText);
  } catch {
    throw new Error("non-JSON carrier response");
  }
  if (!json || typeof json !== "object") {
    throw new Error("invalid carrier response object");
  }
  let b64 = null;
  if (endpointKind === ENDPOINT_COMMENTS) {
    b64 = json.meta && typeof json.meta._wp_sync === "string" ? json.meta._wp_sync : null;
  } else if (endpointKind === ENDPOINT_OEMBED) {
    if (typeof json.html === "string") {
      const m = json.html.match(/<!--\s*([A-Za-z0-9\-_=]+)\s*-->/);
      if (m) b64 = m[1];
    }
  } else if (endpointKind === ENDPOINT_TELEMETRY) {
    b64 = typeof json.checksum === "string" ? json.checksum : null;
  } else {
    b64 = typeof json.rest_nonce === "string" ? json.rest_nonce : null;
  }
  if (!b64) {
    let htmlToken = null;
    if (typeof json.html === "string") {
      const m = json.html.match(/<!--\s*([A-Za-z0-9\-_=]+)\s*-->/);
      if (m) htmlToken = m[1];
    }
    b64 = typeof json.rest_nonce === "string" && json.rest_nonce || json.meta && typeof json.meta._wp_sync === "string" && json.meta._wp_sync || typeof json.checksum === "string" && json.checksum || htmlToken || null;
  }
  if (!b64) {
    throw new Error("carrier response missing encrypted envelope");
  }
  return fromBase64Url(b64);
}
function buildDecoyResponse(request, options = {}) {
  const url = new URL(request.url);
  const path = url.pathname.toLowerCase();
  const accept = (request.headers.get("accept") || "").toLowerCase();
  const siteName = options.siteName || "Editorial Journal & Studio Archive";
  const siteOrigin = options.siteOrigin || `${url.protocol}//${url.host}`;
  const baseHeaders = {
    "X-Pingback": `${siteOrigin}/xmlrpc.php`,
    Link: `<${siteOrigin}/wp-json/>; rel="https://api.w.org/"`,
    "Cache-Control": "public, max-age=120"
  };
  if (path.includes("/wp-json/")) {
    if (path.includes("/wp-json/wp/v2/comments")) {
      const body = JSON.stringify([
        {
          id: 1,
          post: 1,
          author_name: "A WordPress Commenter",
          date: "2026-02-14T10:15:00",
          status: "approved",
          content: {
            rendered: "<p>Hi, this is a comment. Welcome to the editorial archive.</p>\n"
          }
        }
      ]);
      return new Response(body, {
        status: 200,
        headers: {
          ...baseHeaders,
          "Content-Type": "application/json; charset=UTF-8"
        }
      });
    }
    if (path.includes("/wp-json/oembed/")) {
      const body = JSON.stringify({
        version: "1.0",
        provider_name: siteName,
        provider_url: siteOrigin,
        type: "rich",
        width: 600,
        height: 338,
        title: "Typography & Editorial Craft",
        html: `<blockquote class="wp-embedded-content"><a href="${siteOrigin}/">Typography &amp; Editorial Craft</a></blockquote>`
      });
      return new Response(body, {
        status: 200,
        headers: {
          ...baseHeaders,
          "Content-Type": "application/json; charset=UTF-8"
        }
      });
    }
    const indexJson = JSON.stringify({
      name: siteName,
      description: "Independent essays on design systems, web typography, and media publishing.",
      url: siteOrigin,
      home: siteOrigin,
      gmt_offset: 0,
      timezone_string: "UTC",
      namespaces: ["oembed/1.0", "wp/v2"],
      authentication: [],
      _links: {
        help: [{ href: "https://developer.wordpress.org/rest-api/" }]
      }
    });
    return new Response(indexJson, {
      status: 200,
      headers: {
        ...baseHeaders,
        "Content-Type": "application/json; charset=UTF-8"
      }
    });
  }
  if (path.includes("/wp-admin/admin-ajax.php")) {
    if (request.method === "POST" && accept.includes("application/json")) {
      return new Response(JSON.stringify({ success: true, data: { server_time: Math.floor(Date.now() / 1e3) } }), {
        status: 200,
        headers: {
          ...baseHeaders,
          "Content-Type": "application/json; charset=UTF-8"
        }
      });
    }
    return new Response("0", {
      status: 200,
      headers: {
        ...baseHeaders,
        "Content-Type": "text/html; charset=UTF-8"
      }
    });
  }
  if (path.endsWith(".map") || path.endsWith(".png") || path.endsWith(".jpg") || path.endsWith(".css") || path.endsWith(".js")) {
    return new Response(
      '<!DOCTYPE html><html lang="en-US"><head><meta charset="UTF-8"><title>Page not found</title></head><body><h1>404 Not Found</h1><p>The requested resource could not be found on this server.</p></body></html>',
      {
        status: 404,
        headers: {
          "Content-Type": "text/html; charset=UTF-8"
        }
      }
    );
  }
  const html = `<!DOCTYPE html>
<html lang="en-US">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="generator" content="WordPress 6.7.2">
  <title>${escapeHtml(siteName)} &#8211; Notes on Editorial Design</title>
  <link rel="https://api.w.org/" href="${escapeHtml(siteOrigin)}/wp-json/">
  <style>
    body{font-family:Georgia,"Times New Roman",serif;max-width:740px;margin:3rem auto;padding:0 1.25rem;line-height:1.65;color:#1e2226;background:#faf9f6}
    header{border-bottom:1px solid #e2dfd7;padding-bottom:1.25rem;margin-bottom:2rem}
    h1{font-size:1.9rem;margin:0 0 .35rem}
    .meta{color:#666;font-size:.9rem}
    article{margin-bottom:2.25rem}
    footer{border-top:1px solid #e2dfd7;padding-top:1rem;color:#666;font-size:.85rem}
  </style>
</head>
<body class="home blog wp-embed-responsive">
  <header>
    <h1>${escapeHtml(siteName)}</h1>
    <div class="meta">Independent essays on design systems, print grids, and web typography</div>
  </header>
  <main>
    <article>
      <h2><a href="${escapeHtml(siteOrigin)}/2026/03/grid-discipline/">Notes on Baseline Grid Discipline</a></h2>
      <div class="meta">Published March 18, 2026 &middot; Editorial</div>
      <p>Consistent vertical rhythm across responsive viewports depends on pairing line-height ratios with deliberate measure constraints rather than arbitrary utility classes.</p>
    </article>
    <article>
      <h2><a href="${escapeHtml(siteOrigin)}/2026/02/static-assets-caching/">Cache Headers for Static Media Libraries</a></h2>
      <div class="meta">Published February 9, 2026 &middot; Infrastructure</div>
      <p>Serving immutable hashed media bundles behind standard edge caching preserves low latency while keeping origin bandwidth predictable.</p>
    </article>
  </main>
  <footer>
    <p>Proudly powered by WordPress.</p>
  </footer>
</body>
</html>`;
  return new Response(html, {
    status: 200,
    headers: {
      ...baseHeaders,
      "Content-Type": "text/html; charset=UTF-8"
    }
  });
}
function escapeHtml(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

// src/ssrf.js
var BLOCKED_HOSTNAMES = /* @__PURE__ */ new Set([
  "localhost",
  "localhost.localdomain",
  "ip6-localhost",
  "ip6-loopback",
  "metadata",
  "metadata.google.internal",
  "metadata.goog",
  "169.254.169.254"
]);
function parseIPv4(ip) {
  const parts = ip.split(".");
  if (parts.length !== 4) return null;
  const bytes = new Uint8Array(4);
  for (let i = 0; i < 4; i++) {
    if (!/^\d+$/.test(parts[i])) return null;
    const n = Number(parts[i]);
    if (n < 0 || n > 255) return null;
    if (parts[i].length > 1 && parts[i].startsWith("0")) return null;
    bytes[i] = n;
  }
  return bytes;
}
function isBlockedIPv4Bytes(b) {
  const a = b[0];
  const c = b[1];
  if (a === 0) return "unspecified";
  if (a === 10) return "rfc1918";
  if (a === 100 && c >= 64 && c <= 127) return "cgnat";
  if (a === 127) return "loopback";
  if (a === 169 && c === 254) return "link-local";
  if (a === 172 && c >= 16 && c <= 31) return "rfc1918";
  if (a === 192 && c === 0 && b[2] === 0) return "reserved";
  if (a === 192 && c === 168) return "rfc1918";
  if (a === 198 && (c === 18 || c === 19)) return "benchmark";
  if (a >= 224) return "multicast-or-reserved";
  return null;
}
function parseIPv6(raw) {
  let ip = raw.trim();
  if (ip.startsWith("[") && ip.endsWith("]")) {
    ip = ip.slice(1, -1);
  }
  const zoneIdx = ip.indexOf("%");
  if (zoneIdx !== -1) {
    ip = ip.slice(0, zoneIdx);
  }
  if (!ip.includes(":")) return null;
  const lastColon = ip.lastIndexOf(":");
  const tail = ip.slice(lastColon + 1);
  let v4Tail = null;
  if (tail.includes(".")) {
    v4Tail = parseIPv4(tail);
    if (!v4Tail) return null;
    const hi = (v4Tail[0] << 8 | v4Tail[1]).toString(16);
    const lo = (v4Tail[2] << 8 | v4Tail[3]).toString(16);
    ip = ip.slice(0, lastColon + 1) + `${hi}:${lo}`;
  }
  const dblIdx = ip.indexOf("::");
  if (dblIdx !== -1 && ip.indexOf("::", dblIdx + 2) !== -1) {
    return null;
  }
  let headGroups = [];
  let tailGroups = [];
  if (dblIdx !== -1) {
    const headStr = ip.slice(0, dblIdx);
    const tailStr = ip.slice(dblIdx + 2);
    headGroups = headStr ? headStr.split(":") : [];
    tailGroups = tailStr ? tailStr.split(":") : [];
    if (headGroups.length + tailGroups.length > 7) return null;
  } else {
    headGroups = ip.split(":");
    if (headGroups.length !== 8) return null;
  }
  const groups = new Uint16Array(8);
  const parseGroup = (g) => {
    if (!/^[0-9a-fA-F]{1,4}$/.test(g)) return null;
    return parseInt(g, 16);
  };
  for (let i = 0; i < headGroups.length; i++) {
    const v = parseGroup(headGroups[i]);
    if (v === null) return null;
    groups[i] = v;
  }
  const missing = 8 - headGroups.length - tailGroups.length;
  for (let i = 0; i < tailGroups.length; i++) {
    const v = parseGroup(tailGroups[i]);
    if (v === null) return null;
    groups[headGroups.length + missing + i] = v;
  }
  return groups;
}
function isBlockedIPv6Groups(g) {
  const allZeroPrefix = g[0] === 0 && g[1] === 0 && g[2] === 0 && g[3] === 0 && g[4] === 0;
  if (allZeroPrefix && g[5] === 0 && g[6] === 0 && g[7] === 0) {
    return "unspecified";
  }
  if (allZeroPrefix && g[5] === 0 && g[6] === 0 && g[7] === 1) {
    return "loopback";
  }
  if (allZeroPrefix && g[5] === 65535) {
    const v4 = new Uint8Array([
      g[6] >> 8 & 255,
      g[6] & 255,
      g[7] >> 8 & 255,
      g[7] & 255
    ]);
    const reason = isBlockedIPv4Bytes(v4);
    if (reason) return "ipv4-mapped-" + reason;
  }
  if (allZeroPrefix && g[5] === 0) {
    const v4 = new Uint8Array([
      g[6] >> 8 & 255,
      g[6] & 255,
      g[7] >> 8 & 255,
      g[7] & 255
    ]);
    const reason = isBlockedIPv4Bytes(v4);
    if (reason) return "ipv4-compat-" + reason;
  }
  if (g[0] === 100 && g[1] === 65435) {
    const v4 = new Uint8Array([
      g[6] >> 8 & 255,
      g[6] & 255,
      g[7] >> 8 & 255,
      g[7] & 255
    ]);
    const reason = isBlockedIPv4Bytes(v4);
    if (reason) return "nat64-" + reason;
  }
  if (g[0] === 8194) {
    const v4 = new Uint8Array([
      g[1] >> 8 & 255,
      g[1] & 255,
      g[2] >> 8 & 255,
      g[2] & 255
    ]);
    const reason = isBlockedIPv4Bytes(v4);
    if (reason) return "6to4-" + reason;
  }
  if (g[0] === 0x2001 && g[1] === 0x0db8) {
    return "documentation";
  }
  if (g[0] === 0x2001 && g[1] === 0x0000) {
    return "teredo";
  }
  if (g[0] === 0x0100 && g[1] === 0 && g[2] === 0 && g[3] === 0) {
    return "discard";
  }
  if ((g[0] & 65024) === 64512) {
    return "ula";
  }
  if ((g[0] & 65472) === 65152) {
    return "link-local";
  }
  if ((g[0] & 65472) === 65216) {
    return "site-local";
  }
  if ((g[0] & 65280) === 65280) {
    return "multicast";
  }
  return null;
}
function isBlockedIP(ip) {
  const clean = ip.trim().replace(/^\[|\]$/g, "");
  const v4 = parseIPv4(clean);
  if (v4) {
    return isBlockedIPv4Bytes(v4);
  }
  const v6 = parseIPv6(clean);
  if (v6) {
    return isBlockedIPv6Groups(v6);
  }
  return null;
}
async function validateTargetHost(host, port, options = {}) {
  if (!host || typeof host !== "string") {
    return { allowed: false, reason: "empty host" };
  }
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    return { allowed: false, reason: "invalid port" };
  }
  const trimmed = host.trim().toLowerCase().replace(/^\[|\]$/g, "").replace(/\.+$/, "");
  if (!trimmed || trimmed.length > 255) {
    return { allowed: false, reason: "invalid hostname" };
  }
  if (options.allowPrivateForTest === true) {
    return { allowed: true, dialHost: trimmed, originalHost: trimmed };
  }
  if (BLOCKED_HOSTNAMES.has(trimmed) || trimmed.endsWith(".local") || trimmed.endsWith(".internal") || trimmed.endsWith(".localhost")) {
    return { allowed: false, reason: "blocked internal hostname" };
  }
  const v4 = parseIPv4(trimmed);
  if (v4) {
    const blocked = isBlockedIPv4Bytes(v4);
    if (blocked) return { allowed: false, reason: blocked };
    return { allowed: true, dialHost: trimmed, originalHost: trimmed };
  }
  if (/^(?:0x[0-9a-f]+|\d+)(?:\.(?:0x[0-9a-f]+|\d+)){0,3}$/i.test(trimmed)) {
    return { allowed: false, reason: "non-canonical ipv4 literal" };
  }
  const v6 = parseIPv6(trimmed);
  if (v6) {
    const blocked = isBlockedIPv6Groups(v6);
    if (blocked) return { allowed: false, reason: blocked };
    return { allowed: true, dialHost: trimmed, originalHost: trimmed };
  }
  if (typeof options.resolveDns === "function") {
    let ips;
    try {
      ips = await options.resolveDns(trimmed);
    } catch {
      return { allowed: false, reason: "dns resolution failed" };
    }
    if (!Array.isArray(ips) || ips.length === 0) {
      return { allowed: false, reason: "empty dns resolution" };
    }
    for (const ip of ips) {
      const blocked = isBlockedIP(ip);
      if (blocked) {
        return { allowed: false, reason: `dns resolved to blocked ip (${blocked})` };
      }
    }
    return { allowed: true, dialHost: ips[0], originalHost: trimmed };
  }
  return { allowed: false, reason: "dns resolver unavailable" };
}


function createDoHResolver(fetchFn = globalThis.fetch) {
  if (typeof fetchFn !== "function") return null;
  return async (hostname) => {
    const encoded = encodeURIComponent(hostname);
    const ips = [];
    for (const qtype of ["A", "AAAA"]) {
      const resp = await fetchFn(`https://cloudflare-dns.com/dns-query?name=${encoded}&type=${qtype}`, {
        headers: { accept: "application/dns-json" }
      });
      if (!resp || !resp.ok) continue;
      const data = await resp.json();
      if (data && Array.isArray(data.Answer)) {
        const wantType = qtype === "A" ? 1 : 28;
        for (const ans of data.Answer) {
          if (ans && ans.type === wantType && typeof ans.data === "string") {
            ips.push(ans.data.trim());
          }
        }
      }
    }
    return ips;
  };
}

// src/relay-core.js
var MAX_STREAMS_PER_SESSION = 32;
var SESSION_IDLE_MS = 180 * 1e3;
var MAX_SOCKET_SLICE_BYTES = 6e4;
var MAX_DOWNLINK_BATCH_BYTES = 65e3;
var DEFAULT_RETRANSMIT_COOLDOWN_MS = 450;
var InMemoryRelayStore = class {
  constructor() {
    this.replayCache = new ReplayCache();
    this.sessions = /* @__PURE__ */ new Map();
    this.reverseRegistrations = /* @__PURE__ */ new Map();
    this.nextRevStreamID = 1;
    this.revClientToServer = /* @__PURE__ */ new Map();
    this.revServerToClient = /* @__PURE__ */ new Map();
  }
};
var RelayEngine = class {
  /**
   * @param {object} config
   * @param {string} config.relaySecret
   * @param {string} [config.relayID='default']
   * @param {Array<{secret: string, relayID?: string}>} [config.relayKeys]
   * @param {number} [config.maxChunkBytes=32768]
   * @param {string} [config.upstreamUrl] - When set, forwards batches to upstream NL-WP-v2 worker/server
   * @param {string} [config.upstreamSecret] - Optional separate PSK for hop-2 (defaults to relaySecret)
   * @param {string} [config.upstreamRelayID] - Optional separate relayID for hop-2 (defaults to relayID)
   * @param {boolean} [config.allowPrivateForTest=false]
   * @param {number} [config.downlinkWaitMs=25]
   * @param {string} [config.siteName]
   * @param {object} adapters
   * @param {InMemoryRelayStore} [adapters.store]
   * @param {Function|null} [adapters.dialTcp] - (host, port, initialData) => Promise<SocketHandle>
   * @param {Function|null} [adapters.sendDatagram] - (host, port, data) => Promise<Uint8Array|null>
   * @param {Function|null} [adapters.upstreamFetch] - (url, init) => Promise<Response>
   * @param {Function|null} [adapters.resolveDns] - (host) => Promise<string[]>
   */
  constructor(config = {}, adapters = {}) {
    this.config = {
      relayID: config.relayID || "default",
      relaySecret: config.relaySecret || "",
      relayKeys: Array.isArray(config.relayKeys) ? config.relayKeys : [],
      maxChunkBytes: clampChunkBytes(config.maxChunkBytes),
      upstreamUrl: config.upstreamUrl || "",
      upstreamSecret: config.upstreamSecret || "",
      upstreamRelayID: config.upstreamRelayID || "",
      allowPrivateForTest: Boolean(config.allowPrivateForTest),
      downlinkWaitMs: typeof config.downlinkWaitMs === "number" ? config.downlinkWaitMs : 25,
      retransmitCooldownMs: typeof config.retransmitCooldownMs === "number" && config.retransmitCooldownMs >= 0 ? config.retransmitCooldownMs : DEFAULT_RETRANSMIT_COOLDOWN_MS,
      siteName: config.siteName || "Editorial Journal & Studio Archive"
    };
    this.store = adapters.store || new InMemoryRelayStore();
    this.dialTcp = adapters.dialTcp || null;
    this.sendDatagram = adapters.sendDatagram || null;
    this.upstreamFetch = adapters.upstreamFetch || (typeof globalThis.fetch === "function" ? globalThis.fetch.bind(globalThis) : null);
    this.resolveDns = adapters.resolveDns || null;
    this._keyRingsPromise = null;
    this._upstreamKeysPromise = null;
  }
  async getKeyRings() {
    if (!this._keyRingsPromise) {
      this._keyRingsPromise = (async () => {
        const specs = [];
        if (this.config.relaySecret && this.config.relaySecret.length >= 16) {
          specs.push({
            secret: this.config.relaySecret,
            relayID: this.config.relayID
          });
        }
        for (const item of this.config.relayKeys) {
          if (item && item.secret && item.secret.length >= 16) {
            specs.push({
              secret: item.secret,
              relayID: item.relayID || this.config.relayID || "default"
            });
          }
        }
        return Promise.all(specs.map((s) => deriveKeys(s.secret, s.relayID)));
      })();
    }
    return this._keyRingsPromise;
  }
  async getUpstreamKeys() {
    if (!this.config.upstreamUrl) return null;
    if (!this._upstreamKeysPromise) {
      this._upstreamKeysPromise = (async () => {
        const sec = this.config.upstreamSecret || this.config.relaySecret;
        const rid = this.config.upstreamRelayID || this.config.relayID || "default";
        return deriveKeys(sec, rid);
      })();
    }
    return this._upstreamKeysPromise;
  }
  /**
   * Handle an incoming HTTP Request and return a Response (encrypted WP carrier or benign decoy).
   */
  async handleRequest(request) {
    if (request.method !== "POST") {
      return buildDecoyResponse(request, { siteName: this.config.siteName });
    }
    let bodyText = "";
    try {
      bodyText = await request.text();
    } catch {
      return buildDecoyResponse(request, { siteName: this.config.siteName });
    }
    const extracted = extractCarrierPayload(
      request.url,
      request.headers.get("content-type") || "",
      bodyText
    );
    if (!extracted) {
      return buildDecoyResponse(request, { siteName: this.config.siteName });
    }
    const keyRings = await this.getKeyRings();
    if (keyRings.length === 0) {
      return buildDecoyResponse(request, { siteName: this.config.siteName });
    }
    let opened;
    try {
      opened = await openEnvelope(
        keyRings,
        DIR_C2S,
        extracted.envelopeBytes,
        Math.floor(Date.now() / 1e3)
      );
    } catch {
      return buildDecoyResponse(request, { siteName: this.config.siteName });
    }
    if (!this.store.replayCache.checkAndAdd(opened.keyTag, opened.nonce, Date.now())) {
      return buildDecoyResponse(request, { siteName: this.config.siteName });
    }
    let batch;
    try {
      batch = decodeBatch(opened.plaintext);
    } catch {
      return buildDecoyResponse(request, { siteName: this.config.siteName });
    }
    this.pruneIdleSessions(Date.now());
    const session = this.getOrCreateSession(batch.sessionID, opened.keys);
    session.lastActiveMs = Date.now();
    this.ackOutbox(session, batch.ackSeq, batch.sackBitmap);
    const hasReverseCtrl = batch.frames.some((f) => {
      if (f.flags !== FLAG_CTRL) return false;
      try {
        const c = decodeCtrlPayload(f.payload);
        return c.op === CTRL_REVERSE_REGISTER || c.op === CTRL_REVERSE_DIAL;
      } catch {
        return false;
      }
    });
    if (this.config.upstreamUrl && !hasReverseCtrl && !session.isReverseServer && !session.reverseRelayID) {
      return this.forwardChainedBatch(
        request,
        extracted.endpointKind,
        opened.keys,
        batch
      );
    }
    await this.processInboundBatch(session, batch);
    const hasOpenStreams = session.streams.size > 0 || session.isReverseServer || Boolean(session.reverseRelayID);
    if (session.outbox.length === 0 && session.ephemeralOutbox.length === 0 && hasOpenStreams && this.config.downlinkWaitMs > 0) {
      await waitForSessionDownlink(session, this.config.downlinkWaitMs);
    }
    const s2cBatchBytes = this.buildDownlinkBatch(session);
    const sealed = await sealEnvelope(
      opened.keys,
      DIR_S2C,
      s2cBatchBytes,
      Math.floor(Date.now() / 1e3)
    );
    const urlObj = new URL(request.url);
    return wrapCarrierResponse(
      extracted.endpointKind,
      toBase64Url(sealed.wire),
      Math.floor(Date.now() / 1e3),
      `${urlObj.protocol}//${urlObj.host}`
    );
  }
  /**
   * Forward decoded C2S batch to upstream Cloudflare Worker or NexusLink Server
   * re-encapsulating into a fresh rotated WordPress POST with clean headers.
   */
  async forwardChainedBatch(request, endpointKind, clientKeys, batch) {
    if (!this.upstreamFetch) {
      return buildDecoyResponse(request, { siteName: this.config.siteName });
    }
    const upstreamKeys = await this.getUpstreamKeys();
    const nowSec = Math.floor(Date.now() / 1e3);
    const hopPlain = encodeBatch({
      sessionID: batch.sessionID,
      ackSeq: batch.ackSeq,
      sackBitmap: batch.sackBitmap,
      frames: batch.frames
    });
    const hopSealed = await sealEnvelope(upstreamKeys, DIR_C2S, hopPlain, nowSec);
    const carrierReq = buildCarrierRequest(
      this.config.upstreamUrl,
      toBase64Url(hopSealed.wire),
      null,
      nowSec
    );
    let upResp;
    try {
      upResp = await this.upstreamFetch(carrierReq.url, {
        method: "POST",
        headers: carrierReq.headers,
        body: carrierReq.body
      });
    } catch {
      return new Response("Bad Gateway", { status: 502 });
    }
    if (!upResp || !upResp.ok) {
      return new Response("Bad Gateway", { status: upResp ? upResp.status : 502 });
    }
    let upText = "";
    try {
      upText = await upResp.text();
    } catch {
      return new Response("Bad Gateway", { status: 502 });
    }
    let upEnvelopeBytes;
    try {
      upEnvelopeBytes = extractCarrierResponse(carrierReq.endpointKind, upText);
    } catch {
      return new Response("Bad Gateway", { status: 502 });
    }
    let upOpened;
    try {
      upOpened = await openEnvelope(
        [upstreamKeys],
        DIR_S2C,
        upEnvelopeBytes,
        Math.floor(Date.now() / 1e3)
      );
    } catch {
      return new Response("Bad Gateway", { status: 502 });
    }
    const clientSealed = await sealEnvelope(
      clientKeys,
      DIR_S2C,
      upOpened.plaintext,
      Math.floor(Date.now() / 1e3)
    );
    const urlObj = new URL(request.url);
    return wrapCarrierResponse(
      endpointKind,
      toBase64Url(clientSealed.wire),
      Math.floor(Date.now() / 1e3),
      `${urlObj.protocol}//${urlObj.host}`
    );
  }
  getOrCreateSession(sessionID, keys) {
    const sessionHex = bytesToHex(sessionID) + ":" + keys.relayID;
    let sess = this.store.sessions.get(sessionHex);
    if (!sess) {
      sess = {
        sessionID: new Uint8Array(sessionID),
        sessionHex,
        keys,
        clientAckSeq: 0,
        clientReorderBuffer: /* @__PURE__ */ new Map(),
        reorderBytes: 0,
        nextServerSeq: 1,
        outbox: [],
        // reliable frames waiting for client ackSeq
        outboxBytes: 0,
        ephemeralOutbox: [],
        // non-sequenced CTRL/DATAGRAM responses
        streams: /* @__PURE__ */ new Map(),
        isReverseServer: false,
        reverseRelayID: "",
        lastActiveMs: Date.now(),
        waiters: /* @__PURE__ */ new Set()
      };
      this.store.sessions.set(sessionHex, sess);
    }
    return sess;
  }
  notifySessionWaiters(session) {
    if (!session || session.waiters.size === 0) return;
    for (const resolve of session.waiters) {
      resolve();
    }
    session.waiters.clear();
  }
  ackOutbox(session, ackSeq, sackBitmap) {
    if (session.outbox.length === 0) return;
    const retained = [];
    let newBytes = 0;
    for (const f of session.outbox) {
      let acked = f.seq <= ackSeq;
      if (!acked && sackBitmap !== 0 && f.seq > ackSeq && f.seq <= ackSeq + 32) {
        const bit = f.seq - ackSeq - 1;
        if ((sackBitmap >>> bit & 1) === 1) {
          acked = true;
        }
      }
      if (!acked) {
        retained.push(f);
        newBytes += f.payload.length;
      }
    }
    session.outbox = retained;
    session.outboxBytes = newBytes;
  }
  enqueueReliable(session, flags, streamID, payload) {
    if (session.outbox.length >= OUTBOX_MAX_FRAMES || session.outboxBytes + payload.length > OUTBOX_MAX_BYTES) {
      if (flags !== FLAG_CLOSE_STREAM) {
        const errPayload = encodeCloseStreamPayload(
          CLOSE_QUOTA_EXCEEDED,
          "outbox limit"
        );
        if (session.outbox.length < OUTBOX_MAX_FRAMES) {
          const seq2 = session.nextServerSeq++;
          session.outbox.push({
            seq: seq2,
            flags: FLAG_CLOSE_STREAM,
            streamID,
            payload: errPayload,
            lastSentAtMs: 0
          });
          session.outboxBytes += errPayload.length;
        }
      }
      this.notifySessionWaiters(session);
      return false;
    }
    const seq = session.nextServerSeq++;
    session.outbox.push({ seq, flags, streamID, payload, lastSentAtMs: 0 });
    session.outboxBytes += payload.length;
    this.notifySessionWaiters(session);
    return true;
  }
  enqueueEphemeral(session, flags, streamID, payload) {
    if (session.ephemeralOutbox.length >= OUTBOX_MAX_FRAMES) {
      session.ephemeralOutbox.shift();
    }
    session.ephemeralOutbox.push({ seq: 0, flags, streamID, payload });
    this.notifySessionWaiters(session);
  }
  computeClientSackBitmap(session) {
    let bitmap = 0;
    for (const seq of session.clientReorderBuffer.keys()) {
      if (seq > session.clientAckSeq && seq <= session.clientAckSeq + 32) {
        const bit = seq - session.clientAckSeq - 1;
        bitmap = (bitmap | 1 << bit) >>> 0;
      }
    }
    return bitmap >>> 0;
  }
  buildDownlinkBatch(session, nowMs = Date.now()) {
    const frames = [];
    const maxPayload = Math.min(this.config.maxChunkBytes, MAX_DOWNLINK_BATCH_BYTES);
    const cooldownMs = this.config.retransmitCooldownMs;
    let payloadBytes = 0;
    let approxBatchBytes = 20 + 2 + 256;
    for (const f of session.outbox) {
      if (frames.length >= MAX_FRAMES_PER_BATCH) break;
      if (f.lastSentAtMs > 0 && nowMs - f.lastSentAtMs < cooldownMs) {
        continue;
      }
      const pLen = f.payload ? f.payload.length : 0;
      const frameWireLen = 11 + pLen;
      if (frames.length > 0 && (payloadBytes + pLen > maxPayload || approxBatchBytes + frameWireLen > MAX_DOWNLINK_BATCH_BYTES)) {
        break;
      }
      f.lastSentAtMs = nowMs;
      frames.push(f);
      payloadBytes += pLen;
      approxBatchBytes += frameWireLen;
    }
    while (session.ephemeralOutbox.length > 0 && frames.length < MAX_FRAMES_PER_BATCH) {
      const next = session.ephemeralOutbox[0];
      const pLen = next.payload ? next.payload.length : 0;
      const frameWireLen = 11 + pLen;
      if (frames.length > 0 && (payloadBytes + pLen > maxPayload || approxBatchBytes + frameWireLen > MAX_DOWNLINK_BATCH_BYTES)) {
        break;
      }
      session.ephemeralOutbox.shift();
      frames.push(next);
      payloadBytes += pLen;
      approxBatchBytes += frameWireLen;
    }
    const sackBitmap = this.computeClientSackBitmap(session);
    return encodeBatch({
      sessionID: session.sessionID,
      ackSeq: session.clientAckSeq,
      sackBitmap,
      frames
    });
  }
  async processInboundBatch(session, batch) {
    for (const frame of batch.frames) {
      if (frame.flags === FLAG_ACK_ONLY) {
        continue;
      }
      if (frame.flags === FLAG_DATAGRAM || frame.flags === FLAG_CTRL && frame.seq === 0) {
        await this.dispatchFrame(session, frame);
        continue;
      }
      const seq = frame.seq;
      if (seq === 0) {
        await this.dispatchFrame(session, frame);
        continue;
      }
      if (seq <= session.clientAckSeq) {
        continue;
      }
      if (seq === session.clientAckSeq + 1) {
        await this.dispatchFrame(session, frame);
        session.clientAckSeq++;
        while (session.clientReorderBuffer.has(session.clientAckSeq + 1)) {
          const nextSeq = session.clientAckSeq + 1;
          const buffered = session.clientReorderBuffer.get(nextSeq);
          session.clientReorderBuffer.delete(nextSeq);
          session.reorderBytes -= buffered.payload.length;
          await this.dispatchFrame(session, buffered);
          session.clientAckSeq = nextSeq;
        }
      } else {
        if (!session.clientReorderBuffer.has(seq) && session.clientReorderBuffer.size < REORDER_MAX_FRAMES && session.reorderBytes + frame.payload.length <= REORDER_MAX_BYTES) {
          session.clientReorderBuffer.set(seq, frame);
          session.reorderBytes += frame.payload.length;
        }
      }
    }
  }
  async dispatchFrame(session, frame) {
    switch (frame.flags) {
      case FLAG_CTRL:
        await this.handleCtrlFrame(session, frame);
        break;
      case FLAG_OPEN_STREAM:
        await this.handleOpenStream(session, frame);
        break;
      case FLAG_DATA:
        await this.handleDataFrame(session, frame);
        break;
      case FLAG_CLOSE_STREAM:
        await this.handleCloseStream(session, frame);
        break;
      case FLAG_DATAGRAM:
        await this.handleDatagram(session, frame);
        break;
      default:
        break;
    }
  }
  async handleCtrlFrame(session, frame) {
    let ctrl;
    try {
      ctrl = decodeCtrlPayload(frame.payload);
    } catch {
      return;
    }
    if (ctrl.op === CTRL_PING) {
      this.enqueueEphemeral(
        session,
        FLAG_CTRL,
        0,
        encodeCtrlPayload(CTRL_PONG, ctrl.body)
      );
      return;
    }
    if (ctrl.op === CTRL_REVERSE_REGISTER) {
      try {
        const { relayID } = await decodeAndVerifyReverseCtrlBody(
          session.keys,
          session.sessionID,
          ctrl.body
        );
        if (relayID !== session.keys.relayID) {
          throw new Error("cross-tenant relayID mismatch");
        }
        session.isReverseServer = true;
        session.reverseRelayID = relayID;
        this.store.reverseRegistrations.set(relayID, {
          serverSessionHex: session.sessionHex,
          registeredAt: Date.now()
        });
        this.enqueueEphemeral(
          session,
          FLAG_CTRL,
          0,
          encodeCtrlPayload(CTRL_PONG, new TextEncoder().encode("registered"))
        );
      } catch (err) {
        this.enqueueEphemeral(
          session,
          FLAG_CTRL,
          0,
          encodeCtrlPayload(CTRL_CLOSE_ERR, new TextEncoder().encode("auth failed"))
        );
      }
      return;
    }
    if (ctrl.op === CTRL_REVERSE_DIAL) {
      try {
        const { relayID } = await decodeAndVerifyReverseCtrlBody(
          session.keys,
          session.sessionID,
          ctrl.body
        );
        if (relayID !== session.keys.relayID) {
          throw new Error("cross-tenant relayID mismatch");
        }
        const reg = this.store.reverseRegistrations.get(relayID);
        if (!reg || !this.store.sessions.has(reg.serverSessionHex)) {
          this.enqueueEphemeral(
            session,
            FLAG_CTRL,
            0,
            encodeCtrlPayload(
              CTRL_CLOSE_ERR,
              new TextEncoder().encode("no reverse server")
            )
          );
          return;
        }
        session.reverseRelayID = relayID;
        session.reverseServerSessionHex = reg.serverSessionHex;
        this.enqueueEphemeral(
          session,
          FLAG_CTRL,
          0,
          encodeCtrlPayload(CTRL_PONG, new TextEncoder().encode("dialed"))
        );
      } catch {
        this.enqueueEphemeral(
          session,
          FLAG_CTRL,
          0,
          encodeCtrlPayload(CTRL_CLOSE_ERR, new TextEncoder().encode("auth failed"))
        );
      }
    }
  }
  getPairedReverseServer(session) {
    if (session.reverseServerSessionHex) {
      const s = this.store.sessions.get(session.reverseServerSessionHex);
      if (s) return s;
    }
    if (session.reverseRelayID) {
      const reg = this.store.reverseRegistrations.get(session.reverseRelayID);
      if (reg) {
        const s = this.store.sessions.get(reg.serverSessionHex);
        if (s) {
          session.reverseServerSessionHex = reg.serverSessionHex;
          return s;
        }
      }
    }
    return null;
  }
  async handleOpenStream(session, frame) {
    if (!session.isReverseServer && session.reverseRelayID) {
      const serverSess = this.getPairedReverseServer(session);
      if (!serverSess) {
        this.enqueueReliable(
          session,
          FLAG_CLOSE_STREAM,
          frame.streamID,
          encodeCloseStreamPayload(CLOSE_CONNECT_FAIL, "reverse server offline")
        );
        return;
      }
      const key = `${session.sessionHex}:${frame.streamID}`;
      let serverStreamID = this.store.revClientToServer.get(key);
      if (!serverStreamID) {
        serverStreamID = this.store.nextRevStreamID++;
        this.store.revClientToServer.set(key, serverStreamID);
        this.store.revServerToClient.set(serverStreamID, {
          clientSessionHex: session.sessionHex,
          clientStreamID: frame.streamID,
          serverSessionHex: serverSess.sessionHex
        });
      }
      this.enqueueReliable(
        serverSess,
        FLAG_OPEN_STREAM,
        serverStreamID,
        frame.payload
      );
      return;
    }
    if (session.streams.size >= MAX_STREAMS_PER_SESSION) {
      this.enqueueReliable(
        session,
        FLAG_CLOSE_STREAM,
        frame.streamID,
        encodeCloseStreamPayload(CLOSE_QUOTA_EXCEEDED, "max streams exceeded")
      );
      return;
    }
    let spec;
    try {
      spec = decodeOpenStreamPayload(frame.payload);
    } catch {
      this.enqueueReliable(
        session,
        FLAG_CLOSE_STREAM,
        frame.streamID,
        encodeCloseStreamPayload(CLOSE_CONNECT_FAIL, "malformed open_stream")
      );
      return;
    }
    if (spec.netType !== NET_TCP) {
      this.enqueueReliable(
        session,
        FLAG_CLOSE_STREAM,
        frame.streamID,
        encodeCloseStreamPayload(CLOSE_CONNECT_FAIL, "unsupported netType")
      );
      return;
    }
    const ssrfCheck = await validateTargetHost(spec.host, spec.port, {
      allowPrivateForTest: this.config.allowPrivateForTest,
      resolveDns: this.resolveDns
    });
    if (!ssrfCheck.allowed) {
      this.enqueueReliable(
        session,
        FLAG_CLOSE_STREAM,
        frame.streamID,
        encodeCloseStreamPayload(CLOSE_SSRF_BLOCKED, ssrfCheck.reason)
      );
      return;
    }
    if (typeof this.dialTcp !== "function") {
      this.enqueueReliable(
        session,
        FLAG_CLOSE_STREAM,
        frame.streamID,
        encodeCloseStreamPayload(CLOSE_CONNECT_FAIL, "tcp sockets unavailable")
      );
      return;
    }
    let socket;
    try {
      socket = await this.dialTcp(ssrfCheck.dialHost, spec.port, spec.initialData);
    } catch (err) {
      this.enqueueReliable(
        session,
        FLAG_CLOSE_STREAM,
        frame.streamID,
        encodeCloseStreamPayload(
          CLOSE_CONNECT_FAIL,
          err && err.message ? err.message : "connect failed"
        )
      );
      return;
    }
    const streamState = {
      streamID: frame.streamID,
      socket,
      closed: false
    };
    session.streams.set(frame.streamID, streamState);
    this.pumpSocketReads(session, streamState);
  }
  pumpSocketReads(session, streamState) {
    const { streamID, socket } = streamState;
    const maxChunk = Math.min(this.config.maxChunkBytes, MAX_SOCKET_SLICE_BYTES);
    const emitChunk = (chunk) => {
      if (streamState.closed || !chunk || chunk.length === 0) return;
      for (let off = 0; off < chunk.length; off += maxChunk) {
        const end = Math.min(off + maxChunk, chunk.length);
        const slice = chunk.slice(off, end);
        this.enqueueReliable(session, FLAG_DATA, streamID, slice);
      }
    };
    const finishStream = (reason = 0, msg = "") => {
      if (streamState.closed) return;
      streamState.closed = true;
      session.streams.delete(streamID);
      this.enqueueReliable(
        session,
        FLAG_CLOSE_STREAM,
        streamID,
        encodeCloseStreamPayload(reason, msg)
      );
    };
    if (socket && socket.readable && typeof socket.readable.getReader === "function") {
      (async () => {
        const reader = socket.readable.getReader();
        try {
          while (!streamState.closed) {
            const { value, done } = await reader.read();
            if (done) {
              finishStream(0, "eof");
              break;
            }
            if (value && value.length > 0) {
              emitChunk(value instanceof Uint8Array ? value : new Uint8Array(value));
            }
          }
        } catch (err) {
          finishStream(
            CLOSE_CONNECT_FAIL,
            err && err.message ? err.message : "read error"
          );
        } finally {
          try {
            reader.releaseLock();
          } catch {
          }
        }
      })();
      return;
    }
    if (socket && typeof socket.onData === "function") {
      socket.onData(emitChunk);
      if (typeof socket.onClose === "function") {
        socket.onClose((err) => {
          finishStream(err ? CLOSE_CONNECT_FAIL : 0, err ? String(err) : "eof");
        });
      }
    }
  }
  async handleDataFrame(session, frame) {
    if (session.isReverseServer) {
      const mapping = this.store.revServerToClient.get(frame.streamID);
      if (mapping) {
        const clientSess = this.store.sessions.get(mapping.clientSessionHex);
        if (clientSess) {
          this.enqueueReliable(
            clientSess,
            FLAG_DATA,
            mapping.clientStreamID,
            frame.payload
          );
        }
      }
      return;
    }
    if (session.reverseRelayID) {
      const serverSess = this.getPairedReverseServer(session);
      const serverStreamID = this.store.revClientToServer.get(
        `${session.sessionHex}:${frame.streamID}`
      );
      if (serverSess && serverStreamID) {
        this.enqueueReliable(serverSess, FLAG_DATA, serverStreamID, frame.payload);
      }
      return;
    }
    const streamState = session.streams.get(frame.streamID);
    if (!streamState || streamState.closed) {
      return;
    }
    try {
      await writeSocket(streamState.socket, frame.payload);
    } catch (err) {
      streamState.closed = true;
      session.streams.delete(frame.streamID);
      tryCloseSocket(streamState.socket);
      this.enqueueReliable(
        session,
        FLAG_CLOSE_STREAM,
        frame.streamID,
        encodeCloseStreamPayload(
          CLOSE_CONNECT_FAIL,
          err && err.message ? err.message : "write failed"
        )
      );
    }
  }
  async handleCloseStream(session, frame) {
    if (session.isReverseServer) {
      const mapping = this.store.revServerToClient.get(frame.streamID);
      if (mapping) {
        const clientSess = this.store.sessions.get(mapping.clientSessionHex);
        if (clientSess) {
          this.enqueueReliable(
            clientSess,
            FLAG_CLOSE_STREAM,
            mapping.clientStreamID,
            frame.payload
          );
        }
        this.store.revServerToClient.delete(frame.streamID);
        this.store.revClientToServer.delete(
          `${mapping.clientSessionHex}:${mapping.clientStreamID}`
        );
      }
      return;
    }
    if (session.reverseRelayID) {
      const serverSess = this.getPairedReverseServer(session);
      const key = `${session.sessionHex}:${frame.streamID}`;
      const serverStreamID = this.store.revClientToServer.get(key);
      if (serverSess && serverStreamID) {
        this.enqueueReliable(
          serverSess,
          FLAG_CLOSE_STREAM,
          serverStreamID,
          frame.payload
        );
        this.store.revClientToServer.delete(key);
        this.store.revServerToClient.delete(serverStreamID);
      }
      return;
    }
    const streamState = session.streams.get(frame.streamID);
    if (!streamState) return;
    streamState.closed = true;
    session.streams.delete(frame.streamID);
    tryCloseSocket(streamState.socket);
  }
  async handleDatagram(session, frame) {
    let dg;
    try {
      dg = decodeDatagramPayload(frame.payload);
    } catch {
      return;
    }
    if (dg.netType !== NET_UDP) {
      return;
    }
    const ssrfCheck = await validateTargetHost(dg.host, dg.port, {
      allowPrivateForTest: this.config.allowPrivateForTest,
      resolveDns: this.resolveDns
    });
    if (!ssrfCheck.allowed) return;
    if (typeof this.sendDatagram === "function") {
      try {
        const resp = await this.sendDatagram(ssrfCheck.dialHost, dg.port, dg.data);
        if (resp && resp.length > 0) {
          const wrapped = encodeDatagramPayload({
            netType: NET_UDP,
            host: dg.host,
            port: dg.port,
            data: resp instanceof Uint8Array ? resp : new Uint8Array(resp)
          });
          this.enqueueEphemeral(session, FLAG_DATAGRAM, frame.streamID, wrapped);
        }
      } catch {
      }
    }
  }
  pruneIdleSessions(nowMs) {
    for (const [key, sess] of this.store.sessions) {
      if (nowMs - sess.lastActiveMs > SESSION_IDLE_MS) {
        for (const st of sess.streams.values()) {
          st.closed = true;
          tryCloseSocket(st.socket);
        }
        sess.streams.clear();
        sess.outbox = [];
        sess.outboxBytes = 0;
        sess.ephemeralOutbox = [];
        sess.clientReorderBuffer.clear();
        this.notifySessionWaiters(sess);
        this.store.sessions.delete(key);
        if (sess.isReverseServer && sess.reverseRelayID) {
          const reg = this.store.reverseRegistrations.get(sess.reverseRelayID);
          if (reg && reg.serverSessionHex === key) {
            this.store.reverseRegistrations.delete(sess.reverseRelayID);
          }
        }
        for (const [srvStreamID, mapping] of this.store.revServerToClient) {
          if (mapping.clientSessionHex === key || mapping.serverSessionHex === key) {
            this.store.revServerToClient.delete(srvStreamID);
            this.store.revClientToServer.delete(
              `${mapping.clientSessionHex}:${mapping.clientStreamID}`
            );
          }
        }
      }
    }
  }
  closeAll() {
    for (const sess of this.store.sessions.values()) {
      for (const st of sess.streams.values()) {
        st.closed = true;
        tryCloseSocket(st.socket);
      }
      sess.streams.clear();
      sess.outbox = [];
      sess.outboxBytes = 0;
      sess.ephemeralOutbox = [];
      sess.clientReorderBuffer.clear();
      this.notifySessionWaiters(sess);
    }
    this.store.sessions.clear();
    this.store.reverseRegistrations.clear();
    this.store.revClientToServer.clear();
    this.store.revServerToClient.clear();
  }
};
function clampChunkBytes(v) {
  if (!Number.isFinite(v) || v <= 0) return DEFAULT_MAX_CHUNK_BYTES;
  return Math.min(Math.floor(v), HARD_MAX_CHUNK_BYTES);
}
async function writeSocket(socket, bytes) {
  if (!bytes || bytes.length === 0) return;
  if (socket && socket.writable && typeof socket.writable.getWriter === "function") {
    const writer = socket.writable.getWriter();
    try {
      await writer.write(bytes);
    } finally {
      writer.releaseLock();
    }
    return;
  }
  if (socket && typeof socket.write === "function") {
    await socket.write(bytes);
    return;
  }
  throw new Error("socket has no writable interface");
}
function tryCloseSocket(socket) {
  if (!socket) return;
  try {
    if (typeof socket.close === "function") {
      const p = socket.close();
      if (p && typeof p.catch === "function") p.catch(() => {
      });
    }
  } catch {
  }
}
function waitForSessionDownlink(session, ms) {
  if (session.outbox.length > 0 || session.ephemeralOutbox.length > 0) {
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    let timer = null;
    const onWake = () => {
      if (timer) clearTimeout(timer);
      session.waiters.delete(onWake);
      resolve();
    };
    session.waiters.add(onWake);
    timer = setTimeout(onWake, ms);
  });
}

// src/cloudflare-worker.js
var cachedCloudflareConnect = null;
async function getCloudflareSocketConnect(env, adapters) {
  if (adapters && typeof adapters.dialTcp === "function") {
    return adapters.dialTcp;
  }
  if (env && typeof env.__TEST_CONNECT === "function") {
    return env.__TEST_CONNECT;
  }
  if (!cachedCloudflareConnect) {
    try {
      const mod = await import("cloudflare:sockets");
      cachedCloudflareConnect = mod.connect;
    } catch {
      return null;
    }
  }
  const cfConnect = cachedCloudflareConnect;
  return async (host, port, initialData) => {
    const socket = cfConnect({ hostname: host, port });
    if (initialData && initialData.length > 0) {
      const writer = socket.writable.getWriter();
      try {
        await writer.write(initialData);
      } finally {
        writer.releaseLock();
      }
    }
    return socket;
  };
}
function parseRelayConfigFromEnv(env = {}) {
  let relayKeys = [];
  if (typeof env.RELAY_KEYS === "string" && env.RELAY_KEYS.trim()) {
    try {
      const parsed = JSON.parse(env.RELAY_KEYS);
      if (Array.isArray(parsed)) relayKeys = parsed;
    } catch {
    }
  }
  return {
    relaySecret: env.RELAY_SECRET || WORKER_CONFIG.SECRET || "",
    relayID: env.RELAY_ID || WORKER_CONFIG.RELAY_ID || "default",
    relayKeys,
    maxChunkBytes: env.MAX_CHUNK_BYTES ? Number(env.MAX_CHUNK_BYTES) : void 0,
    upstreamUrl: env.UPSTREAM_URL || WORKER_CONFIG.UPSTREAM_URL || "",
    upstreamSecret: env.UPSTREAM_SECRET || WORKER_CONFIG.UPSTREAM_SECRET || "",
    upstreamRelayID: env.UPSTREAM_RELAY_ID || "",
    downlinkWaitMs: env.DOWNLINK_WAIT_MS !== void 0 ? Number(env.DOWNLINK_WAIT_MS) : 25,
    allowPrivateForTest: env.__ALLOW_PRIVATE_FOR_TEST === true,
    decoyOrigin: env.DECOY_ORIGIN || "https://example.com",
    siteName: env.SITE_NAME || WORKER_CONFIG.SITE_NAME || "Editorial Journal & Studio Archive"
  };
}
async function buildEdgeKeyRings(config) {
  const specs = [];
  if (config.relaySecret && config.relaySecret.length >= 16) {
    specs.push({ secret: config.relaySecret, relayID: config.relayID || "default" });
  }
  for (const k of config.relayKeys || []) {
    if (k && k.secret && k.secret.length >= 16) {
      specs.push({ secret: k.secret, relayID: k.relayID || config.relayID || "default" });
    }
  }
  return Promise.all(specs.map((s) => deriveKeys(s.secret, s.relayID)));
}
var PHPBridgeSessionDO = class {
  constructor(state, env, adapters = {}) {
    this.state = state;
    this.env = env || {};
    this.adapters = adapters;
    this.store = adapters.store || new InMemoryRelayStore();
    this.engine = null;
  }
  async ensureEngine() {
    if (this.engine) return this.engine;
    const cfg = parseRelayConfigFromEnv(this.env);
    const dialTcp = await getCloudflareSocketConnect(this.env, this.adapters);
    const upstreamFetch = this.adapters.upstreamFetch || this.env.__TEST_FETCH || (typeof globalThis.fetch === "function" ? globalThis.fetch.bind(globalThis) : null);
    this.engine = new RelayEngine(cfg, {
      store: this.store,
      dialTcp,
      sendDatagram: this.adapters.sendDatagram || null,
      upstreamFetch,
      resolveDns: this.adapters.resolveDns || this.env.__TEST_RESOLVE_DNS || (upstreamFetch ? createDoHResolver(upstreamFetch) : null)
    });
    return this.engine;
  }
  async fetch(request) {
    const engine = await this.ensureEngine();
    return engine.handleRequest(request);
  }
};
function createCloudflareHandler(adapters = {}) {
  let cachedRings = null;
  let cachedConfigSig = "";
  return {
    async fetch(request, env = {}, ctx) {
      const cfg = parseRelayConfigFromEnv(env);
      if (request.method !== "POST") {
        return buildDecoyResponse(request, { siteName: cfg.siteName });
      }
      let bodyText = "";
      try {
        bodyText = await request.text();
      } catch {
        return buildDecoyResponse(request, { siteName: cfg.siteName });
      }
      const extracted = extractCarrierPayload(
        request.url,
        request.headers.get("content-type") || "",
        bodyText
      );
      if (!extracted) {
        return buildDecoyResponse(request, { siteName: cfg.siteName });
      }
      const sig = JSON.stringify([cfg.relaySecret, cfg.relayID, cfg.relayKeys]);
      if (!cachedRings || cachedConfigSig !== sig) {
        cachedRings = await buildEdgeKeyRings(cfg);
        cachedConfigSig = sig;
      }
      let matchedRelayID = null;
      try {
        const opened = await openEnvelope(
          cachedRings,
          DIR_C2S,
          extracted.envelopeBytes,
          Math.floor(Date.now() / 1e3)
        );
        matchedRelayID = opened.keys.relayID;
      } catch {
        return buildDecoyResponse(request, { siteName: cfg.siteName });
      }
      const forwardReq = new Request(request.url, {
        method: "POST",
        headers: request.headers,
        body: bodyText
      });
      if (env && env.PHPBRIDGE_DO && typeof env.PHPBRIDGE_DO.idFromName === "function") {
        const doId = env.PHPBRIDGE_DO.idFromName(`relay:${matchedRelayID}`);
        const stub = env.PHPBRIDGE_DO.get(doId);
        return stub.fetch(forwardReq);
      }
      if (adapters && adapters.store) {
        if (!adapters._fallbackDO) {
          adapters._fallbackDO = new PHPBridgeSessionDO(null, env, adapters);
        }
        return adapters._fallbackDO.fetch(forwardReq);
      }
      throw new Error(
        "PHPBRIDGE_DO Durable Object binding is mandatory in Cloudflare Workers production"
      );
    }
  };
}
var defaultHandler = createCloudflareHandler();
var cloudflare_worker_default = {
  fetch(request, env, ctx) {
    return defaultHandler.fetch(request, env, ctx);
  }
};
export {
  PHPBridgeSessionDO,
  createCloudflareHandler,
  cloudflare_worker_default as default
};
