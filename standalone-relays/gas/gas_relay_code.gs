// NexusLink Serverless GAS Relay v122 (Code.gs)
// Deploy as Web App -> Execute as: "Me" -> Who has access: "Anyone"
const AUTH_KEY = "CHANGE_ME_WITH_STRONG_256BIT_KEY";

function _isUnconfiguredAuthKey(k) {
  var s = String(k || "").trim();
  return !s || s === "CHANGE_ME_WITH_STRONG_256BIT_KEY" || s === "nexuslink-secret";
}

function _isHttpUrl(s) { var l = String(s || "").toLowerCase(); return l.indexOf("http://") === 0 || l.indexOf("https://") === 0; }
function _isGasLoop(s) { var l = String(s || "").toLowerCase(); return l.indexOf("http://script.google.com/macros/") === 0 || l.indexOf("https://script.google.com/macros/") === 0; }

function _isBlockedSSRFUrl(u) {
  var s = String(u || "").trim();
  if (!_isHttpUrl(s)) return true;
  if (_isGasLoop(s)) return true;
  var m = s.match(/^https?:\/\/([^\/:?#]+)/i);
  if (!m) return true;
  var host = m[1].toLowerCase().replace(/^\[|\]$/g, "").replace(/\.+$/, "");
  if (!host) return true;
  if (host === "localhost" || host === "localhost.localdomain" || host === "ip6-localhost" || host === "ip6-loopback" ||
      host === "metadata" || host === "metadata.google.internal" || host === "metadata.goog" ||
      host.endsWith(".local") || host.endsWith(".internal") || host.endsWith(".localhost")) {
    return true;
  }
  // IPv6 literals
  if (host.indexOf(":") !== -1) {
    if (host === "::" || host === "::1" || host.indexOf("fe80:") === 0 || host.indexOf("fc") === 0 || host.indexOf("fd") === 0 || host.indexOf("ff") === 0 || host.indexOf("2001:db8:") === 0 || host.indexOf("2001:0db8:") === 0 || host.indexOf("::ffff:") === 0 || host.indexOf("100::") === 0 || host.indexOf("2002:") === 0 || host.indexOf("64:ff9b:") === 0) {
      return true;
    }
    return false;
  }
  // Reject non-canonical numeric IPv4 (octal/hex/integer/short dotted)
  if (/^(?:0x[0-9a-f]+|\d+)(?:\.(?:0x[0-9a-f]+|\d+)){0,3}$/i.test(host)) {
    var parts = host.split(".");
    if (parts.length !== 4) return true;
    var nums = [];
    for (var i = 0; i < 4; i++) {
      if (!/^\d+$/.test(parts[i]) || (parts[i].length > 1 && parts[i].charAt(0) === "0")) return true;
      var n = parseInt(parts[i], 10);
      if (n < 0 || n > 255) return true;
      nums.push(n);
    }
    var a = nums[0], b = nums[1];
    if (a === 0 || a === 10 || a === 127 || a >= 224) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 198 && (b === 18 || b === 19)) return true;
  }
  return false;
}

function _checkReplay(req) {
  if (!req || req.ts === undefined || !req.nonce) return false;
  var now = Math.floor(Date.now() / 1000);
  var ts = parseInt(String(req.ts), 10);
  if (isNaN(ts) || Math.abs(now - ts) > 120) return false;
  try {
    var cache = CacheService.getScriptCache();
    var key = "nl_nonce_" + String(req.nonce).slice(0, 64);
    if (cache.get(key)) return false;
    cache.put(key, "1", 150);
  } catch (e) {}
  return true;
}
var _FORBIDDEN_HDRS = {
  "host": 1, "content-length": 1, "connection": 1, "proxy-connection": 1,
  "keep-alive": 1, "transfer-encoding": 1, "upgrade": 1, "te": 1, "trailer": 1,
  "expect": 1, "proxy-authenticate": 1,
  "accept-encoding": 1, "priority": 1, "proxy-authorization": 1,
  "x-forwarded-for": 1, "x-forwarded-host": 1, "x-forwarded-proto": 1,
  "x-forwarded-port": 1, "x-real-ip": 1, "forwarded": 1, "via": 1, "x-nx-hop": 1
};
var _SAFE_REPLAY = {"GET": 1, "HEAD": 1, "OPTIONS": 1};

function _buildFetchOpts(req) {
  var rawHeaders = req.headers || req.h || {};
  var cleanHeaders = {"x-nx-hop": "1"};
  var contentType = "";
  for (var k in rawHeaders) {
    if (!Object.prototype.hasOwnProperty.call(rawHeaders, k)) continue;
    var lk = String(k).toLowerCase();
    if (lk === "content-type") contentType = String(rawHeaders[k]);
    if (!_FORBIDDEN_HDRS[lk]) cleanHeaders[k] = String(rawHeaders[k]);
  }
  var method = String(req.method || req.m || "GET").toLowerCase();
  var opts = {
    method: method,
    headers: cleanHeaders,
    muteHttpExceptions: true,
    followRedirects: false,
    validateHttpsCertificates: true,
    escaping: false
  };
  var bodyB64 = req.body_b64 || req.b || "";
  var effectiveCT = req.ct || contentType || "application/octet-stream";
  if (bodyB64 && bodyB64.length > 0 && method !== "get" && method !== "head") {
    var decodedBytes = Utilities.base64Decode(bodyB64);
    opts.payload = Utilities.newBlob(decodedBytes, effectiveCT);
    opts.contentType = effectiveCT;
    if (opts.headers) {
      for (var hk in opts.headers) {
        if (Object.prototype.hasOwnProperty.call(opts.headers, hk) && String(hk).toLowerCase() === "content-type") {
          delete opts.headers[hk];
        }
      }
    }
  }
  return opts;
}

function _maybeGzipBytes(rawBytes) {
  var isGz = 0;
  if (rawBytes && rawBytes.length > 512) {
    try {
      var gzBytes = Utilities.gzip(Utilities.newBlob(rawBytes)).getBytes();
      if (gzBytes && gzBytes.length < rawBytes.length) {
        return {bytes: gzBytes, gz: 1};
      }
    } catch (gzErr) {}
  }
  return {bytes: rawBytes, gz: isGz};
}

function _bumpQuota(delta) {
  var qc = 0;
  var lock = null;
  var locked = false;
  try {
    lock = LockService.getScriptLock();
    locked = lock.tryLock(2000);
    var props = PropertiesService.getScriptProperties();
    var today = Utilities.formatDate(new Date(), "UTC", "yyyyMMdd");
    var storedDay = props.getProperty("nx_q_day");
    var inc = (typeof delta === "number") ? delta : 1;
    qc = (storedDay === today ? (parseInt(props.getProperty("nx_q_cnt") || "0", 10) || 0) : 0) + inc;
    props.setProperties({"nx_q_day": today, "nx_q_cnt": String(qc)}, false);
  } catch (qErr) {} finally {
    if (lock && locked) {
      try { lock.releaseLock(); } catch (e) {}
    }
  }
  return qc;
}

function _packResp(resp, compact, qc) {
  var code = resp.getResponseCode();
  var hdrs = (typeof resp.getAllHeaders === "function") ? resp.getAllHeaders() : resp.getHeaders();
  var gz = _maybeGzipBytes(resp.getContent());
  var b64 = Utilities.base64Encode(gz.bytes);
  if (compact) {
    return {ok: true, s: code, h: hdrs, b: b64, gz: gz.gz, qc: qc};
  }
  return {ok: true, s: code, status: code, h: hdrs, headers: hdrs, b: b64, body_b64: b64, gz: gz.gz, qc: qc};
}

function _handleBatch(items, compact) {
  var fetchArgs = [];
  var fetchIdx = [];
  var fetchMethods = [];
  var errMap = {};
  for (var i = 0; i < items.length; i++) {
    var item = items[i];
    if (!item || typeof item !== "object") { errMap[i] = "bad_item"; continue; }
    var u = item.url || item.u || "";
    if (!u || typeof u !== "string" || _isBlockedSSRFUrl(u)) { errMap[i] = "blocked_url"; continue; }
    try {
      var opts = _buildFetchOpts(item);
      opts.url = u;
      fetchArgs.push(opts);
      fetchIdx.push(i);
      fetchMethods.push(String(item.method || item.m || "GET").toUpperCase());
    } catch (e) {
      errMap[i] = "bad_request";
    }
  }
  var responses = [];
  if (fetchArgs.length > 0) {
    try {
      responses = UrlFetchApp.fetchAll(fetchArgs);
    } catch (batchErr) {
      responses = [];
      for (var j = 0; j < fetchArgs.length; j++) {
        try {
          if (!_SAFE_REPLAY[fetchMethods[j]]) {
            errMap[fetchIdx[j]] = "batch_fetchAll_failed";
            responses[j] = null;
            continue;
          }
          var fReq = fetchArgs[j];
          var fUrl = fReq.url;
          var fOpts = {};
          for (var fk in fReq) {
            if (Object.prototype.hasOwnProperty.call(fReq, fk) && fk !== "url") fOpts[fk] = fReq[fk];
          }
          responses[j] = UrlFetchApp.fetch(fUrl, fOpts);
        } catch (sErr) {
          errMap[fetchIdx[j]] = "fetch_failed";
          responses[j] = null;
        }
      }
    }
  }
  var qc = _bumpQuota(fetchArgs.length);
  var results = [];
  var rIdx = 0;
  for (var k = 0; k < items.length; k++) {
    if (Object.prototype.hasOwnProperty.call(errMap, k)) {
      results.push({ok: false, s: 502, e: errMap[k], error: errMap[k]});
    } else {
      var resp = responses[rIdx++];
      if (!resp) {
        results.push({ok: false, s: 502, e: "fetch_failed", error: "fetch_failed"});
      } else {
        try {
          results.push(_packResp(resp, compact, qc));
        } catch (pErr) {
          results.push({ok: false, s: 502, e: "pack_failed", error: "pack_failed"});
        }
      }
    }
  }
  return ContentService.createTextOutput(JSON.stringify({ok: true, q: results, qc: qc})).setMimeType(ContentService.MimeType.JSON);
}

function _constantTimeEqualSHA256(a, b) {
  if (!a || !b) return false;
  var da = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(a), Utilities.Charset.UTF_8);
  var db = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(b), Utilities.Charset.UTF_8);
  if (da.length !== db.length) return false;
  var diff = 0;
  for (var i = 0; i < da.length; i++) {
    diff |= (da[i] & 0xff) ^ (db[i] & 0xff);
  }
  return diff === 0;
}

function handleRelay(req) {
  if (_isUnconfiguredAuthKey(AUTH_KEY)) {
    return ContentService.createTextOutput(JSON.stringify({ok: false, s: 500, e: "auth_key_not_configured", error: "AUTH_KEY is empty or default placeholder; fail-closed refusal"})).setMimeType(ContentService.MimeType.JSON);
  }
  var clientKey = String((req && (req.auth_key || req.k)) || "");
  if (!clientKey || !_constantTimeEqualSHA256(clientKey, AUTH_KEY)) {
    return ContentService.createTextOutput(JSON.stringify({ok: false, s: 403, e: "unauthorized", error: "unauthorized"})).setMimeType(ContentService.MimeType.JSON);
  }
  if (!_checkReplay(req)) {
    return ContentService.createTextOutput(JSON.stringify({ok: false, s: 403, e: "replay_detected", error: "replay_detected"})).setMimeType(ContentService.MimeType.JSON);
  }
  if (req.ping) {
    return ContentService.createTextOutput(JSON.stringify({ok: true, s: 200, status: 200, b: "", body_b64: ""})).setMimeType(ContentService.MimeType.JSON);
  }
  if (Array.isArray(req.q)) {
    return _handleBatch(req.q, req.c === 1);
  }
  var targetUrl = req.url || req.u || "https://www.google.com/generate_204";
  if (_isBlockedSSRFUrl(targetUrl)) {
    return ContentService.createTextOutput(JSON.stringify({ok: false, s: 400, e: "blocked_url", error: "blocked_url"})).setMimeType(ContentService.MimeType.JSON);
  }
  var params = _buildFetchOpts(req);
  var resp = UrlFetchApp.fetch(targetUrl, params);
  var qc = _bumpQuota(1);
  var out = _packResp(resp, req.c === 1, qc);
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  if (_isUnconfiguredAuthKey(AUTH_KEY)) {
    return ContentService.createTextOutput(JSON.stringify({ok: false, s: 500, e: "auth_key_not_configured", error: "AUTH_KEY is empty or default placeholder; fail-closed refusal"})).setMimeType(ContentService.MimeType.JSON);
  }
  try {
    var req = JSON.parse(e.postData.contents);
    return handleRelay(req);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ok: false, s: 502, e: "internal_error", error: "internal_error"})).setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet(e) {
  return HtmlService.createHtmlOutput('<!doctype html><html><head><title>Status</title></head><body><h1>200 OK</h1><p>Service operational.</p></body></html>');
}

function authorizeUrlFetch() {
  var resp = UrlFetchApp.fetch("https://www.google.com/generate_204", {muteHttpExceptions: true});
  var props = PropertiesService.getScriptProperties();
  props.setProperty("nx_authorized_at", String(new Date().toISOString()));
  return {ok: true, status: resp.getResponseCode()};
}

function authorizeGAS() {
  return authorizeUrlFetch();
}
