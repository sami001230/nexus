// NexusLink Serverless GAS Relay v122 (Code.gs)
// Deploy as Web App -> Execute as: "Me" -> Who has access: "Anyone"
const AUTH_KEY = "CHANGE_ME_WITH_STRONG_256BIT_KEY";

function _isUnconfiguredAuthKey(k) {
  var s = String(k || "").trim();
  return !s || s === "CHANGE_ME_WITH_STRONG_256BIT_KEY" || s === "nexuslink-secret";
}

function _isHttpUrl(s) { var l = String(s || "").toLowerCase(); return l.indexOf("http://") === 0 || l.indexOf("https://") === 0; }
function _isGasLoop(s) { var l = String(s || "").toLowerCase(); return l.indexOf("http://script.google.com/macros/") === 0 || l.indexOf("https://script.google.com/macros/") === 0; }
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
    followRedirects: req.r !== false,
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
  try {
    var props = PropertiesService.getScriptProperties();
    var today = Utilities.formatDate(new Date(), "UTC", "yyyyMMdd");
    var storedDay = props.getProperty("nx_q_day");
    var inc = (typeof delta === "number") ? delta : 1;
    qc = (storedDay === today ? (parseInt(props.getProperty("nx_q_cnt") || "0", 10) || 0) : 0) + inc;
    props.setProperties({"nx_q_day": today, "nx_q_cnt": String(qc)}, false);
  } catch (qErr) {}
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
    if (!u || typeof u !== "string" || !_isHttpUrl(u)) { errMap[i] = "invalid_url"; continue; }
    if (_isGasLoop(u)) { errMap[i] = "loop_detected"; continue; }
    try {
      var opts = _buildFetchOpts(item);
      opts.url = u;
      fetchArgs.push(opts);
      fetchIdx.push(i);
      fetchMethods.push(String(item.method || item.m || "GET").toUpperCase());
    } catch (e) {
      errMap[i] = String(e);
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
          errMap[fetchIdx[j]] = String(sErr);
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
          results.push({ok: false, s: 502, e: String(pErr), error: String(pErr)});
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
  if (req.ping) {
    return ContentService.createTextOutput(JSON.stringify({ok: true, s: 200, status: 200, b: "", body_b64: ""})).setMimeType(ContentService.MimeType.JSON);
  }
  if (Array.isArray(req.q)) {
    return _handleBatch(req.q, req.c === 1);
  }
  var targetUrl = req.url || req.u || "https://www.google.com/generate_204";
  if (!_isHttpUrl(targetUrl)) {
    return ContentService.createTextOutput(JSON.stringify({ok: false, s: 400, e: "invalid_url", error: "invalid_url"})).setMimeType(ContentService.MimeType.JSON);
  }
  if (_isGasLoop(targetUrl)) {
    return ContentService.createTextOutput(JSON.stringify({ok: false, s: 400, e: "loop_detected", error: "loop_detected"})).setMimeType(ContentService.MimeType.JSON);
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
    return ContentService.createTextOutput(JSON.stringify({ok: false, s: 502, e: String(err), error: String(err)})).setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet(e) {
  if (_isUnconfiguredAuthKey(AUTH_KEY)) {
    return ContentService.createTextOutput(JSON.stringify({ok: false, s: 500, e: "auth_key_not_configured", error: "AUTH_KEY is empty or default placeholder; fail-closed refusal"})).setMimeType(ContentService.MimeType.JSON);
  }
  try {
    if (e && e.parameter && e.parameter.p) {
      var raw = Utilities.newBlob(Utilities.base64DecodeWebSafe(e.parameter.p)).getDataAsString();
      var req = JSON.parse(raw);
      return handleRelay(req);
    }
    return ContentService.createTextOutput(JSON.stringify({ok: false, s: 403, e: "unauthorized", error: "unauthorized"})).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ok: false, s: 502, e: String(err), error: String(err)})).setMimeType(ContentService.MimeType.JSON);
  }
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
