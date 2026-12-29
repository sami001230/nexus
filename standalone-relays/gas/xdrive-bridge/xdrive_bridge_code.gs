// NexusLink XDrive Zero-OAuth Bridge (Google Apps Script DriveApp) v44.2.0
// Deploy as Web App -> Execute as: "Me" -> Who has access: "Anyone"
//
// Set AUTH_KEY below (or run setupAuthKey("...") / set Script Property "XDRIVE_AUTH_KEY")
// to match your NexusLink XDrive PSK / AuthKey, then select authorizeDrive and click Run
// once in the Apps Script Editor before deploying as a Web App.
const AUTH_KEY = "CHANGE_ME_WITH_STRONG_256BIT_KEY";
const ALLOWED_FOLDER_ID = "";
const DEFAULT_PAGE_SIZE = 50;
const MAX_PAGE_SIZE = 200;
const STALE_CHUNK_TTL_MS = 15 * 60 * 1000;
const MAX_OPPORTUNISTIC_CLEANUP = 10;
const DEFAULT_CLEANUP_LIMIT = 200;
const MAX_CHUNK_BYTES = 2 * 1024 * 1024;

function _jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function _expectedAuthKey() {
  try {
    var prop = PropertiesService.getScriptProperties().getProperty("XDRIVE_AUTH_KEY");
    if (prop && String(prop).trim() !== "") {
      return String(prop).trim();
    }
  } catch (e) {}
  return String(AUTH_KEY || "").trim();
}

function _expectedFolderId() {
  try {
    var prop = PropertiesService.getScriptProperties().getProperty("XDRIVE_FOLDER_ID");
    if (prop && String(prop).trim() !== "") {
      return String(prop).trim();
    }
  } catch (e) {}
  return String(ALLOWED_FOLDER_ID || "").trim();
}

function _checkReplay(req) {
  if (!req || req.ts === undefined || !req.nonce) return false;
  var now = Math.floor(Date.now() / 1000);
  var ts = parseInt(String(req.ts), 10);
  if (isNaN(ts) || Math.abs(now - ts) > 120) return false;
  try {
    var cache = CacheService.getScriptCache();
    var key = "xd_nonce_" + String(req.nonce).slice(0, 64);
    if (cache.get(key)) return false;
    cache.put(key, "1", 150);
  } catch (e) {}
  return true;
}

function _isUnconfiguredAuthKey(k) {
  var s = String(k || "").trim();
  return !s || s === "CHANGE_ME_WITH_STRONG_256BIT_KEY" || s === "nexuslink-secret";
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

function _fileInFolder(file, folderId) {
  if (!file || !folderId) return false;
  var parents = file.getParents();
  while (parents.hasNext()) {
    if (parents.next().getId() === folderId) {
      return true;
    }
  }
  return false;
}

function _isXDriveChunkFile(name) {
  var s = String(name || "");
  if (s.indexOf("xdrive_") !== 0) return false;
  return s.indexOf("_c2s_") !== -1 || s.indexOf("_s2c_") !== -1;
}

function authorizeDrive() {
  var root = DriveApp.getRootFolder();
  var rootName = root.getName();
  var props = PropertiesService.getScriptProperties();
  var storedProp = props.getProperty("XDRIVE_AUTH_KEY");
  var digest = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, "probe", Utilities.Charset.UTF_8);

  var lock = LockService.getScriptLock();
  var locked = lock.tryLock(5000);
  var probe = null;
  try {
    probe = root.createFile("__xdrive_auth_probe.txt", "xdrive-auth-probe");
    probe.setTrashed(true);
  } finally {
    if (probe) {
      try {
        if (!probe.isTrashed()) probe.setTrashed(true);
      } catch (e) {}
    }
    if (locked) {
      lock.releaseLock();
    }
  }

  var expectedKey = _expectedAuthKey();
  var authUnconfigured = _isUnconfiguredAuthKey(expectedKey);
  var authStatus = authUnconfigured
    ? "UNCONFIGURED (set AUTH_KEY or run setupAuthKey(key) before deploying)"
    : "CONFIGURED (source=" + (storedProp && String(storedProp).trim() !== "" ? "ScriptProperty" : "AUTH_KEY") + ")";

  Logger.log("XDrive authorizeDrive READY: Drive read/write scope verified on root='" + rootName + "', digestBytes=" + digest.length + ", lockAcquired=" + locked);
  Logger.log("XDrive AUTH_KEY status: " + authStatus);

  return {
    ok: true,
    root_folder: rootName,
    digest_bytes: digest.length,
    lock_acquired: locked,
    auth_key_configured: !authUnconfigured
  };
}

function setupAuthKey(key) {
  var k = String(key || "").trim();
  if (_isUnconfiguredAuthKey(k)) {
    var msg = "setupAuthKey: provide a strong non-placeholder auth key";
    Logger.log("FAIL: " + msg);
    return {ok: false, error: msg};
  }
  PropertiesService.getScriptProperties().setProperty("XDRIVE_AUTH_KEY", k);
  Logger.log("PASS: XDRIVE_AUTH_KEY stored in Script Properties (length=" + k.length + ").");
  return {ok: true, configured: true, length: k.length};
}

function testBridgeSelfCheck(folderId) {
  var fid = String(folderId || "").trim();
  if (!fid) {
    Logger.log("FAIL: testBridgeSelfCheck requires a folderId");
    return {ok: false, error: "missing folderId"};
  }
  var uploadedId = "";
  var testName = "__xdrive_selfcheck_" + new Date().getTime() + ".bin";
  var sampleText = "xdrive-selfcheck-payload";
  var sampleB64 = Utilities.base64Encode(Utilities.newBlob(sampleText).getBytes());

  try {
    var pingRes = JSON.parse(_handlePing(fid).getContent());
    if (!pingRes.ok) {
      Logger.log("FAIL [ping]: " + JSON.stringify(pingRes));
      return {ok: false, step: "ping", error: pingRes.error || "ping failed"};
    }
    Logger.log("PASS [ping]: folder=" + pingRes.folder_name + " (" + pingRes.folder_id + ")");

    var upRes = JSON.parse(_handleUpload(fid, {name: testName, data: sampleB64, mimeType: "application/octet-stream"}).getContent());
    if (!upRes.ok || !upRes.id) {
      Logger.log("FAIL [upload]: " + JSON.stringify(upRes));
      return {ok: false, step: "upload", error: upRes.error || "upload failed"};
    }
    uploadedId = upRes.id;
    Logger.log("PASS [upload]: id=" + uploadedId + ", size=" + upRes.size);

    var listRes = JSON.parse(_handleList(fid, {prefix: testName, page_size: 10}).getContent());
    var found = false;
    if (listRes.ok && Array.isArray(listRes.files)) {
      for (var i = 0; i < listRes.files.length; i++) {
        if (listRes.files[i].id === uploadedId) {
          found = true;
          break;
        }
      }
    }
    if (!found) {
      Logger.log("FAIL [list]: uploaded file not found in list response: " + JSON.stringify(listRes));
      return {ok: false, step: "list", error: "uploaded file not listed"};
    }
    Logger.log("PASS [list]: found " + testName);

    var dlRes = JSON.parse(_handleDownload(fid, {file_id: uploadedId}).getContent());
    if (!dlRes.ok || dlRes.data !== sampleB64) {
      Logger.log("FAIL [download]: payload mismatch or error: " + JSON.stringify(dlRes));
      return {ok: false, step: "download", error: dlRes.error || "payload mismatch"};
    }
    Logger.log("PASS [download]: verified " + dlRes.size + " bytes");

    var delRes = JSON.parse(_handleDelete(fid, {file_id: uploadedId}).getContent());
    if (!delRes.ok || !delRes.deleted) {
      Logger.log("FAIL [delete]: " + JSON.stringify(delRes));
      return {ok: false, step: "delete", error: delRes.error || "delete failed"};
    }
    uploadedId = "";
    Logger.log("PASS [delete]: self-check completed successfully.");
    return {ok: true, folder_id: fid};
  } catch (err) {
    Logger.log("FAIL [exception]: " + err);
    return {ok: false, error: String(err)};
  } finally {
    if (uploadedId) {
      try {
        DriveApp.getFileById(uploadedId).setTrashed(true);
      } catch (e) {}
    }
  }
}

function _handlePing(folderId) {
  var folder = DriveApp.getFolderById(folderId);
  return _jsonResponse({
    ok: true,
    folder_id: folder.getId(),
    folder_name: folder.getName()
  });
}

function _handleUpload(folderId, req) {
  var name = String(req.name || "").trim();
  if (!name) {
    return _jsonResponse({ok: false, error: "missing file name"});
  }
  var b64 = String(req.data || "");
  if (!b64) {
    return _jsonResponse({ok: false, error: "missing base64 data"});
  }
  if (b64.length > Math.ceil(MAX_CHUNK_BYTES * 4 / 3) + 16) {
    return _jsonResponse({ok: false, error: "chunk_too_large"});
  }
  var mimeType = String(req.mimeType || req.mime_type || "application/octet-stream");
  var bytes = Utilities.base64Decode(b64);
  if (bytes.length > MAX_CHUNK_BYTES) {
    return _jsonResponse({ok: false, error: "chunk_too_large"});
  }
  var blob = Utilities.newBlob(bytes, mimeType, name);

  var lock = LockService.getScriptLock();
  var locked = lock.tryLock(5000);
  try {
    var folder = DriveApp.getFolderById(folderId);
    var file = folder.createFile(blob);
    return _jsonResponse({
      ok: true,
      id: file.getId(),
      name: file.getName(),
      size: file.getSize(),
      createdTime: file.getDateCreated().toISOString()
    });
  } finally {
    if (locked) {
      lock.releaseLock();
    }
  }
}

function _handleList(folderId, req) {
  var prefix = String(req.prefix || "");
  var pageSize = parseInt(req.page_size || req.pageSize || DEFAULT_PAGE_SIZE, 10);
  if (isNaN(pageSize) || pageSize <= 0) pageSize = DEFAULT_PAGE_SIZE;
  if (pageSize > MAX_PAGE_SIZE) pageSize = MAX_PAGE_SIZE;

  var nowMs = new Date().getTime();
  var trashedCount = 0;
  var folder = DriveApp.getFolderById(folderId);
  var iter = folder.getFiles();
  var items = [];
  while (iter.hasNext()) {
    var f = iter.next();
    if (f.isTrashed()) continue;
    var fname = f.getName();
    var createdDate = f.getDateCreated();
    if (_isXDriveChunkFile(fname) && (nowMs - createdDate.getTime()) > STALE_CHUNK_TTL_MS && trashedCount < MAX_OPPORTUNISTIC_CLEANUP) {
      try {
        f.setTrashed(true);
        trashedCount++;
        continue;
      } catch (e) {}
    }
    if (prefix && fname.indexOf(prefix) !== 0) continue;
    items.push({
      id: f.getId(),
      name: fname,
      size: f.getSize(),
      createdTime: createdDate.toISOString()
    });
  }

  items.sort(function(a, b) {
    if (a.createdTime > b.createdTime) return -1;
    if (a.createdTime < b.createdTime) return 1;
    return a.name > b.name ? -1 : (a.name < b.name ? 1 : 0);
  });

  if (items.length > pageSize) {
    items = items.slice(0, pageSize);
  }
  return _jsonResponse({ok: true, files: items});
}

function _handleDownload(folderId, req) {
  var fileId = String(req.file_id || req.fileId || "").trim();
  if (!fileId) {
    return _jsonResponse({ok: false, error: "missing file_id"});
  }
  var file = DriveApp.getFileById(fileId);
  if (!_fileInFolder(file, folderId)) {
    return _jsonResponse({ok: false, error: "file does not belong to folder_id"});
  }
  if (file.getSize() > MAX_CHUNK_BYTES) {
    return _jsonResponse({ok: false, error: "chunk_too_large"});
  }
  var bytes = file.getBlob().getBytes();
  return _jsonResponse({
    ok: true,
    id: file.getId(),
    name: file.getName(),
    size: bytes.length,
    data: Utilities.base64Encode(bytes)
  });
}

function _handleDelete(folderId, req) {
  var fileId = String(req.file_id || req.fileId || "").trim();
  if (!fileId) {
    return _jsonResponse({ok: false, error: "missing file_id"});
  }
  var file = DriveApp.getFileById(fileId);
  if (!_fileInFolder(file, folderId)) {
    return _jsonResponse({ok: false, error: "file does not belong to folder_id"});
  }
  if (file.getSize() > MAX_CHUNK_BYTES) {
    return _jsonResponse({ok: false, error: "chunk_too_large"});
  }
  file.setTrashed(true);
  return _jsonResponse({ok: true, id: fileId, deleted: true});
}

function _handleCleanup(folderId, req) {
  var prefix = String((req && req.prefix) || "");
  var maxAgeMs = STALE_CHUNK_TTL_MS;
  if (req && req.max_age_ms !== undefined && req.max_age_ms !== null && req.max_age_ms !== "") {
    var parsedMs = parseInt(req.max_age_ms, 10);
    if (!isNaN(parsedMs) && parsedMs >= 0) maxAgeMs = parsedMs;
  } else if (req && (req.max_age_minutes !== undefined || req.maxAgeMinutes !== undefined)) {
    var parsedMin = parseFloat(req.max_age_minutes !== undefined ? req.max_age_minutes : req.maxAgeMinutes);
    if (!isNaN(parsedMin) && parsedMin >= 0) maxAgeMs = Math.round(parsedMin * 60 * 1000);
  }

  var limit = parseInt((req && (req.limit || req.max_delete)) || DEFAULT_CLEANUP_LIMIT, 10);
  if (isNaN(limit) || limit <= 0) limit = DEFAULT_CLEANUP_LIMIT;

  var nowMs = new Date().getTime();
  var folder = DriveApp.getFolderById(folderId);
  var iter = folder.getFiles();
  var scanned = 0;
  var trashed = 0;
  while (iter.hasNext() && trashed < limit) {
    var f = iter.next();
    if (f.isTrashed()) continue;
    scanned++;
    var fname = f.getName();
    if (!_isXDriveChunkFile(fname)) continue;
    if (prefix && fname.indexOf(prefix) !== 0) continue;
    if ((nowMs - f.getDateCreated().getTime()) > maxAgeMs) {
      f.setTrashed(true);
      trashed++;
    }
  }
  return _jsonResponse({
    ok: true,
    trashed: trashed,
    scanned: scanned,
    max_age_ms: maxAgeMs
  });
}

function handleBridgeRequest(req) {
  var expectedKey = _expectedAuthKey();
  if (_isUnconfiguredAuthKey(expectedKey)) {
    return _jsonResponse({ok: false, error: "AUTH_KEY is not configured; set AUTH_KEY or XDRIVE_AUTH_KEY Script Property"});
  }
  if (!req || typeof req !== "object") {
    return _jsonResponse({ok: false, error: "invalid JSON payload"});
  }
  var providedKey = String(req.auth_key || "");
  if (!_constantTimeEqualSHA256(providedKey, expectedKey)) {
    return _jsonResponse({ok: false, error: "unauthorized: invalid auth_key"});
  }
  if (!_checkReplay(req)) {
    return _jsonResponse({ok: false, error: "replay_detected"});
  }
  var pinnedFolder = _expectedFolderId();
  var folderId = String(req.folder_id || "").trim();
  if (pinnedFolder) {
    if (folderId && folderId !== pinnedFolder) {
      return _jsonResponse({ok: false, error: "forbidden: folder_id mismatch"});
    }
    folderId = pinnedFolder;
  }
  if (!folderId) {
    return _jsonResponse({ok: false, error: "missing folder_id"});
  }
  var action = String(req.action || "").trim().toLowerCase();
  if (action === "upload" && req.name !== undefined) {
    var fname = String(req.name || "");
    if (!fname || fname.indexOf("..") !== -1 || fname.indexOf("/") !== -1 || fname.indexOf("\\") !== -1 || /[\x00-\x1f]/.test(fname)) {
      return _jsonResponse({ok: false, error: "invalid filename"});
    }
  }
  try {
    switch (action) {
      case "ping":
        return _handlePing(folderId);
      case "upload":
        return _handleUpload(folderId, req);
      case "list":
        return _handleList(folderId, req);
      case "download":
        return _handleDownload(folderId, req);
      case "delete":
        return _handleDelete(folderId, req);
      case "cleanup":
        return _handleCleanup(folderId, req);
      default:
        return _jsonResponse({ok: false, error: "unknown action"});
    }
  } catch (err) {
    return _jsonResponse({ok: false, error: "internal_error"});
  }
}

function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return _jsonResponse({ok: false, error: "empty POST body"});
    }
    var req = JSON.parse(e.postData.contents);
    return handleBridgeRequest(req);
  } catch (err) {
    return _jsonResponse({ok: false, error: "internal_error"});
  }
}

function doGet(e) {
  return HtmlService.createHtmlOutput('<!doctype html><html><head><title>Status</title></head><body><h1>200 OK</h1><p>Service operational.</p></body></html>');
}
