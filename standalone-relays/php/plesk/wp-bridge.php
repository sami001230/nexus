<?php
/**
 * NexusLink Standalone Hardened WordPress Bridge (wp-bridge.php)
 *
 * Implements NL-WP-v2 (AEAD AES-256-GCM + HKDF-SHA256 + blinded keyTag + anti-replay
 * + multi-frame batching + monotonic ARQ) alongside:
 *   1. Realistic WordPress HTML & REST JSON decoys for GET / unauthenticated / replay / bad-tag probes
 *   2. Legacy v1 push/pop compatibility (when NL_WP_ALLOW_LEGACY_V1 is enabled)
 *   3. Hardened v2 mailbox relay with ARQ outbox retention until ackSeq confirms receipt
 *   4. Standalone Full-Internet VPN Mode (OPEN_STREAM / DATA / CLOSE_STREAM / DATAGRAM) via
 *      a persistent socket-holder (PHP-FPM fastcgi_finish_request OR detached CLI --holder)
 *      with IPv6/IPv4-mapped & DNS-rebinding-safe SSRF guard and bounded resource caps.
 *
 * Zero external dependencies; requires PHP 8.x + openssl + hash + json.
 */
declare(strict_types=1);

// ---------------------------------------------------------------------------
// Configuration (Environment Variables with Safe Defaults)
// ---------------------------------------------------------------------------

function nl_load_sibling_config(): void {
    static $loaded = false;
    if ($loaded) {
        return;
    }
    $loaded = true;
    $cfgFile = __DIR__ . DIRECTORY_SEPARATOR . 'wp-bridge-config.php';
    if (is_file($cfgFile) && is_readable($cfgFile)) {
        include_once $cfgFile;
    }
}

function nl_env_str(string $name, string $default = ''): string {
    $v = getenv($name);
    if ($v === false) {
        $v = $_ENV[$name] ?? $_SERVER[$name] ?? '';
    }
    $v = trim((string)$v);
    return $v !== '' ? $v : $default;
}

function nl_env_int(string $name, int $default): int {
    $v = nl_env_str($name, '');
    if ($v === '' || !preg_match('/^-?\d+$/', $v)) {
        return $default;
    }
    return (int)$v;
}

function nl_env_bool(string $name, bool $default): bool {
    $v = strtolower(nl_env_str($name, ''));
    if ($v === '') {
        return $default;
    }
    return in_array($v, ['1', 'true', 'yes', 'on'], true);
}

function nl_const_raw(string $name): mixed {
    if (!defined($name)) {
        return null;
    }
    return constant($name);
}

function nl_cfg_str(array $envNames, array $constNames, string $default = ''): string {
    foreach ($envNames as $envName) {
        $v = nl_env_str($envName, '');
        if ($v !== '') {
            return $v;
        }
    }
    foreach ($constNames as $constName) {
        $raw = nl_const_raw($constName);
        if ($raw === null) {
            continue;
        }
        if (is_string($raw) || is_int($raw) || is_float($raw)) {
            $s = trim((string)$raw);
            if ($s !== '') {
                return $s;
            }
        }
    }
    return $default;
}

function nl_cfg_int(array $envNames, array $constNames, int $default, bool &$explicit = false): int {
    foreach ($envNames as $envName) {
        $v = nl_env_str($envName, '');
        if ($v !== '' && preg_match('/^-?\d+$/', $v)) {
            $explicit = true;
            return (int)$v;
        }
    }
    foreach ($constNames as $constName) {
        $raw = nl_const_raw($constName);
        if ($raw === null) {
            continue;
        }
        if (is_int($raw)) {
            $explicit = true;
            return $raw;
        }
        if (is_string($raw)) {
            $s = trim($raw);
            if ($s !== '' && preg_match('/^-?\d+$/', $s)) {
                $explicit = true;
                return (int)$s;
            }
        }
    }
    return $default;
}

function nl_cfg_bool(array $envNames, array $constNames, bool $default): bool {
    foreach ($envNames as $envName) {
        $v = strtolower(nl_env_str($envName, ''));
        if ($v !== '') {
            return in_array($v, ['1', 'true', 'yes', 'on'], true);
        }
    }
    foreach ($constNames as $constName) {
        $raw = nl_const_raw($constName);
        if ($raw === null) {
            continue;
        }
        if (is_bool($raw)) {
            return $raw;
        }
        if (is_int($raw)) {
            return $raw !== 0;
        }
        if (is_string($raw)) {
            $v = strtolower(trim($raw));
            if ($v !== '') {
                return in_array($v, ['1', 'true', 'yes', 'on'], true);
            }
        }
    }
    return $default;
}

function nl_parse_ini_bytes(string $val): int {
    $s = trim($val);
    if ($s === '' || $s === '-1') {
        return -1;
    }
    if (!preg_match('/^(-?\d+)\s*([kmg]?)$/i', $s, $m)) {
        return -1;
    }
    $n = (int)$m[1];
    if ($n < 0) {
        return -1;
    }
    switch (strtolower($m[2])) {
        case 'g':
            return $n * 1024 * 1024 * 1024;
        case 'm':
            return $n * 1024 * 1024;
        case 'k':
            return $n * 1024;
        default:
            return $n;
    }
}

function nl_clean_response_headers(): void {
    if (function_exists('header_remove')) {
        @header_remove('X-Powered-By');
        @header_remove('X-Nexus-Relay');
    }
}

const NL_WP_VERSION            = 0x02;
const NL_BATCH_MAGIC           = "NP";
const NL_DIR_C2S               = 0x01;
const NL_DIR_S2C               = 0x02;
const NL_NONCE_SIZE            = 12;
const NL_KEY_TAG_SIZE          = 4;
const NL_TS_XOR_SIZE           = 4;
const NL_PREFIX_SIZE           = 20;
const NL_GCM_TAG_SIZE          = 16;
const NL_MIN_ENV_SIZE          = 36;
const NL_BATCH_HDR_LEN         = 20;
const NL_FRAME_HDR_LEN         = 11;
const NL_MAX_CLOCK_SKEW        = 90;
const NL_REPLAY_MAX_ENTRIES    = 16384;
const NL_REPLAY_TTL            = 200;
const NL_MAX_FRAMES_PER_BATCH  = 32;
const NL_MAX_REORDER_FRAMES    = 256;
const NL_MAX_REORDER_BYTES     = 4194304; // 4 MiB
const NL_OUTBOX_MAX_BYTES      = 2097152; // 2 MiB
const NL_OUTBOX_MAX_FRAMES     = 4096;
const NL_SESSION_IDLE_TTL      = 180;
const NL_HOLDER_IDLE_TTL       = 120;
const NL_SPOOL_SWEEP_INTERVAL  = 30;
const NL_ARQ_RTO_SEC           = 0.45;

const NL_FLAG_DATA             = 0x01;
const NL_FLAG_ACK_ONLY         = 0x02;
const NL_FLAG_CTRL             = 0x04;
const NL_FLAG_OPEN_STREAM      = 0x08;
const NL_FLAG_CLOSE_STREAM     = 0x10;
const NL_FLAG_DATAGRAM         = 0x20;

const NL_NET_TCP               = 0x01;
const NL_NET_UDP               = 0x02;

const NL_CLOSE_EOF             = 0x00;
const NL_CLOSE_RESET           = 0x01;
const NL_CLOSE_SSRF_BLOCKED    = 0x02;
const NL_CLOSE_CONNECT_FAIL    = 0x03;
const NL_CLOSE_QUOTA_EXCEEDED  = 0x04;

const NL_CTRL_PING             = 0x01;
const NL_CTRL_PONG             = 0x02;
const NL_CTRL_CLOSE_ERR        = 0x05;

function nl_load_config(): array {
    nl_load_sibling_config();

    $secret = nl_cfg_str(
        ['NL_WP_SECRET', 'NEXUS_PHP_KEY'],
        ['NL_WP_SECRET', 'NEXUS_PHP_PSK', 'NEXUS_PHP_KEY'],
        'CHANGE_ME_32_BYTE_SECRET'
    );
    $relayID = nl_cfg_str(
        ['NL_WP_RELAY_ID'],
        ['NL_WP_RELAY_ID', 'NEXUS_RELAY_ID'],
        'default'
    );
    $spoolDefault = rtrim(sys_get_temp_dir(), '/\\') . DIRECTORY_SEPARATOR . 'nl_wp_spool_' . substr(hash('sha256', __FILE__ . '|' . $relayID), 0, 10);
    $spoolDir = nl_cfg_str(
        ['NL_WP_SPOOL_DIR'],
        ['NL_WP_SPOOL_DIR', 'NEXUS_SPOOL_DIR'],
        $spoolDefault
    );
    $maxChunk = nl_cfg_int(
        ['NL_WP_MAX_CHUNK'],
        ['NL_WP_MAX_CHUNK', 'NEXUS_MAX_CHUNK'],
        32768
    );
    if ($maxChunk < 1024 || $maxChunk > 65536) {
        $maxChunk = 32768;
    }
    $postMaxBytes = nl_parse_ini_bytes((string)ini_get('post_max_size'));
    if ($postMaxBytes > 0) {
        $safePostCap = max(1024, intdiv($postMaxBytes, 4));
        if ($maxChunk > $safePostCap) {
            $maxChunk = $safePostCap;
        }
    }
    $maxSocketsPerSess = nl_cfg_int(['NL_WP_MAX_SOCKETS'], ['NL_WP_MAX_SOCKETS'], 32);
    if ($maxSocketsPerSess < 1) {
        $maxSocketsPerSess = 32;
    }
    $maxGlobalSockets = nl_cfg_int(['NL_WP_MAX_GLOBAL_SOCKETS'], ['NL_WP_MAX_GLOBAL_SOCKETS'], 128);
    if ($maxGlobalSockets < $maxSocketsPerSess) {
        $maxGlobalSockets = max(128, $maxSocketsPerSess);
    }
    $holderTTLExplicit = false;
    $holderTTL = nl_cfg_int(['NL_WP_HOLDER_TTL'], ['NL_WP_HOLDER_TTL'], NL_HOLDER_IDLE_TTL, $holderTTLExplicit);

    return [
        'secret'              => $secret,
        'relay_id'            => $relayID,
        'allow_legacy_v1'     => nl_cfg_bool(['NL_WP_ALLOW_LEGACY_V1', 'NL_ALLOW_LEGACY_V1'], ['NL_WP_ALLOW_LEGACY_V1', 'NL_ALLOW_LEGACY_V1'], true),
        'spool_dir'           => $spoolDir,
        'max_chunk'           => $maxChunk,
        'max_sockets'         => $maxSocketsPerSess,
        'max_global_sockets'  => $maxGlobalSockets,
        'decoy_mode'          => strtolower(nl_cfg_str(['NL_WP_DECOY_MODE'], ['NL_WP_DECOY_MODE', 'NEXUS_DECOY_MODE'], 'auto')),
        'allow_loopback_test' => nl_cfg_bool(['NL_WP_ALLOW_LOOPBACK_TEST'], ['NL_WP_ALLOW_LOOPBACK_TEST'], false),
        'holder_ttl'          => max(5, $holderTTL),
        'holder_ttl_explicit' => $holderTTLExplicit,
    ];
}

// ---------------------------------------------------------------------------
// Base64URL & Binary Helpers
// ---------------------------------------------------------------------------

function nl_b64url_encode(string $bin): string {
    return rtrim(strtr(base64_encode($bin), '+/', '-_'), '=');
}

function nl_b64url_decode_flexible(string $s): ?string {
    $s = trim($s);
    if ($s === '') {
        return null;
    }
    if (strpbrk($s, '-_') !== false || (strlen($s) % 4) !== 0) {
        $padded = strtr($s, '-_', '+/');
        $rem = strlen($padded) % 4;
        if ($rem !== 0) {
            $padded .= str_repeat('=', 4 - $rem);
        }
        $dec = base64_decode($padded, true);
        if ($dec !== false) {
            return $dec;
        }
    }
    $dec = base64_decode($s, true);
    if ($dec !== false) {
        return $dec;
    }
    $padded = strtr($s, '-_', '+/');
    $rem = strlen($padded) % 4;
    if ($rem !== 0) {
        $padded .= str_repeat('=', 4 - $rem);
    }
    $dec = base64_decode($padded, true);
    return $dec === false ? null : $dec;
}

function nl_u32_unpack(string $bin4): int {
    $arr = unpack('Nval', $bin4);
    return (int)$arr['val'];
}

function nl_u16_unpack(string $bin2): int {
    $arr = unpack('nval', $bin2);
    return (int)$arr['val'];
}

function nl_ensure_dir(string $dir): void {
    if (!is_dir($dir)) {
        @mkdir($dir, 0700, true);
    }
}

function nl_atomic_write(string $path, string $data): bool {
    $tmp = $path . '.tmp.' . getmypid() . '.' . bin2hex(random_bytes(4));
    if (@file_put_contents($tmp, $data, LOCK_EX) === false) {
        return false;
    }
    @chmod($tmp, 0600);
    if (@rename($tmp, $path)) {
        return true;
    }
    // Windows fallback if destination already exists
    @unlink($path);
    if (@rename($tmp, $path)) {
        return true;
    }
    @unlink($tmp);
    return false;
}

// ---------------------------------------------------------------------------
// NL-WP-v2 Cryptography (HKDF-SHA256, Blinded keyTag/tsXor, AES-256-GCM)
// ---------------------------------------------------------------------------

function nl_derive_keys(string $secret, string $relayID): array {
    if ($relayID === '') {
        $relayID = 'default';
    }
    $salt = 'nl-pb-v2-salt';
    return [
        'relay_id' => $relayID,
        'k_enc'    => hash_hkdf('sha256', $secret, 32, 'enc:' . $relayID, $salt),
        'k_mac'    => hash_hkdf('sha256', $secret, 32, 'mac:' . $relayID, $salt),
        'k_tag'    => hash_hkdf('sha256', $secret, 32, 'tag:' . $relayID, $salt),
    ];
}

function nl_build_aad(int $tsUnix, int $dir, string $keyTag): string {
    return "\x00\x00\x00\x00" . pack('N', $tsUnix & 0xFFFFFFFF) . chr($dir) . $keyTag;
}

/**
 * Verifies blinded keyTag, timestamp skew (<=90s), and AES-256-GCM tag.
 * Returns ['pt' => string, 'ts' => int, 'replay_key' => string] or null.
 */
function nl_open_envelope_stateless(array $keys, int $dir, int $now, string $envelope): ?array {
    if (!function_exists('openssl_decrypt')) {
        return null;
    }
    if (strlen($envelope) < NL_MIN_ENV_SIZE) {
        return null;
    }
    $nonce     = substr($envelope, 0, NL_NONCE_SIZE);
    $keyTag    = substr($envelope, NL_NONCE_SIZE, NL_KEY_TAG_SIZE);
    $tsXor     = substr($envelope, NL_NONCE_SIZE + NL_KEY_TAG_SIZE, NL_TS_XOR_SIZE);
    $ctWithTag = substr($envelope, NL_PREFIX_SIZE);
    if (strlen($ctWithTag) < NL_GCM_TAG_SIZE) {
        return null;
    }
    $ct     = substr($ctWithTag, 0, -NL_GCM_TAG_SIZE);
    $gcmTag = substr($ctWithTag, -NL_GCM_TAG_SIZE);

    $tagDigest = hash_hmac('sha256', $nonce, $keys['k_tag'], true);
    if (!hash_equals(substr($tagDigest, 0, 4), $keyTag)) {
        return null;
    }

    $tsUnix = nl_u32_unpack($tsXor) ^ nl_u32_unpack(substr($tagDigest, 4, 4));
    if (abs($now - $tsUnix) > NL_MAX_CLOCK_SKEW) {
        return null;
    }

    $aad = nl_build_aad($tsUnix, $dir, $keyTag);
    $pt = @openssl_decrypt($ct, 'aes-256-gcm', $keys['k_enc'], OPENSSL_RAW_DATA, $nonce, $gcmTag, $aad);
    if ($pt === false) {
        return null;
    }

    return [
        'pt'         => $pt,
        'ts'         => $tsUnix,
        'replay_key' => bin2hex($keyTag . $nonce),
    ];
}

function nl_seal_envelope(array $keys, int $dir, int $now, string $plaintext): ?string {
    if (!function_exists('openssl_encrypt')) {
        return null;
    }
    $nonce     = random_bytes(NL_NONCE_SIZE);
    $tagDigest = hash_hmac('sha256', $nonce, $keys['k_tag'], true);
    $keyTag    = substr($tagDigest, 0, 4);
    $tsXorInt  = ($now & 0xFFFFFFFF) ^ nl_u32_unpack(substr($tagDigest, 4, 4));
    $tsXor     = pack('N', $tsXorInt);
    $aad       = nl_build_aad($now, $dir, $keyTag);

    $gcmTag = '';
    $ct = @openssl_encrypt($plaintext, 'aes-256-gcm', $keys['k_enc'], OPENSSL_RAW_DATA, $nonce, $gcmTag, $aad, NL_GCM_TAG_SIZE);
    if ($ct === false || strlen($gcmTag) !== NL_GCM_TAG_SIZE) {
        return null;
    }
    return $nonce . $keyTag . $tsXor . $ct . $gcmTag;
}

// ---------------------------------------------------------------------------
// File-Backed Bounded Replay Cache (Fallback when Holder is not active)
// ---------------------------------------------------------------------------

function nl_replay_paths(string $spoolDir): array {
    return [
        'json' => $spoolDir . DIRECTORY_SEPARATOR . 'replay_cache.json',
        'wal'  => $spoolDir . DIRECTORY_SEPARATOR . 'replay_cache.wal',
    ];
}

function nl_replay_read_wal_into(string $walPath, array &$map, int $now): void {
    if (!is_file($walPath)) {
        return;
    }
    $raw = @file_get_contents($walPath);
    if (!is_string($raw) || $raw === '') {
        return;
    }
    foreach (explode("\n", $raw) as $line) {
        $line = trim($line);
        if ($line === '') {
            continue;
        }
        $pos = strpos($line, ':');
        if ($pos === false) {
            continue;
        }
        $k = substr($line, 0, $pos);
        $exp = (int)substr($line, $pos + 1);
        if ($k !== '' && $exp > $now) {
            $map[$k] = $exp;
        }
    }
}

function nl_replay_load(string $spoolDir, int $now): array {
    $paths = nl_replay_paths($spoolDir);
    $map = [];
    if (is_file($paths['json'])) {
        $raw = @file_get_contents($paths['json']);
        if (is_string($raw) && $raw !== '') {
            $dec = json_decode($raw, true);
            if (is_array($dec)) {
                foreach ($dec as $k => $exp) {
                    $expInt = (int)$exp;
                    if ($now < $expInt) {
                        $map[(string)$k] = $expInt;
                    }
                }
            }
        }
    }
    nl_replay_read_wal_into($paths['wal'], $map, $now);
    asort($map, SORT_NUMERIC);
    while (count($map) > NL_REPLAY_MAX_ENTRIES) {
        $firstKey = array_key_first($map);
        if ($firstKey === null) {
            break;
        }
        unset($map[$firstKey]);
    }
    return $map;
}

function nl_file_replay_check_and_add(string $spoolDir, string $replayKey, int $now): bool {
    nl_ensure_dir($spoolDir);
    $paths = nl_replay_paths($spoolDir);
    $fp = @fopen($paths['json'], 'c+');
    if (!$fp) {
        return false;
    }
    if (!flock($fp, LOCK_EX)) {
        fclose($fp);
        return false;
    }
    $raw = stream_get_contents($fp);
    $map = [];
    if (is_string($raw) && $raw !== '') {
        $dec = json_decode($raw, true);
        if (is_array($dec)) {
            $map = $dec;
        }
    }
    nl_replay_read_wal_into($paths['wal'], $map, $now);
    // Prune expired
    foreach ($map as $k => $exp) {
        if ($now >= (int)$exp) {
            unset($map[$k]);
        }
    }
    if (isset($map[$replayKey])) {
        flock($fp, LOCK_UN);
        fclose($fp);
        return false;
    }
    asort($map, SORT_NUMERIC);
    while (count($map) >= NL_REPLAY_MAX_ENTRIES) {
        $firstKey = array_key_first($map);
        if ($firstKey === null) {
            break;
        }
        unset($map[$firstKey]);
    }
    $map[$replayKey] = $now + NL_REPLAY_TTL;
    ftruncate($fp, 0);
    rewind($fp);
    fwrite($fp, json_encode($map));
    fflush($fp);
    if (is_file($paths['wal'])) {
        @file_put_contents($paths['wal'], '', LOCK_EX);
    }
    flock($fp, LOCK_UN);
    fclose($fp);
    return true;
}

// ---------------------------------------------------------------------------
// Multi-Frame Batch Encode / Decode & Sub-Frame Payloads
// ---------------------------------------------------------------------------

function nl_is_reliable_flag(int $flags): bool {
    return ($flags & (NL_FLAG_DATA | NL_FLAG_OPEN_STREAM | NL_FLAG_CLOSE_STREAM)) !== 0;
}

function nl_compute_adaptive_padding(int $unpaddedLen, int $maxBatchBytes = 0): int {
    $n = max(32, $unpaddedLen);
    $bitLen = 0;
    for ($v = $n; $v > 0; $v >>= 1) {
        $bitLen++;
    }
    $shift = max(4, min(6, intdiv($bitLen, 2)));
    $align = 1 << $shift;
    $rem = $n % $align;
    $pad = $rem !== 0 ? ($align - $rem) : 0;
    $pad += 16 + random_int(0, 127);
    if ($pad < 16) {
        $pad = 16;
    }
    if ($pad > 256) {
        $pad = 256;
    }
    if ($maxBatchBytes > 0) {
        $avail = $maxBatchBytes - $unpaddedLen - 2;
        if ($avail <= 0) {
            return 0;
        }
        if ($pad > $avail) {
            $pad = $avail;
        }
    }
    return $pad;
}

function nl_decode_batch(string $raw): ?array {
    $len = strlen($raw);
    if ($len < NL_BATCH_HDR_LEN + 2) {
        return null;
    }
    if ($raw[0] !== 'N' || $raw[1] !== 'P' || ord($raw[2]) !== NL_WP_VERSION) {
        return null;
    }
    $sid        = substr($raw, 3, 8);
    $ackSeq     = nl_u32_unpack(substr($raw, 11, 4));
    $sackBitmap = nl_u32_unpack(substr($raw, 15, 4));
    $cnt        = ord($raw[19]);
    if ($cnt < 1 || $cnt > NL_MAX_FRAMES_PER_BATCH) {
        return null;
    }

    $frames = [];
    $off = NL_BATCH_HDR_LEN;
    for ($i = 0; $i < $cnt; $i++) {
        if ($off + NL_FRAME_HDR_LEN > $len) {
            return null;
        }
        $flags    = ord($raw[$off]);
        $streamID = nl_u32_unpack(substr($raw, $off + 1, 4));
        $seq      = nl_u32_unpack(substr($raw, $off + 5, 4));
        $plen     = nl_u16_unpack(substr($raw, $off + 9, 2));
        $off     += NL_FRAME_HDR_LEN;
        if ($off + $plen > $len) {
            return null;
        }
        $payload = $plen > 0 ? substr($raw, $off, $plen) : '';
        $off    += $plen;
        $frames[] = [
            'flags'     => $flags,
            'stream_id' => $streamID,
            'seq'       => $seq,
            'payload'   => $payload,
        ];
    }
    if ($off + 2 > $len) {
        return null;
    }
    $padLen = nl_u16_unpack(substr($raw, $off, 2));
    $off += 2;
    if ($off + $padLen !== $len) {
        return null;
    }
    return [
        'session_id'  => $sid,
        'ack_seq'     => $ackSeq,
        'sack_bitmap' => $sackBitmap,
        'frames'      => $frames,
        'pad_len'     => $padLen,
    ];
}

function nl_encode_batch(string $sessionID8, int $ackSeq, int $sackBitmap, array $frames, int $maxPlainBytes = 0): ?string {
    $cnt = count($frames);
    if (strlen($sessionID8) !== 8 || $cnt < 1 || $cnt > NL_MAX_FRAMES_PER_BATCH) {
        return null;
    }
    $body = '';
    foreach ($frames as $f) {
        $payload = (string)($f['payload'] ?? '');
        $plen = strlen($payload);
        if ($plen > 65535) {
            return null;
        }
        $body .= chr(((int)$f['flags']) & 0xFF)
            . pack('N', ((int)($f['stream_id'] ?? 0)) & 0xFFFFFFFF)
            . pack('N', ((int)($f['seq'] ?? 0)) & 0xFFFFFFFF)
            . pack('n', $plen)
            . $payload;
    }
    $hdr = NL_BATCH_MAGIC . chr(NL_WP_VERSION) . $sessionID8
        . pack('N', $ackSeq & 0xFFFFFFFF)
        . pack('N', $sackBitmap & 0xFFFFFFFF)
        . chr($cnt);
    $unpadded = strlen($hdr) + strlen($body);
    $padLen = nl_compute_adaptive_padding($unpadded, $maxPlainBytes);
    $pad = $padLen > 0 ? random_bytes($padLen) : '';
    return $hdr . $body . pack('n', $padLen) . $pad;
}

function nl_decode_open_stream(string $payload): ?array {
    if (strlen($payload) < 4) {
        return null;
    }
    $netType = ord($payload[0]);
    $hostLen = ord($payload[1]);
    if ($hostLen === 0 || 2 + $hostLen + 2 > strlen($payload)) {
        return null;
    }
    $host = substr($payload, 2, $hostLen);
    $port = nl_u16_unpack(substr($payload, 2 + $hostLen, 2));
    $initData = strlen($payload) > 4 + $hostLen ? substr($payload, 4 + $hostLen) : '';
    return [
        'net_type'     => $netType,
        'host'         => $host,
        'port'         => $port,
        'initial_data' => $initData,
    ];
}

function nl_encode_close_stream(int $reasonCode, string $msg = ''): string {
    if (strlen($msg) > 255) {
        $msg = substr($msg, 0, 255);
    }
    return chr($reasonCode & 0xFF) . chr(strlen($msg)) . $msg;
}

function nl_decode_datagram(string $payload): ?array {
    if (strlen($payload) < 6) {
        return null;
    }
    $netType = ord($payload[0]);
    $hostLen = ord($payload[1]);
    if ($hostLen === 0 || 2 + $hostLen + 4 > strlen($payload)) {
        return null;
    }
    $host = substr($payload, 2, $hostLen);
    $port = nl_u16_unpack(substr($payload, 2 + $hostLen, 2));
    $dlen = nl_u16_unpack(substr($payload, 4 + $hostLen, 2));
    if (6 + $hostLen + $dlen > strlen($payload)) {
        return null;
    }
    return [
        'net_type' => $netType,
        'host'     => $host,
        'port'     => $port,
        'data'     => substr($payload, 6 + $hostLen, $dlen),
    ];
}

function nl_encode_datagram(int $netType, string $host, int $port, string $data): ?string {
    if ($host === '' || strlen($host) > 255 || strlen($data) > 65535) {
        return null;
    }
    return chr($netType & 0xFF)
        . chr(strlen($host))
        . $host
        . pack('n', $port & 0xFFFF)
        . pack('n', strlen($data))
        . $data;
}

function nl_decode_ctrl(string $payload): ?array {
    if (strlen($payload) < 3) {
        return null;
    }
    $op   = ord($payload[0]);
    $blen = nl_u16_unpack(substr($payload, 1, 2));
    if (3 + $blen > strlen($payload)) {
        return null;
    }
    return [
        'op'   => $op,
        'body' => substr($payload, 3, $blen),
    ];
}

function nl_encode_ctrl(int $op, string $body = ''): string {
    if (strlen($body) > 65535) {
        $body = substr($body, 0, 65535);
    }
    return chr($op & 0xFF) . pack('n', strlen($body)) . $body;
}

// ---------------------------------------------------------------------------
// WordPress Carrier Extractors, Response Wrappers & Benign Decoys
// ---------------------------------------------------------------------------

function nl_request_path(): string {
    $uri = (string)($_SERVER['REQUEST_URI'] ?? '/');
    $path = parse_url($uri, PHP_URL_PATH);
    return is_string($path) && $path !== '' ? strtolower($path) : '/';
}

function nl_extract_carrier_request(string $raw): ?array {
    if ($raw === '') {
        return null;
    }
    $ct        = strtolower((string)($_SERVER['CONTENT_TYPE'] ?? $_SERVER['HTTP_CONTENT_TYPE'] ?? ''));
    $path      = nl_request_path();
    $restRoute = strtolower((string)($_GET['rest_route'] ?? ''));
    $action    = strtolower((string)($_GET['action'] ?? ''));
    $asset     = strtolower((string)($_GET['asset'] ?? ''));

    // 1. Form-encoded wp_heartbeat
    if (str_contains($ct, 'application/x-www-form-urlencoded')) {
        $form = [];
        parse_str($raw, $form);
        if (isset($form['data']) && is_string($form['data'])) {
            $env = nl_b64url_decode_flexible($form['data']);
            if ($env !== null && strlen($env) >= NL_MIN_ENV_SIZE) {
                return ['kind' => 'wp_heartbeat', 'env' => $env];
            }
        }
        return null;
    }

    // 2. JSON carriers
    $obj = json_decode($raw, true);
    if (!is_array($obj)) {
        return null;
    }

    $hint = '';
    if (str_contains($path, 'admin-ajax.php') || $action === 'wp_heartbeat') {
        $hint = 'wp_heartbeat';
    } elseif (str_contains($path, '/wp/v2/comments') || str_contains($restRoute, '/wp/v2/comments')) {
        $hint = 'wp_comments';
    } elseif (str_contains($path, '/oembed/1.0/proxy') || str_contains($restRoute, '/oembed/1.0/proxy')) {
        $hint = 'wp_oembed';
    } elseif (str_contains($path, 'telemetry-sync.json') || $asset === 'telemetry-sync.json') {
        $hint = 'wp_telemetry';
    }

    $tryField = static function (array $map, string $field): ?string {
        if (!isset($map[$field]) || !is_string($map[$field])) {
            return null;
        }
        $env = nl_b64url_decode_flexible($map[$field]);
        if ($env === null || strlen($env) < NL_MIN_ENV_SIZE) {
            return null;
        }
        return $env;
    };

    if ($hint === 'wp_heartbeat' && ($e = $tryField($obj, 'data')) !== null) {
        return ['kind' => 'wp_heartbeat', 'env' => $e];
    }
    if ($hint === 'wp_comments' && ($e = $tryField($obj, 'content')) !== null) {
        return ['kind' => 'wp_comments', 'env' => $e];
    }
    if ($hint === 'wp_oembed' && ($e = $tryField($obj, 'token')) !== null) {
        return ['kind' => 'wp_oembed', 'env' => $e];
    }
    if ($hint === 'wp_telemetry' && ($e = $tryField($obj, 'payload')) !== null) {
        return ['kind' => 'wp_telemetry', 'env' => $e];
    }

    // Fallback by unique field name
    if (($e = $tryField($obj, 'data')) !== null) {
        return ['kind' => 'wp_heartbeat', 'env' => $e];
    }
    if (($e = $tryField($obj, 'content')) !== null) {
        return ['kind' => 'wp_comments', 'env' => $e];
    }
    if (($e = $tryField($obj, 'token')) !== null) {
        return ['kind' => 'wp_oembed', 'env' => $e];
    }
    if (($e = $tryField($obj, 'payload')) !== null) {
        return ['kind' => 'wp_telemetry', 'env' => $e];
    }
    return null;
}

function nl_wrap_carrier_response(string $kind, string $envelope, int $now): string {
    $b64 = nl_b64url_encode($envelope);
    switch ($kind) {
        case 'wp_heartbeat':
            return (string)json_encode([
                'wp-auth-check' => true,
                'server_time'   => $now,
                'rest_nonce'    => $b64,
            ], JSON_UNESCAPED_SLASHES);
        case 'wp_comments':
            return (string)json_encode([
                'id'       => random_int(1000, 90999),
                'status'   => 'approved',
                'date_gmt' => gmdate('Y-m-d\TH:i:s', $now),
                'meta'     => ['_wp_sync' => $b64],
            ], JSON_UNESCAPED_SLASHES);
        case 'wp_oembed':
            return (string)json_encode([
                'version'       => '1.0',
                'type'          => 'rich',
                'provider_name' => 'WordPress',
                'html'          => '<!-- ' . $b64 . ' -->',
            ], JSON_UNESCAPED_SLASHES);
        default: // wp_telemetry
            return (string)json_encode([
                'schema'   => 1,
                'updated'  => $now + random_int(-3, 3),
                'checksum' => $b64,
            ], JSON_UNESCAPED_SLASHES);
    }
}

function nl_send_decoy_and_exit(string $decoyMode = 'auto'): never {
    $now       = time();
    $reqPath   = nl_request_path();
    $restRoute = strtolower((string)($_GET['rest_route'] ?? ''));
    $accept    = strtolower((string)($_SERVER['HTTP_ACCEPT'] ?? ''));

    $wantJSON = false;
    if ($decoyMode === 'wp_json' || $decoyMode === 'json') {
        $wantJSON = true;
    } elseif ($decoyMode === 'wp_html' || $decoyMode === 'html') {
        $wantJSON = false;
    } else {
        if (
            str_contains($reqPath, '/wp-json') ||
            str_contains($reqPath, 'admin-ajax.php') ||
            str_contains($reqPath, '.json') ||
            $restRoute !== '' ||
            (str_contains($accept, 'application/json') && !str_contains($accept, 'text/html'))
        ) {
            $wantJSON = true;
        }
    }

    nl_clean_response_headers();
    http_response_code(200);
    header('X-Content-Type-Options: nosniff');
    header('X-Pingback: /xmlrpc.php');
    header('Link: </wp-json/>; rel="https://api.w.org/"');

    if ($wantJSON) {
        header('Content-Type: application/json; charset=utf-8');
        header('Cache-Control: no-cache, must-revalidate, max-age=0');
        if (str_contains($reqPath, 'admin-ajax.php')) {
            echo json_encode(['wp-auth-check' => false, 'server_time' => $now], JSON_UNESCAPED_SLASHES);
            exit;
        }
        if (str_contains($reqPath, '/oembed/') || str_contains($restRoute, '/oembed/')) {
            echo json_encode([
                'version'       => '1.0',
                'type'          => 'link',
                'provider_name' => 'WordPress',
                'title'         => 'Journal & Engineering Notes',
            ], JSON_UNESCAPED_SLASHES);
            exit;
        }
        echo json_encode([
            'name'            => 'Journal & Engineering Notes',
            'description'     => 'Caching, edge distribution, and static asset benchmarks.',
            'gmt_offset'      => 0,
            'timezone_string' => 'UTC',
            'namespaces'      => ['oembed/1.0', 'wp/v2', 'wp-site-health/v1'],
            'authentication'  => [],
            'routes'          => [
                '/'            => ['namespace' => '', 'methods' => ['GET']],
                '/wp/v2/posts' => ['namespace' => 'wp/v2', 'methods' => ['GET']],
            ],
        ], JSON_UNESCAPED_SLASHES);
        exit;
    }

    header('Content-Type: text/html; charset=utf-8');
    header('Cache-Control: public, max-age=300');
    $iso        = gmdate('Y-m-d\TH:i:s\Z', $now);
    $pretty     = gmdate('F j, Y', $now);
    $prev       = $now - 72 * 3600;
    $prevISO    = gmdate('Y-m-d\TH:i:s\Z', $prev);
    $prevPretty = gmdate('F j, Y', $prev);
    echo <<<HTML
<!DOCTYPE html>
<html lang="en-US">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Journal &amp; Engineering Notes &#8211; Cloud Publishing</title>
<meta name="generator" content="WordPress 6.7.2">
<link rel="stylesheet" id="wp-block-library-css" href="/wp-includes/css/dist/block-library/style.min.css?ver=6.7.2" media="all">
<style>
body{margin:0;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Oxygen-Sans,Ubuntu,Cantarell,"Helvetica Neue",sans-serif;background:#f8f9fa;color:#1e2328;line-height:1.65}
header{background:#fff;border-bottom:1px solid #e2e6ea;padding:20px 24px}
.wrap{max-width:860px;margin:0 auto;padding:0 16px}
.site-title{font-size:1.35rem;font-weight:700;margin:0;color:#111}.site-desc{margin:4px 0 0;color:#5c6670;font-size:.92rem}
main{padding:36px 0 60px}.post{background:#fff;border:1px solid #e5e9ed;border-radius:6px;padding:28px;margin-bottom:24px}
.post h2{margin:0 0 8px;font-size:1.3rem}.meta{color:#6a737d;font-size:.85rem;margin-bottom:14px}
footer{border-top:1px solid #e2e6ea;padding:24px 0;color:#6a737d;font-size:.86rem}
</style>
</head>
<body class="home blog wp-embed-responsive">
<header>
  <div class="wrap">
    <p class="site-title">Journal &amp; Engineering Notes</p>
    <p class="site-desc">Caching, edge distribution, and static asset benchmarks.</p>
  </div>
</header>
<main class="wrap">
  <article class="post type-post status-publish format-standard hentry">
    <h2>Tuning Page Cache Headers for Edge Distribution</h2>
    <div class="meta">Published on <time datetime="{$iso}">{$pretty}</time> &middot; Category: Infrastructure</div>
    <p>Consistent Cache-Control directives and conditional ETags reduce origin CPU utilization under burst traffic while keeping dynamic REST endpoints responsive for editorial previews.</p>
  </article>
  <article class="post type-post status-publish format-standard hentry">
    <h2>Scheduled Maintenance &amp; Media Optimization</h2>
    <div class="meta">Published on <time datetime="{$prevISO}">{$prevPretty}</time> &middot; Category: Operations</div>
    <p>All static media uploads are automatically transcoded to WebP and served over TLS 1.3 with OCSP stapling enabled.</p>
  </article>
</main>
<footer class="wrap">
  <span>Proudly powered by WordPress</span>
</footer>
</body>
</html>
HTML;
    exit;
}

// ---------------------------------------------------------------------------
// IPv6 & DNS-Rebinding-Safe SSRF Guard
// ---------------------------------------------------------------------------

function nl_is_blocked_ipv4_bytes(string $b4, bool $allowLoopbackTest): bool {
    if (strlen($b4) !== 4) {
        return true;
    }
    $b0 = ord($b4[0]);
    $b1 = ord($b4[1]);

    // 0.0.0.0/8 unspecified
    if ($b0 === 0) {
        return true;
    }
    // 127.0.0.0/8 loopback
    if ($b0 === 127) {
        return !$allowLoopbackTest;
    }
    // 10.0.0.0/8 RFC1918
    if ($b0 === 10) {
        return true;
    }
    // 172.16.0.0/12 RFC1918
    if ($b0 === 172 && $b1 >= 16 && $b1 <= 31) {
        return true;
    }
    // 192.168.0.0/16 RFC1918
    if ($b0 === 192 && $b1 === 168) {
        return true;
    }
    // 100.64.0.0/10 CGNAT
    if ($b0 === 100 && ($b1 & 0xC0) === 64) {
        return true;
    }
    // 169.254.0.0/16 link-local / cloud metadata
    if ($b0 === 169 && $b1 === 254) {
        return true;
    }
    // 224.0.0.0/4 multicast & 240.0.0.0/4 reserved/broadcast
    if ($b0 >= 224) {
        return true;
    }
    return false;
}

function nl_is_blocked_ip_binary(string $bin, bool $allowLoopbackTest): bool {
    $len = strlen($bin);
    if ($len === 4) {
        return nl_is_blocked_ipv4_bytes($bin, $allowLoopbackTest);
    }
    if ($len !== 16) {
        return true;
    }
    // ::/128 unspecified
    if ($bin === str_repeat("\x00", 16)) {
        return true;
    }
    // ::1/128 loopback
    if ($bin === str_repeat("\x00", 15) . "\x01") {
        return !$allowLoopbackTest;
    }
    // ::ffff:0:0/96 IPv4-mapped IPv6
    if (substr($bin, 0, 12) === str_repeat("\x00", 10) . "\xff\xff") {
        return nl_is_blocked_ipv4_bytes(substr($bin, 12, 4), $allowLoopbackTest);
    }
    // ::/96 IPv4-compatible deprecated IPv6
    if (substr($bin, 0, 12) === str_repeat("\x00", 12)) {
        return nl_is_blocked_ipv4_bytes(substr($bin, 12, 4), $allowLoopbackTest);
    }
    // 64:ff9b::/96 NAT64 well-known prefix
    if (substr($bin, 0, 12) === "\x00\x64\xff\x9b" . str_repeat("\x00", 8)) {
        return nl_is_blocked_ipv4_bytes(substr($bin, 12, 4), $allowLoopbackTest);
    }
    // 64:ff9b:1::/48 NAT64 local-use prefix (RFC 8215)
    if (substr($bin, 0, 6) === "\x00\x64\xff\x9b\x00\x01") {
        return true;
    }
    // 2002::/16 6to4 prefix (deprecated RFC 7526 / embedded IPv4 bytes 2..5)
    if (substr($bin, 0, 2) === "\x20\x02") {
        return true;
    }
    $b0 = ord($bin[0]);
    $b1 = ord($bin[1]);
    // fc00::/7 ULA
    if (($b0 & 0xFE) === 0xFC) {
        return true;
    }
    // fe80::/10 link-local
    if ($b0 === 0xFE && ($b1 & 0xC0) === 0x80) {
        return true;
    }
    // ff00::/8 multicast
    if ($b0 === 0xFF) {
        return true;
    }
    return false;
}

/**
 * Validates target host & port against SSRF and resolves hostnames to a validated
 * IP literal to prevent DNS-rebinding TOCTOU.
 * Returns ['ok' => true, 'ip' => string, 'is_v6' => bool, 'dial_host' => string]
 * or ['ok' => false, 'reason' => int, 'msg' => string].
 */
function nl_ssrf_resolve_target(string $host, int $port, bool $allowLoopbackTest): array {
    if ($port <= 0 || $port > 65535) {
        return ['ok' => false, 'reason' => NL_CLOSE_CONNECT_FAIL, 'msg' => 'invalid port'];
    }
    $clean = trim($host);
    if ($clean === '') {
        return ['ok' => false, 'reason' => NL_CLOSE_SSRF_BLOCKED, 'msg' => 'empty host'];
    }
    // Strip surrounding IPv6 brackets
    if (str_starts_with($clean, '[') && str_ends_with($clean, ']')) {
        $clean = substr($clean, 1, -1);
    }
    // Reject zone IDs (e.g. fe80::1%eth0)
    if (str_contains($clean, '%')) {
        return ['ok' => false, 'reason' => NL_CLOSE_SSRF_BLOCKED, 'msg' => 'zone id rejected'];
    }

    // Check IP literal first
    $packed = @inet_pton($clean);
    if ($packed !== false) {
        if (nl_is_blocked_ip_binary($packed, $allowLoopbackTest)) {
            return ['ok' => false, 'reason' => NL_CLOSE_SSRF_BLOCKED, 'msg' => 'blocked ip literal'];
        }
        $canon = @inet_ntop($packed);
        $isV6  = strlen($packed) === 16;
        // For IPv4-mapped IPv6 if somehow allowed in loopback test, normalize appropriately
        return [
            'ok'        => true,
            'ip'        => $canon !== false ? $canon : $clean,
            'is_v6'     => $isV6,
            'dial_host' => $isV6 ? '[' . ($canon !== false ? $canon : $clean) . ']' : ($canon !== false ? $canon : $clean),
        ];
    }

    // Hostname checks
    $lower = strtolower(rtrim($clean, '.'));
    if (
        $lower === '' ||
        $lower === 'localhost' ||
        str_ends_with($lower, '.localhost') ||
        str_ends_with($lower, '.local') ||
        str_ends_with($lower, '.internal')
    ) {
        if ($allowLoopbackTest && $lower === 'localhost') {
            return ['ok' => true, 'ip' => '127.0.0.1', 'is_v6' => false, 'dial_host' => '127.0.0.1'];
        }
        return ['ok' => false, 'reason' => NL_CLOSE_SSRF_BLOCKED, 'msg' => 'blocked hostname'];
    }

    $records = @dns_get_record($lower, DNS_A | DNS_AAAA);
    if (!is_array($records) || count($records) === 0) {
        return ['ok' => false, 'reason' => NL_CLOSE_SSRF_BLOCKED, 'msg' => 'dns resolution empty'];
    }

    $candidates = [];
    foreach ($records as $rec) {
        $ipStr = '';
        if (isset($rec['ip']) && is_string($rec['ip'])) {
            $ipStr = $rec['ip'];
        } elseif (isset($rec['ipv6']) && is_string($rec['ipv6'])) {
            $ipStr = $rec['ipv6'];
        }
        if ($ipStr === '') {
            continue;
        }
        $bin = @inet_pton($ipStr);
        if ($bin === false || nl_is_blocked_ip_binary($bin, $allowLoopbackTest)) {
            // Reject entire hostname if ANY DNS record points to a blocked range
            return ['ok' => false, 'reason' => NL_CLOSE_SSRF_BLOCKED, 'msg' => 'dns resolved to blocked ip'];
        }
        $candidates[] = ['ip' => $ipStr, 'is_v6' => strlen($bin) === 16];
    }
    if (count($candidates) === 0) {
        return ['ok' => false, 'reason' => NL_CLOSE_SSRF_BLOCKED, 'msg' => 'no valid dns records'];
    }
    // Prefer IPv4 candidate first for broad reachability
    $chosen = $candidates[0];
    foreach ($candidates as $cand) {
        if (!$cand['is_v6']) {
            $chosen = $cand;
            break;
        }
    }
    return [
        'ok'        => true,
        'ip'        => $chosen['ip'],
        'is_v6'     => $chosen['is_v6'],
        'dial_host' => $chosen['is_v6'] ? '[' . $chosen['ip'] . ']' : $chosen['ip'],
    ];
}

// ---------------------------------------------------------------------------
// Legacy v1 Compatibility (push / pop with X-WP-TS / X-WP-Nonce-Sig)
// ---------------------------------------------------------------------------

function nl_handle_legacy_v1(array $cfg, string $raw): never {
    $sig = (string)($_SERVER['HTTP_X_WP_NONCE_SIG'] ?? '');
    $ts  = (string)($_SERVER['HTTP_X_WP_TS'] ?? '');
    if ($sig === '' || $ts === '' || !preg_match('/^\d+$/', $ts)) {
        nl_send_decoy_and_exit($cfg['decoy_mode']);
    }
    if (abs(time() - (int)$ts) > 120) {
        nl_send_decoy_and_exit($cfg['decoy_mode']);
    }
    $expected = hash_hmac('sha256', $ts . '.' . $raw, $cfg['secret']);
    if (!hash_equals($expected, $sig)) {
        nl_send_decoy_and_exit($cfg['decoy_mode']);
    }

    nl_ensure_dir($cfg['spool_dir']);
    $msg = json_decode($raw, true);
    if (!is_array($msg) || empty($msg['ch']) || empty($msg['op'])) {
        http_response_code(400);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(['ok' => false, 'err' => 'bad_request']);
        exit;
    }

    $ch = preg_replace('/[^a-zA-Z0-9_-]/', '', (string)$msg['ch']);
    if ($ch === '' || strlen($ch) > 48) {
        http_response_code(400);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(['ok' => false, 'err' => 'bad_channel']);
        exit;
    }
    $file = $cfg['spool_dir'] . DIRECTORY_SEPARATOR . $ch . '.q';

    nl_clean_response_headers();
    header('Content-Type: application/json; charset=utf-8');
    header('X-Content-Type-Options: nosniff');

    if ($msg['op'] === 'push') {
        $data = base64_decode((string)($msg['d'] ?? ''), true);
        if ($data === false || strlen($data) > $cfg['max_chunk']) {
            http_response_code(413);
            echo json_encode(['ok' => false, 'err' => 'chunk_too_large']);
            exit;
        }
        @file_put_contents($file, json_encode(['t' => time(), 'd' => base64_encode($data)]) . "\n", FILE_APPEND | LOCK_EX);
        echo json_encode(['ok' => true, 'n' => strlen($data)]);
        exit;
    }

    if ($msg['op'] === 'pop') {
        $items = [];
        if (is_file($file)) {
            $fp = @fopen($file, 'c+');
            if ($fp && flock($fp, LOCK_EX)) {
                $content = stream_get_contents($fp);
                ftruncate($fp, 0);
                fflush($fp);
                flock($fp, LOCK_UN);
                fclose($fp);
                if (is_string($content) && $content !== '') {
                    foreach (explode("\n", trim($content)) as $line) {
                        $row = json_decode($line, true);
                        if (is_array($row) && isset($row['d'])) {
                            $items[] = $row['d'];
                        }
                    }
                }
            }
        }
        echo json_encode(['ok' => true, 'items' => $items]);
        exit;
    }

    nl_send_decoy_and_exit($cfg['decoy_mode']);
}

// ---------------------------------------------------------------------------
// Socket-Holder Engine (In-Memory Multiplexing, ARQ, Mailbox & IPC Loop)
// ---------------------------------------------------------------------------

class NLHolderEngine {
    public array $cfg;
    public array $keys;
    /** @var array<string, float> replayKey => expiresAt */
    public array $replay = [];
    /** @var array<string, array> hex(sessionID) => sessionState */
    public array $sessions = [];
    /** @var array<int, array> resourceId => ['sid_hex' => string, 'stream_id' => int, 'type' => 'tcp'|'udp'] */
    public array $sockIndex = [];
    /** @var list<string> v2 mailbox payloads for Push/Pop compatibility */
    public array $mailbox = [];
    public int $globalSockets = 0;
    public int $outboxMaxBytes = NL_OUTBOX_MAX_BYTES;
    public int $outboxMaxFrames = NL_OUTBOX_MAX_FRAMES;
    public int $reorderMaxBytes = NL_MAX_REORDER_BYTES;
    public int $reorderMaxFrames = NL_MAX_REORDER_FRAMES;
    public float $lastActivity;
    public float $lastSweep;
    public bool $shouldShutdown = false;
    private int $replayJsonMtime = 0;

    public function __construct(array $cfg, array $keys) {
        $this->cfg          = $cfg;
        $this->keys         = $keys;
        $now                = microtime(true);
        $this->lastActivity = $now;
        $this->lastSweep    = $now;

        $memLimit = nl_parse_ini_bytes((string)ini_get('memory_limit'));
        if ($memLimit > 0 && $memLimit <= 48 * 1024 * 1024) {
            $this->outboxMaxBytes   = 524288;  // 512 KiB
            $this->outboxMaxFrames  = 512;
            $this->reorderMaxBytes  = 1048576; // 1 MiB
            $this->reorderMaxFrames = 128;
        }

        $spoolDir = (string)($cfg['spool_dir'] ?? '');
        if ($spoolDir !== '') {
            nl_ensure_dir($spoolDir);
            $paths = nl_replay_paths($spoolDir);
            if (@is_file($paths['json'])) {
                $this->replayJsonMtime = (int)(@filemtime($paths['json']) ?: 0);
            }
            $this->replay = nl_replay_load($spoolDir, (int)$now);
        }
    }

    public function hasActiveSockets(): bool {
        return $this->globalSockets > 0 || count($this->sockIndex) > 0;
    }

    public function hasActiveStreams(): bool {
        foreach ($this->sessions as $sess) {
            if (count($sess['streams']) > 0) {
                return true;
            }
        }
        return false;
    }

    public function flushReplayCache(?int $nowSec = null): void {
        $spoolDir = (string)($this->cfg['spool_dir'] ?? '');
        if ($spoolDir === '') {
            return;
        }
        $now = $nowSec ?? time();
        nl_ensure_dir($spoolDir);
        $paths = nl_replay_paths($spoolDir);
        $fp = @fopen($paths['json'], 'c+');
        if (!$fp) {
            return;
        }
        if (!@flock($fp, LOCK_EX)) {
            @fclose($fp);
            return;
        }
        $raw = @stream_get_contents($fp);
        $diskMap = [];
        if (is_string($raw) && $raw !== '') {
            $dec = json_decode($raw, true);
            if (is_array($dec)) {
                $diskMap = $dec;
            }
        }
        nl_replay_read_wal_into($paths['wal'], $diskMap, $now);
        foreach ($this->replay as $k => $exp) {
            if ($now < (int)$exp) {
                $diskMap[(string)$k] = (int)$exp;
            }
        }
        foreach ($diskMap as $k => $exp) {
            if ($now >= (int)$exp) {
                unset($diskMap[$k]);
            }
        }
        asort($diskMap, SORT_NUMERIC);
        while (count($diskMap) > NL_REPLAY_MAX_ENTRIES) {
            $firstKey = array_key_first($diskMap);
            if ($firstKey === null) {
                break;
            }
            unset($diskMap[$firstKey]);
        }
        $this->replay = $diskMap;
        @ftruncate($fp, 0);
        @rewind($fp);
        @fwrite($fp, (string)json_encode($diskMap));
        @fflush($fp);
        if (@is_file($paths['wal'])) {
            @file_put_contents($paths['wal'], '', LOCK_EX);
        }
        @flock($fp, LOCK_UN);
        @fclose($fp);
        clearstatcache(true, $paths['json']);
        $this->replayJsonMtime = (int)(@filemtime($paths['json']) ?: 0);
    }

    public function checkAndAddReplay(string $replayKey, int $now): bool {
        $spoolDir = (string)($this->cfg['spool_dir'] ?? '');
        $paths = $spoolDir !== '' ? nl_replay_paths($spoolDir) : null;
        if ($paths !== null && @is_file($paths['json'])) {
            clearstatcache(true, $paths['json']);
            $mtime = (int)(@filemtime($paths['json']) ?: 0);
            if ($mtime > $this->replayJsonMtime) {
                $this->replayJsonMtime = $mtime;
                foreach (nl_replay_load($spoolDir, $now) as $k => $exp) {
                    if (!isset($this->replay[$k]) || $exp > $this->replay[$k]) {
                        $this->replay[$k] = $exp;
                    }
                }
                asort($this->replay, SORT_NUMERIC);
            }
        }

        // Prune expired from front (insertion order)
        foreach ($this->replay as $k => $exp) {
            if ($now >= $exp) {
                unset($this->replay[$k]);
            } else {
                break;
            }
        }
        if (isset($this->replay[$replayKey])) {
            return false;
        }
        while (count($this->replay) >= NL_REPLAY_MAX_ENTRIES) {
            $firstKey = array_key_first($this->replay);
            if ($firstKey === null) {
                break;
            }
            unset($this->replay[$firstKey]);
        }
        $expAt = $now + NL_REPLAY_TTL;
        $this->replay[$replayKey] = $expAt;
        if ($paths !== null) {
            @file_put_contents($paths['wal'], $replayKey . ':' . $expAt . "\n", FILE_APPEND | LOCK_EX);
            clearstatcache(true, $paths['wal']);
            if ((int)(@filesize($paths['wal']) ?: 0) > 131072) {
                $this->flushReplayCache($now);
            }
        }
        return true;
    }

    private function &getOrCreateSession(string $sidBin, float $now): array {
        $hex = bin2hex($sidBin);
        if (!isset($this->sessions[$hex])) {
            $this->sessions[$hex] = [
                'id_bin'          => $sidBin,
                'id_hex'          => $hex,
                'last_seen'       => $now,
                'rx_ack_seq'      => 0,
                'rx_ooo'          => [],
                'rx_ooo_bytes'    => 0,
                'tx_next_seq'     => 1,
                'tx_unacked'      => [],
                'tx_unacked_bytes'=> 0,
                'tx_highest_sack' => 0,
                'ctrl_outbox'     => [],
                'dgram_outbox'    => [],
                'streams'         => [],
                'closed_streams'  => [],
                'dgrams'          => [],
            ];
        } else {
            $this->sessions[$hex]['last_seen'] = $now;
        }
        return $this->sessions[$hex];
    }

    private function enqueueReliable(array &$sess, int $flags, int $streamID, string $payload): void {
        if (
            count($sess['tx_unacked']) >= $this->outboxMaxFrames ||
            ($sess['tx_unacked_bytes'] + strlen($payload)) > $this->outboxMaxBytes
        ) {
            // Bounded outbox cap reached; drop oldest or skip to avoid OOM
            return;
        }
        $seq = $sess['tx_next_seq'];
        $sess['tx_next_seq']++;
        $sess['tx_unacked'][$seq] = [
            'frame' => [
                'flags'     => $flags,
                'stream_id' => $streamID,
                'seq'       => $seq,
                'payload'   => $payload,
            ],
            'sent_at'     => 0.0,
            'retransmits' => 0,
        ];
        $sess['tx_unacked_bytes'] += strlen($payload);
    }

    private function applyAck(array &$sess, int $ackSeq, int $sackBitmap): void {
        foreach ($sess['tx_unacked'] as $seq => $ent) {
            if ($seq <= $ackSeq) {
                $sess['tx_unacked_bytes'] -= strlen($ent['frame']['payload']);
                unset($sess['tx_unacked'][$seq]);
            }
        }
        for ($i = 0; $i < 32; $i++) {
            if (($sackBitmap & (1 << $i)) !== 0) {
                $sackedSeq = $ackSeq + 1 + $i;
                if (isset($sess['tx_unacked'][$sackedSeq])) {
                    $sess['tx_unacked_bytes'] -= strlen($sess['tx_unacked'][$sackedSeq]['frame']['payload']);
                    unset($sess['tx_unacked'][$sackedSeq]);
                }
                if ($sackedSeq > $sess['tx_highest_sack']) {
                    $sess['tx_highest_sack'] = $sackedSeq;
                }
            }
        }
        if ($sess['tx_unacked_bytes'] < 0) {
            $sess['tx_unacked_bytes'] = 0;
        }
    }

    private function receiveReliable(array &$sess, array $frame): array {
        $seq = (int)$frame['seq'];
        if ($seq <= 0) {
            return [$frame];
        }
        if ($seq <= $sess['rx_ack_seq']) {
            return [];
        }
        if ($seq === $sess['rx_ack_seq'] + 1) {
            $out = [$frame];
            $sess['rx_ack_seq']++;
            while (isset($sess['rx_ooo'][$sess['rx_ack_seq'] + 1])) {
                $nextSeq = $sess['rx_ack_seq'] + 1;
                $next = $sess['rx_ooo'][$nextSeq];
                unset($sess['rx_ooo'][$nextSeq]);
                $sess['rx_ooo_bytes'] -= strlen($next['payload']);
                if ($sess['rx_ooo_bytes'] < 0) {
                    $sess['rx_ooo_bytes'] = 0;
                }
                $out[] = $next;
                $sess['rx_ack_seq']++;
            }
            return $out;
        }
        if (isset($sess['rx_ooo'][$seq])) {
            return [];
        }
        if ($seq > $sess['rx_ack_seq'] + $this->reorderMaxFrames) {
            return [];
        }
        if (
            count($sess['rx_ooo']) >= $this->reorderMaxFrames ||
            ($sess['rx_ooo_bytes'] + strlen($frame['payload'])) > $this->reorderMaxBytes
        ) {
            return [];
        }
        $sess['rx_ooo'][$seq] = $frame;
        $sess['rx_ooo_bytes'] += strlen($frame['payload']);
        return [];
    }

    private function ackState(array $sess): array {
        $ackSeq = (int)$sess['rx_ack_seq'];
        $bitmap = 0;
        for ($i = 0; $i < 32; $i++) {
            if (isset($sess['rx_ooo'][$ackSeq + 1 + $i])) {
                $bitmap |= (1 << $i);
            }
        }
        return [$ackSeq, $bitmap];
    }

    private function closeStreamSocket(array &$sess, int $streamID, bool $emitClose = false, int $reason = NL_CLOSE_EOF, string $msg = ''): void {
        if (isset($sess['streams'][$streamID])) {
            $st = $sess['streams'][$streamID];
            if (is_resource($st['sock'])) {
                unset($this->sockIndex[(int)$st['sock']]);
                @fclose($st['sock']);
                $this->globalSockets = max(0, $this->globalSockets - 1);
            }
            unset($sess['streams'][$streamID]);
        }
        $sess['closed_streams'][$streamID] = true;
        if (count($sess['closed_streams']) > 1024) {
            $first = array_key_first($sess['closed_streams']);
            if ($first !== null) {
                unset($sess['closed_streams'][$first]);
            }
        }
        if ($emitClose) {
            $this->enqueueReliable($sess, NL_FLAG_CLOSE_STREAM, $streamID, nl_encode_close_stream($reason, $msg));
        }
    }

    private function handleOrderedFrame(array &$sess, array $f, float $now): void {
        $flags    = (int)$f['flags'];
        $streamID = (int)$f['stream_id'];
        $payload  = (string)$f['payload'];

        if (($flags & NL_FLAG_OPEN_STREAM) !== 0) {
            $op = nl_decode_open_stream($payload);
            if ($op === null) {
                $this->enqueueReliable($sess, NL_FLAG_CLOSE_STREAM, $streamID, nl_encode_close_stream(NL_CLOSE_RESET, 'malformed open_stream'));
                $sess['closed_streams'][$streamID] = true;
                return;
            }
            if ($op['net_type'] === NL_NET_UDP) {
                // UDP over stream fallback
                $res = nl_ssrf_resolve_target($op['host'], $op['port'], $this->cfg['allow_loopback_test']);
                if (!$res['ok']) {
                    $this->enqueueReliable($sess, NL_FLAG_CLOSE_STREAM, $streamID, nl_encode_close_stream($res['reason'], $res['msg']));
                    $sess['closed_streams'][$streamID] = true;
                    return;
                }
                if (count($sess['streams']) >= $this->cfg['max_sockets'] || $this->globalSockets >= $this->cfg['max_global_sockets']) {
                    $this->enqueueReliable($sess, NL_FLAG_CLOSE_STREAM, $streamID, nl_encode_close_stream(NL_CLOSE_QUOTA_EXCEEDED, 'socket limit'));
                    $sess['closed_streams'][$streamID] = true;
                    return;
                }
                $errno = 0;
                $errstr = '';
                $sock = @stream_socket_client('udp://' . $res['dial_host'] . ':' . $op['port'], $errno, $errstr, 2);
                if (!is_resource($sock)) {
                    $this->enqueueReliable($sess, NL_FLAG_CLOSE_STREAM, $streamID, nl_encode_close_stream(NL_CLOSE_CONNECT_FAIL, $errstr ?: 'udp open failed'));
                    $sess['closed_streams'][$streamID] = true;
                    return;
                }
                stream_set_blocking($sock, false);
                $this->globalSockets++;
                $this->sockIndex[(int)$sock] = ['sid_hex' => $sess['id_hex'], 'stream_id' => $streamID, 'type' => 'tcp'];
                $sess['streams'][$streamID] = [
                    'sock'        => $sock,
                    'connecting'  => false,
                    'started_at'  => $now,
                    'write_buf'   => $op['initial_data'],
                    'write_eof'   => false,
                    'shut_wr'     => false,
                    'is_udp'      => true,
                ];
                return;
            }

            // TCP stream
            $res = nl_ssrf_resolve_target($op['host'], $op['port'], $this->cfg['allow_loopback_test']);
            if (!$res['ok']) {
                $this->enqueueReliable($sess, NL_FLAG_CLOSE_STREAM, $streamID, nl_encode_close_stream($res['reason'], $res['msg']));
                $sess['closed_streams'][$streamID] = true;
                return;
            }
            if (count($sess['streams']) >= $this->cfg['max_sockets'] || $this->globalSockets >= $this->cfg['max_global_sockets']) {
                $this->enqueueReliable($sess, NL_FLAG_CLOSE_STREAM, $streamID, nl_encode_close_stream(NL_CLOSE_QUOTA_EXCEEDED, 'socket limit'));
                $sess['closed_streams'][$streamID] = true;
                return;
            }
            $errno = 0;
            $errstr = '';
            $sock = @stream_socket_client(
                'tcp://' . $res['dial_host'] . ':' . $op['port'],
                $errno,
                $errstr,
                5,
                STREAM_CLIENT_CONNECT | STREAM_CLIENT_ASYNC_CONNECT
            );
            if (!is_resource($sock)) {
                $this->enqueueReliable($sess, NL_FLAG_CLOSE_STREAM, $streamID, nl_encode_close_stream(NL_CLOSE_CONNECT_FAIL, $errstr ?: 'connect failed'));
                $sess['closed_streams'][$streamID] = true;
                return;
            }
            stream_set_blocking($sock, false);
            $this->globalSockets++;
            $this->sockIndex[(int)$sock] = ['sid_hex' => $sess['id_hex'], 'stream_id' => $streamID, 'type' => 'tcp'];
            $sess['streams'][$streamID] = [
                'sock'       => $sock,
                'connecting' => true,
                'started_at' => $now,
                'write_buf'  => $op['initial_data'],
                'write_eof'  => false,
                'shut_wr'    => false,
                'is_udp'     => false,
            ];
            return;
        }

        if (($flags & NL_FLAG_DATA) !== 0) {
            if (isset($sess['streams'][$streamID])) {
                if ($payload !== '') {
                    $sess['streams'][$streamID]['write_buf'] .= $payload;
                }
                return;
            }
            if (isset($sess['closed_streams'][$streamID])) {
                return;
            }
            // No OPEN_STREAM seen on stream 1 -> v2 Mailbox Push mode
            if ($streamID === 1 && $payload !== '' && count($this->mailbox) < 1024) {
                $this->mailbox[] = $payload;
            }
            return;
        }

        if (($flags & NL_FLAG_CLOSE_STREAM) !== 0) {
            if (isset($sess['streams'][$streamID])) {
                $sess['streams'][$streamID]['write_eof'] = true;
                if ($sess['streams'][$streamID]['write_buf'] === '' && !$sess['streams'][$streamID]['connecting']) {
                    @stream_socket_shutdown($sess['streams'][$streamID]['sock'], STREAM_SHUT_WR);
                    $sess['streams'][$streamID]['shut_wr'] = true;
                }
            }
            return;
        }
    }

    private function handleUnreliableFrame(array &$sess, array $f, float $now): void {
        $flags    = (int)$f['flags'];
        $streamID = (int)$f['stream_id'];
        $payload  = (string)$f['payload'];

        if (($flags & NL_FLAG_CTRL) !== 0) {
            $ctrl = nl_decode_ctrl($payload);
            if ($ctrl !== null && $ctrl['op'] === NL_CTRL_PING) {
                $sess['ctrl_outbox'][] = [
                    'flags'     => NL_FLAG_CTRL,
                    'stream_id' => 0,
                    'seq'       => 0,
                    'payload'   => nl_encode_ctrl(NL_CTRL_PONG, $ctrl['body']),
                ];
            }
            return;
        }

        if (($flags & NL_FLAG_DATAGRAM) !== 0) {
            $dg = nl_decode_datagram($payload);
            if ($dg === null) {
                return;
            }
            $res = nl_ssrf_resolve_target($dg['host'], $dg['port'], $this->cfg['allow_loopback_test']);
            if (!$res['ok']) {
                return;
            }
            $key = $streamID . ':' . $res['dial_host'] . ':' . $dg['port'];
            if (!isset($sess['dgrams'][$key])) {
                if ((count($sess['streams']) + count($sess['dgrams'])) >= $this->cfg['max_sockets'] || $this->globalSockets >= $this->cfg['max_global_sockets']) {
                    return;
                }
                $errno = 0;
                $errstr = '';
                $sock = @stream_socket_client('udp://' . $res['dial_host'] . ':' . $dg['port'], $errno, $errstr, 2);
                if (!is_resource($sock)) {
                    return;
                }
                stream_set_blocking($sock, false);
                $this->globalSockets++;
                $this->sockIndex[(int)$sock] = ['sid_hex' => $sess['id_hex'], 'stream_id' => $streamID, 'dgram_key' => $key, 'type' => 'udp'];
                $sess['dgrams'][$key] = [
                    'sock'       => $sock,
                    'stream_id'  => $streamID,
                    'host'       => $dg['host'],
                    'port'       => $dg['port'],
                    'last_used'  => $now,
                ];
            } else {
                $sess['dgrams'][$key]['last_used'] = $now;
            }
            @fwrite($sess['dgrams'][$key]['sock'], $dg['data']);
        }
    }

    public function pumpSockets(float $timeoutSec, bool $sleepIfEmpty = true): void {
        $now = microtime(true);
        $read  = [];
        $write = [];
        $except = [];

        foreach ($this->sessions as $sidHex => &$sess) {
            $canReadMore = count($sess['tx_unacked']) < $this->outboxMaxFrames && $sess['tx_unacked_bytes'] < $this->outboxMaxBytes;
            foreach ($sess['streams'] as $streamID => &$st) {
                $sock = $st['sock'];
                if (!is_resource($sock)) {
                    $this->closeStreamSocket($sess, (int)$streamID, true, NL_CLOSE_EOF);
                    continue;
                }
                if ($st['connecting']) {
                    if (($now - $st['started_at']) > 8.0) {
                        $this->closeStreamSocket($sess, (int)$streamID, true, NL_CLOSE_CONNECT_FAIL, 'connect timeout');
                        continue;
                    }
                    $write[]  = $sock;
                    $except[] = $sock;
                    continue;
                }
                if ($canReadMore) {
                    $read[] = $sock;
                }
                if ($st['write_buf'] !== '') {
                    $write[] = $sock;
                }
            }
            unset($st);

            foreach ($sess['dgrams'] as $dKey => &$dg) {
                if (($now - $dg['last_used']) > 60.0 || !is_resource($dg['sock'])) {
                    if (is_resource($dg['sock'])) {
                        unset($this->sockIndex[(int)$dg['sock']]);
                        @fclose($dg['sock']);
                        $this->globalSockets = max(0, $this->globalSockets - 1);
                    }
                    unset($sess['dgrams'][$dKey]);
                    continue;
                }
                $read[] = $dg['sock'];
            }
            unset($dg);
        }
        unset($sess);

        if (count($read) === 0 && count($write) === 0 && count($except) === 0) {
            if ($sleepIfEmpty && $timeoutSec > 0) {
                usleep((int)min(50000, max(1000, $timeoutSec * 1000000)));
            }
            return;
        }

        $sec  = (int)floor($timeoutSec);
        $usec = (int)(($timeoutSec - $sec) * 1000000);
        $r = count($read) > 0 ? $read : null;
        $w = count($write) > 0 ? $write : null;
        $x = count($except) > 0 ? $except : null;

        $n = @stream_select($r, $w, $x, $sec, $usec);
        if ($n === false || $n === 0) {
            return;
        }

        $maxReadChunk = min(16384, max(512, $this->cfg['max_chunk'] - 160));

        // 1. Handle async connect failures in $except
        if (is_array($x)) {
            foreach ($x as $sock) {
                $id = (int)$sock;
                if (!isset($this->sockIndex[$id])) {
                    continue;
                }
                $meta = $this->sockIndex[$id];
                if ($meta['type'] === 'tcp' && isset($this->sessions[$meta['sid_hex']]['streams'][$meta['stream_id']])) {
                    $sess = &$this->sessions[$meta['sid_hex']];
                    $this->closeStreamSocket($sess, (int)$meta['stream_id'], true, NL_CLOSE_CONNECT_FAIL, 'connection refused');
                }
            }
        }

        // 2. Handle writable sockets (connect completion + buffered writes)
        if (is_array($w)) {
            foreach ($w as $sock) {
                $id = (int)$sock;
                if (!isset($this->sockIndex[$id])) {
                    continue;
                }
                $meta = $this->sockIndex[$id];
                $sidHex = $meta['sid_hex'];
                $streamID = (int)$meta['stream_id'];
                if (!isset($this->sessions[$sidHex]['streams'][$streamID])) {
                    continue;
                }
                $sess = &$this->sessions[$sidHex];
                $st = &$sess['streams'][$streamID];

                if ($st['connecting']) {
                    $peer = @stream_socket_get_name($sock, true);
                    if ($peer === false) {
                        $this->closeStreamSocket($sess, $streamID, true, NL_CLOSE_CONNECT_FAIL, 'connect failed');
                        continue;
                    }
                    $st['connecting'] = false;
                }

                if ($st['write_buf'] !== '') {
                    $written = @fwrite($sock, $st['write_buf']);
                    if ($written === false) {
                        $this->closeStreamSocket($sess, $streamID, true, NL_CLOSE_RESET, 'write error');
                        continue;
                    }
                    if ($written > 0) {
                        $st['write_buf'] = substr($st['write_buf'], $written);
                    }
                }

                if ($st['write_buf'] === '' && $st['write_eof'] && !$st['shut_wr']) {
                    @stream_socket_shutdown($sock, STREAM_SHUT_WR);
                    $st['shut_wr'] = true;
                }
            }
        }

        // 3. Handle readable sockets (TCP data/EOF & UDP datagram replies)
        if (is_array($r)) {
            foreach ($r as $sock) {
                $id = (int)$sock;
                if (!isset($this->sockIndex[$id])) {
                    continue;
                }
                $meta = $this->sockIndex[$id];
                $sidHex = $meta['sid_hex'];
                if (!isset($this->sessions[$sidHex])) {
                    continue;
                }
                $sess = &$this->sessions[$sidHex];

                if ($meta['type'] === 'udp') {
                    $dKey = $meta['dgram_key'];
                    if (!isset($sess['dgrams'][$dKey])) {
                        continue;
                    }
                    $dg = &$sess['dgrams'][$dKey];
                    $data = @fread($sock, 65535);
                    if ($data !== false && $data !== '') {
                        $enc = nl_encode_datagram(NL_NET_UDP, $dg['host'], (int)$dg['port'], $data);
                        if ($enc !== null && count($sess['dgram_outbox']) < 256) {
                            $sess['dgram_outbox'][] = [
                                'flags'     => NL_FLAG_DATAGRAM,
                                'stream_id' => (int)$dg['stream_id'],
                                'seq'       => 0,
                                'payload'   => $enc,
                            ];
                        }
                    }
                    continue;
                }

                $streamID = (int)$meta['stream_id'];
                if (!isset($sess['streams'][$streamID])) {
                    continue;
                }
                $chunk = @fread($sock, $maxReadChunk);
                if ($chunk !== false && $chunk !== '') {
                    $this->enqueueReliable($sess, NL_FLAG_DATA, $streamID, $chunk);
                } elseif ($chunk === false || @feof($sock)) {
                    $this->closeStreamSocket($sess, $streamID, true, NL_CLOSE_EOF);
                }
            }
        }
    }

    public function sweepIdleSessions(float $now): void {
        if (($now - $this->lastSweep) < NL_SPOOL_SWEEP_INTERVAL) {
            return;
        }
        $this->lastSweep = $now;
        foreach ($this->sessions as $sidHex => &$sess) {
            if (($now - $sess['last_seen']) > NL_SESSION_IDLE_TTL) {
                foreach (array_keys($sess['streams']) as $streamID) {
                    $this->closeStreamSocket($sess, (int)$streamID, false);
                }
                foreach ($sess['dgrams'] as $dKey => $dg) {
                    if (is_resource($dg['sock'])) {
                        unset($this->sockIndex[(int)$dg['sock']]);
                        @fclose($dg['sock']);
                        $this->globalSockets = max(0, $this->globalSockets - 1);
                    }
                }
                unset($this->sessions[$sidHex]);
            }
        }
        unset($sess);
    }

    private function popSendBatch(array &$sess, float $now, int $maxPayloadBytes): array {
        if (count($sess['tx_unacked']) === 0) {
            return [];
        }
        ksort($sess['tx_unacked'], SORT_NUMERIC);
        $out = [];
        $used = 0;
        foreach ($sess['tx_unacked'] as $seq => &$ent) {
            if (count($out) >= NL_MAX_FRAMES_PER_BATCH) {
                break;
            }
            $sentAt = (float)$ent['sent_at'];
            $due = ($sentAt === 0.0)
                || (($now - $sentAt) >= NL_ARQ_RTO_SEC)
                || ($seq < $sess['tx_highest_sack'] && ($now - $sentAt) >= (NL_ARQ_RTO_SEC / 3.0));
            if (!$due) {
                continue;
            }
            $cost = NL_FRAME_HDR_LEN + strlen($ent['frame']['payload']);
            if (count($out) > 0 && $maxPayloadBytes > 0 && ($used + $cost) > $maxPayloadBytes) {
                break;
            }
            $ent['sent_at'] = $now;
            $ent['retransmits']++;
            $out[] = $ent['frame'];
            $used += $cost;
        }
        unset($ent);
        return $out;
    }

    public function handleTurn(string $rawBatch, string $replayKey, int $nowSec): array {
        $now = microtime(true);
        $this->lastActivity = $now;

        if (!$this->checkAndAddReplay($replayKey, $nowSec)) {
            return ['ok' => false, 'replay' => true];
        }

        $batch = nl_decode_batch($rawBatch);
        if ($batch === null) {
            return ['ok' => false, 'bad_batch' => true];
        }

        $sidBin = $batch['session_id'];
        $sidHex = bin2hex($sidBin);
        $existed = isset($this->sessions[$sidHex]);
        if (!$existed) {
            $hasReliableGt1 = false;
            $hasSeq1 = false;
            foreach ($batch['frames'] as $f) {
                if (nl_is_reliable_flag((int)$f['flags']) && (int)$f['seq'] > 0) {
                    if ((int)$f['seq'] === 1) {
                        $hasSeq1 = true;
                    } elseif ((int)$f['seq'] > 1) {
                        $hasReliableGt1 = true;
                    }
                }
            }
            if ((int)$batch['ack_seq'] > 0 || ($hasReliableGt1 && !$hasSeq1)) {
                $maxPlain = max(256, $this->cfg['max_chunk'] - NL_PREFIX_SIZE - NL_GCM_TAG_SIZE);
                $resetFrames = [[
                    'flags'     => NL_FLAG_CTRL,
                    'stream_id' => 0,
                    'seq'       => 0,
                    'payload'   => nl_encode_ctrl(NL_CTRL_CLOSE_ERR, 'session_reset'),
                ]];
                $respBatch = nl_encode_batch($sidBin, 0, 0, $resetFrames, $maxPlain);
                if ($respBatch === null) {
                    return ['ok' => false, 'encode_err' => true];
                }
                return ['ok' => true, 'batch_b64' => base64_encode($respBatch), 'session_reset' => true];
            }
        }

        $sess = &$this->getOrCreateSession($sidBin, $now);
        $this->applyAck($sess, (int)$batch['ack_seq'], (int)$batch['sack_bitmap']);

        $hadAction = false;
        foreach ($batch['frames'] as $f) {
            $flags = (int)$f['flags'];
            if (($flags & NL_FLAG_ACK_ONLY) !== 0) {
                continue;
            }
            $hadAction = true;
            if (nl_is_reliable_flag($flags) && (int)$f['seq'] > 0) {
                foreach ($this->receiveReliable($sess, $f) as $inOrd) {
                    $this->handleOrderedFrame($sess, $inOrd, $now);
                }
            } else {
                $this->handleUnreliableFrame($sess, $f, $now);
            }
        }

        // Drain v2 mailbox into StreamID 1 when session has no active VPN streams
        if (count($sess['streams']) === 0 && count($this->mailbox) > 0) {
            while (count($this->mailbox) > 0 && count($sess['tx_unacked']) < $this->outboxMaxFrames) {
                $item = array_shift($this->mailbox);
                $this->enqueueReliable($sess, NL_FLAG_DATA, 1, $item);
            }
        }

        // Brief non-blocking/short pump so fast connect/echo/HTTP/DNS replies return in same RTT
        $hasActiveWork = count($sess['streams']) > 0 || count($sess['dgrams']) > 0;
        if ($hasActiveWork) {
            $pumpBudget = ($hadAction && count($sess['tx_unacked']) === 0 && count($sess['dgram_outbox']) === 0) ? 0.015 : 0.002;
            $this->pumpSockets($pumpBudget, true);
            if ($hadAction && count($sess['tx_unacked']) === 0 && count($sess['dgram_outbox']) === 0) {
                // One extra quick poll if socket just finished async connect on the first pump
                $this->pumpSockets(0.010, true);
            }
        }

        $maxPlain = max(256, $this->cfg['max_chunk'] - NL_PREFIX_SIZE - NL_GCM_TAG_SIZE);
        $maxPayload = max(128, $maxPlain - NL_BATCH_HDR_LEN - 2 - 16);

        $outFrames = $this->popSendBatch($sess, microtime(true), $maxPayload);
        while (count($sess['ctrl_outbox']) > 0 && count($outFrames) < NL_MAX_FRAMES_PER_BATCH) {
            $outFrames[] = array_shift($sess['ctrl_outbox']);
        }
        while (count($sess['dgram_outbox']) > 0 && count($outFrames) < NL_MAX_FRAMES_PER_BATCH) {
            $outFrames[] = array_shift($sess['dgram_outbox']);
        }
        if (count($outFrames) === 0) {
            $outFrames[] = [
                'flags'     => NL_FLAG_ACK_ONLY,
                'stream_id' => 0,
                'seq'       => 0,
                'payload'   => '',
            ];
        }

        [$ackSeq, $sackBitmap] = $this->ackState($sess);
        $respBatch = nl_encode_batch($sess['id_bin'], $ackSeq, $sackBitmap, $outFrames, $maxPlain);
        if ($respBatch === null) {
            return ['ok' => false, 'encode_err' => true];
        }

        $this->sweepIdleSessions(microtime(true));
        return ['ok' => true, 'batch_b64' => base64_encode($respBatch)];
    }

    public function retire(): void {
        $this->shouldShutdown = true;
        $this->flushReplayCache();
        foreach ($this->sessions as $sidHex => &$sess) {
            foreach (array_keys($sess['streams']) as $streamID) {
                $this->closeStreamSocket($sess, (int)$streamID, false);
            }
            foreach ($sess['dgrams'] as $dg) {
                if (is_resource($dg['sock'])) {
                    @fclose($dg['sock']);
                }
            }
        }
        unset($sess);
        $this->sessions = [];
        $this->sockIndex = [];
        $this->globalSockets = 0;
    }

    public function shutdownAll(): void {
        $this->shouldShutdown = true;
        $this->flushReplayCache();
        foreach ($this->sessions as $sidHex => &$sess) {
            foreach (array_keys($sess['streams']) as $streamID) {
                $this->closeStreamSocket($sess, (int)$streamID, false);
            }
            foreach ($sess['dgrams'] as $dg) {
                if (is_resource($dg['sock'])) {
                    @fclose($dg['sock']);
                }
            }
        }
        unset($sess);
        $this->sessions = [];
        $this->sockIndex = [];
        $this->globalSockets = 0;
    }
}

// ---------------------------------------------------------------------------
// Socket-Holder IPC Server & Client
// ---------------------------------------------------------------------------

function nl_holder_paths(string $spoolDir): array {
    return [
        'lock' => $spoolDir . DIRECTORY_SEPARATOR . 'holder.lock',
        'addr' => $spoolDir . DIRECTORY_SEPARATOR . 'holder.addr',
        'sock' => $spoolDir . DIRECTORY_SEPARATOR . 'holder.sock',
    ];
}

function nl_ipc_sign(string $tokenHex, string $op, string $payloadJson, int $ts): string {
    return hash_hmac('sha256', $op . '|' . $ts . '|' . $payloadJson, hex2bin($tokenHex) ?: $tokenHex);
}

function nl_ipc_bind_server(string $spoolDir): array {
    nl_ensure_dir($spoolDir);
    $paths = nl_holder_paths($spoolDir);
    $token = bin2hex(random_bytes(32));

    $srv = false;
    $bindAddr = '';
    if (DIRECTORY_SEPARATOR === '/' && strlen($paths['sock']) < 96) {
        @unlink($paths['sock']);
        $errno = 0;
        $errstr = '';
        $srv = @stream_socket_server('unix://' . $paths['sock'], $errno, $errstr);
        if (is_resource($srv)) {
            @chmod($paths['sock'], 0600);
            $bindAddr = 'unix://' . $paths['sock'];
        }
    }
    if (!is_resource($srv)) {
        $errno = 0;
        $errstr = '';
        $srv = @stream_socket_server('tcp://127.0.0.1:0', $errno, $errstr);
        if (!is_resource($srv)) {
            throw new RuntimeException("holder bind failed: $errstr ($errno)");
        }
        $localName = stream_socket_get_name($srv, false);
        $bindAddr = 'tcp://' . $localName;
    }

    stream_set_blocking($srv, false);
    $meta = [
        'addr'  => $bindAddr,
        'token' => $token,
        'pid'   => getmypid(),
    ];
    nl_atomic_write($paths['addr'], (string)json_encode($meta));
    return ['server' => $srv, 'token' => $token, 'addr_file' => $paths['addr'], 'sock_file' => $paths['sock']];
}

function nl_ipc_read_meta(string $spoolDir): ?array {
    $paths = nl_holder_paths($spoolDir);
    if (!is_file($paths['addr'])) {
        return null;
    }
    $raw = @file_get_contents($paths['addr']);
    if (!is_string($raw) || $raw === '') {
        return null;
    }
    $meta = json_decode($raw, true);
    if (!is_array($meta) || empty($meta['addr']) || empty($meta['token'])) {
        return null;
    }
    return $meta;
}

function nl_ipc_unlink_if_matches_files(string $addrFile, string $sockFile, string $expectedToken): void {
    if ($addrFile === '' || !is_file($addrFile)) {
        return;
    }
    $raw = @file_get_contents($addrFile);
    if (!is_string($raw) || $raw === '') {
        return;
    }
    $meta = json_decode($raw, true);
    if (!is_array($meta) || !isset($meta['token']) || !hash_equals((string)$meta['token'], $expectedToken)) {
        return;
    }
    @unlink($addrFile);
    if ($sockFile !== '' && is_file($sockFile)) {
        @unlink($sockFile);
    }
}

function nl_ipc_unlink_if_matches_meta(string $spoolDir, array $meta): void {
    if ($spoolDir === '' || empty($meta['token'])) {
        return;
    }
    $paths = nl_holder_paths($spoolDir);
    nl_ipc_unlink_if_matches_files($paths['addr'], $paths['sock'], (string)$meta['token']);
}

function nl_ipc_call(array $meta, string $op, array $data = [], float $timeoutSec = 2.0, string $spoolDir = '', bool $unlinkOnFail = false): ?array {
    $ts = time();
    $payloadJson = (string)json_encode($data, JSON_UNESCAPED_SLASHES);
    $mac = nl_ipc_sign((string)$meta['token'], $op, $payloadJson, $ts);
    $reqLine = json_encode([
        'op'   => $op,
        'ts'   => $ts,
        'data' => $payloadJson,
        'mac'  => $mac,
    ], JSON_UNESCAPED_SLASHES) . "\n";

    $addr = (string)$meta['addr'];
    $usePersistent = ($op !== 'SHUTDOWN') && str_starts_with($addr, 'tcp://');
    $connectTimeout = min(0.8, max(0.4, $timeoutSec));
    $attempts = ($op === 'SHUTDOWN') ? 1 : 2;

    for ($attempt = 0; $attempt < $attempts; $attempt++) {
        $flags = ($usePersistent && $attempt === 0) ? (STREAM_CLIENT_CONNECT | STREAM_CLIENT_PERSISTENT) : STREAM_CLIENT_CONNECT;
        $errno = 0;
        $errstr = '';
        $cli = @stream_socket_client($addr, $errno, $errstr, $connectTimeout, $flags);
        if (!is_resource($cli)) {
            continue;
        }
        if ($usePersistent && @feof($cli)) {
            @fclose($cli);
            continue;
        }
        stream_set_blocking($cli, true);
        $rwSec  = (int)floor($timeoutSec);
        $rwUsec = (int)max(0, ($timeoutSec - $rwSec) * 1000000);
        if ($rwSec === 0 && $rwUsec === 0) {
            $rwSec = 1;
        }
        stream_set_timeout($cli, $rwSec, $rwUsec);

        $wTotal = 0;
        $len = strlen($reqLine);
        $writeFailed = false;
        while ($wTotal < $len) {
            $n = @fwrite($cli, substr($reqLine, $wTotal));
            if ($n === false || $n === 0) {
                $writeFailed = true;
                break;
            }
            $wTotal += $n;
        }
        if ($writeFailed) {
            @fclose($cli);
            continue;
        }
        @fflush($cli);

        $respLine = @fgets($cli, 1048576);
        if (!$usePersistent || $attempt > 0) {
            @fclose($cli);
        }
        if (!is_string($respLine) || $respLine === '') {
            if ($usePersistent && $attempt === 0) {
                @fclose($cli);
            }
            continue;
        }
        $dec = json_decode(trim($respLine), true);
        if (is_array($dec)) {
            return $dec;
        }
        @fclose($cli);
    }
    if ($unlinkOnFail && $spoolDir !== '') {
        nl_ipc_unlink_if_matches_meta($spoolDir, $meta);
    }
    return null;
}

function nl_ipc_process_line(string $line, string $token, NLHolderEngine $engine): array {
    $resp = ['ok' => false, 'err' => 'bad_ipc'];
    $msg = json_decode(trim($line), true);
    if (is_array($msg) && isset($msg['op'], $msg['ts'], $msg['data'], $msg['mac'])) {
        $ts = (int)$msg['ts'];
        $expected = nl_ipc_sign($token, (string)$msg['op'], (string)$msg['data'], $ts);
        if (abs(time() - $ts) <= 30 && hash_equals($expected, (string)$msg['mac'])) {
            $data = json_decode((string)$msg['data'], true);
            if (!is_array($data)) {
                $data = [];
            }
            $op = (string)$msg['op'];
            if ($op === 'PING') {
                $engine->lastActivity = microtime(true);
                $resp = ['ok' => true, 'pong' => true, 'pid' => getmypid()];
            } elseif ($op === 'SHUTDOWN') {
                $engine->shutdownAll();
                $resp = ['ok' => true, 'shutdown' => true];
            } elseif ($op === 'TURN') {
                $rawBatch = base64_decode((string)($data['batch_b64'] ?? ''), true);
                $replayKey = (string)($data['replay_key'] ?? '');
                $nowSec = (int)($data['now'] ?? time());
                if (is_string($rawBatch) && $replayKey !== '') {
                    $resp = $engine->handleTurn($rawBatch, $replayKey, $nowSec);
                }
            }
        }
    }
    return $resp;
}

function nl_ipc_write_all($conn, string $out): bool {
    $total = 0;
    $len = strlen($out);
    $deadline = microtime(true) + 2.0;
    while ($total < $len) {
        $n = @fwrite($conn, substr($out, $total));
        if ($n === false) {
            return false;
        }
        if ($n === 0) {
            if (microtime(true) > $deadline) {
                return false;
            }
            usleep(1000);
            continue;
        }
        $total += $n;
    }
    @fflush($conn);
    return true;
}

function nl_holder_loop($srv, string $token, string $addrFile, string $sockFile, NLHolderEngine $engine): void {
    @ignore_user_abort(true);
    @set_time_limit(0);

    $startTime = microtime(true);
    $isFpm = !in_array(PHP_SAPI, ['cli', 'cli-server', 'phpdbg'], true) && function_exists('fastcgi_finish_request');
    $maxExec = (int)ini_get('max_execution_time');

    $idleTTL = (float)$engine->cfg['holder_ttl'];
    $hardTTL = 0.0;
    if ($isFpm) {
        $idleTTL = empty($engine->cfg['holder_ttl_explicit'])
            ? min((float)$engine->cfg['holder_ttl'], 12.0)
            : (float)$engine->cfg['holder_ttl'];
        $hardTTL = min((float)$engine->cfg['holder_ttl'], 60.0);
    } elseif ($maxExec > 0) {
        $safeCap = max(5.0, (float)$maxExec - 3.0);
        $hardTTL = $safeCap;
        $idleTTL = min($idleTTL, $safeCap);
    }

    $ipcClients = [];
    $ipcBufs = [];

    while (!$engine->shouldShutdown) {
        $now = microtime(true);
        if ($hardTTL > 0.0 && ($now - $startTime) > $hardTTL) {
            break;
        }
        if (!$engine->hasActiveStreams() && ($now - $engine->lastActivity) > $idleTTL) {
            break;
        }

        $hasActive = $engine->hasActiveSockets();
        $ipcSliceUsec = $hasActive ? 2000 : 25000;

        // Accept and serve IPC connections
        $r = [$srv];
        foreach ($ipcClients as $c) {
            $r[] = $c;
        }
        $w = null;
        $x = null;
        $n = @stream_select($r, $w, $x, 0, $ipcSliceUsec);
        if ($n !== false && $n > 0) {
            foreach ($r as $sock) {
                if ($sock === $srv) {
                    while ($conn = @stream_socket_accept($srv, 0)) {
                        stream_set_blocking($conn, false);
                        $cid = (int)$conn;
                        $ipcClients[$cid] = $conn;
                        $ipcBufs[$cid] = '';
                        if (count($ipcClients) > 64) {
                            $oldest = array_key_first($ipcClients);
                            if ($oldest !== null && $oldest !== $cid) {
                                @fclose($ipcClients[$oldest]);
                                unset($ipcClients[$oldest], $ipcBufs[$oldest]);
                            }
                        }
                    }
                    continue;
                }

                $cid = (int)$sock;
                if (!isset($ipcClients[$cid])) {
                    continue;
                }
                $chunk = @fread($sock, 131072);
                if ($chunk === false || ($chunk === '' && @feof($sock))) {
                    @fclose($sock);
                    unset($ipcClients[$cid], $ipcBufs[$cid]);
                    continue;
                }
                if ($chunk !== '') {
                    $ipcBufs[$cid] .= $chunk;
                    if (strlen($ipcBufs[$cid]) > 2097152) {
                        @fclose($sock);
                        unset($ipcClients[$cid], $ipcBufs[$cid]);
                        continue;
                    }
                    while (($pos = strpos($ipcBufs[$cid], "\n")) !== false) {
                        $line = substr($ipcBufs[$cid], 0, $pos);
                        $ipcBufs[$cid] = substr($ipcBufs[$cid], $pos + 1);
                        if (trim($line) === '') {
                            continue;
                        }
                        $resp = nl_ipc_process_line($line, $token, $engine);
                        $outLine = json_encode($resp, JSON_UNESCAPED_SLASHES) . "\n";
                        if (!nl_ipc_write_all($sock, $outLine)) {
                            @fclose($sock);
                            unset($ipcClients[$cid], $ipcBufs[$cid]);
                            break;
                        }
                        if ($engine->shouldShutdown) {
                            break;
                        }
                    }
                }
                if ($engine->shouldShutdown) {
                    break;
                }
            }
        }

        if ($engine->shouldShutdown) {
            break;
        }
        if ($engine->hasActiveSockets()) {
            $engine->pumpSockets(0.004, false);
        }
        $engine->sweepIdleSessions(microtime(true));
    }

    // Unlink holder.addr / holder.sock before closing listening sockets so new requests spawn cleanly
    nl_ipc_unlink_if_matches_files($addrFile, $sockFile, $token);
    if (!$engine->shouldShutdown) {
        $engine->retire();
    } else {
        $engine->shutdownAll();
    }
    foreach ($ipcClients as $c) {
        @fclose($c);
    }
    $ipcClients = [];
    $ipcBufs = [];
    @fclose($srv);
}

function nl_find_php_cli(): ?string {
    $bin = defined('PHP_BINARY') ? PHP_BINARY : '';
    if ($bin !== '' && stripos(basename($bin), 'php-fpm') === false && @is_executable($bin)) {
        return $bin;
    }
    // Windows fallback: php.exe next to php-cgi.exe or in PATH
    if (DIRECTORY_SEPARATOR === '\\') {
        $dir = dirname($bin);
        $cand = $dir . DIRECTORY_SEPARATOR . 'php.exe';
        if (@is_file($cand)) {
            return $cand;
        }
        return 'php';
    }
    foreach (['/usr/bin/php', '/usr/local/bin/php', 'php'] as $cand) {
        if ($cand === 'php' || @is_executable($cand)) {
            return $cand;
        }
    }
    return null;
}

function nl_can_spawn_cli(): bool {
    $disabled = array_map('trim', explode(',', strtolower((string)ini_get('disable_functions'))));
    if (DIRECTORY_SEPARATOR === '\\') {
        return function_exists('popen') && !in_array('popen', $disabled, true);
    }
    return function_exists('exec') && !in_array('exec', $disabled, true);
}

function nl_spawn_detached_holder(string $spoolDir): bool {
    $php = nl_find_php_cli();
    if ($php === null || !nl_can_spawn_cli()) {
        return false;
    }

    $extraIniArgs = '';
    $loadedIni = php_ini_loaded_file();
    if (is_string($loadedIni) && $loadedIni !== '' && getenv('PHPRC') === false) {
        $extraIniArgs = ' -c ' . escapeshellarg($loadedIni);
    } elseif ((!is_string($loadedIni) || $loadedIni === '') && extension_loaded('openssl')) {
        $extDir = (string)ini_get('extension_dir');
        if ($extDir !== '') {
            $extraIniArgs = ' -n -d ' . escapeshellarg('extension_dir=' . $extDir) . ' -d ' . escapeshellarg('extension=openssl');
        }
    }

    if (DIRECTORY_SEPARATOR === '\\') {
        $cmd = 'start "" /B "' . $php . '"' . $extraIniArgs . ' -f "' . __FILE__ . '" -- --holder "' . $spoolDir . '" <NUL >NUL 2>&1';
        $p = @popen($cmd, 'r');
        if (!is_resource($p)) {
            return false;
        }
        @pclose($p);
        return true;
    }

    $cmd = escapeshellarg($php) . $extraIniArgs . ' -f ' . escapeshellarg(__FILE__) . ' -- --holder ' . escapeshellarg($spoolDir) . ' </dev/null >/dev/null 2>&1 &';
    @exec($cmd);
    return true;
}

// ---------------------------------------------------------------------------
// Synchronous Direct Fallback (Ultra-Locked Shared Hosting: UDP DATAGRAM + Mailbox)
// ---------------------------------------------------------------------------

function nl_handle_sync_fallback(array $cfg, array $keys, string $rawBatch, string $replayKey, int $nowSec): array {
    if (!nl_file_replay_check_and_add($cfg['spool_dir'], $replayKey, $nowSec)) {
        return ['ok' => false, 'replay' => true];
    }
    $batch = nl_decode_batch($rawBatch);
    if ($batch === null) {
        return ['ok' => false, 'bad_batch' => true];
    }

    nl_ensure_dir($cfg['spool_dir']);
    $stateFile = $cfg['spool_dir'] . DIRECTORY_SEPARATOR . 'v2_' . bin2hex($batch['session_id']) . '.json';
    $mailboxFile = $cfg['spool_dir'] . DIRECTORY_SEPARATOR . 'v2_mailbox_' . preg_replace('/[^a-zA-Z0-9_-]/', '_', $cfg['relay_id']) . '.json';

    $sess = [
        'rx_ack_seq'  => 0,
        'tx_next_seq' => 1,
        'tx_unacked'  => [],
    ];
    if (is_file($stateFile)) {
        $rawSt = @file_get_contents($stateFile);
        if (is_string($rawSt)) {
            $decSt = json_decode($rawSt, true);
            if (is_array($decSt)) {
                $sess = array_merge($sess, $decSt);
            }
        }
    }

    $ackSeq = (int)$batch['ack_seq'];
    $sackBitmap = (int)$batch['sack_bitmap'];
    foreach ($sess['tx_unacked'] as $seqStr => $ent) {
        $seq = (int)$seqStr;
        if ($seq <= $ackSeq) {
            unset($sess['tx_unacked'][$seqStr]);
        }
    }
    for ($i = 0; $i < 32; $i++) {
        if (($sackBitmap & (1 << $i)) !== 0) {
            unset($sess['tx_unacked'][(string)($ackSeq + 1 + $i)]);
        }
    }

    $outUnreliable = [];
    foreach ($batch['frames'] as $f) {
        $flags = (int)$f['flags'];
        $streamID = (int)$f['stream_id'];
        if (($flags & NL_FLAG_ACK_ONLY) !== 0) {
            continue;
        }
        if (nl_is_reliable_flag($flags) && (int)$f['seq'] > 0) {
            $seq = (int)$f['seq'];
            if ($seq <= $sess['rx_ack_seq']) {
                continue;
            }
            if ($seq !== $sess['rx_ack_seq'] + 1) {
                continue;
            }
            $sess['rx_ack_seq']++;
            if (($flags & NL_FLAG_OPEN_STREAM) !== 0) {
                $tSeq = $sess['tx_next_seq']++;
                $sess['tx_unacked'][(string)$tSeq] = [
                    'flags'     => NL_FLAG_CLOSE_STREAM,
                    'stream_id' => $streamID,
                    'seq'       => $tSeq,
                    'payload'   => base64_encode(nl_encode_close_stream(NL_CLOSE_CONNECT_FAIL, 'persistent holder unavailable')),
                ];
            } elseif (($flags & NL_FLAG_DATA) !== 0 && $streamID === 1 && $f['payload'] !== '') {
                @file_put_contents($mailboxFile, base64_encode($f['payload']) . "\n", FILE_APPEND | LOCK_EX);
            }
        } elseif (($flags & NL_FLAG_CTRL) !== 0) {
            $ctrl = nl_decode_ctrl($f['payload']);
            if ($ctrl !== null && $ctrl['op'] === NL_CTRL_PING) {
                $outUnreliable[] = [
                    'flags'     => NL_FLAG_CTRL,
                    'stream_id' => 0,
                    'seq'       => 0,
                    'payload'   => nl_encode_ctrl(NL_CTRL_PONG, $ctrl['body']),
                ];
            }
        } elseif (($flags & NL_FLAG_DATAGRAM) !== 0) {
            $dg = nl_decode_datagram($f['payload']);
            if ($dg !== null) {
                $res = nl_ssrf_resolve_target($dg['host'], $dg['port'], $cfg['allow_loopback_test']);
                if ($res['ok']) {
                    $errno = 0;
                    $errstr = '';
                    $sock = @stream_socket_client('udp://' . $res['dial_host'] . ':' . $dg['port'], $errno, $errstr, 1);
                    if (is_resource($sock)) {
                        stream_set_blocking($sock, false);
                        @fwrite($sock, $dg['data']);
                        $r = [$sock];
                        $w = null;
                        $x = null;
                        if (@stream_select($r, $w, $x, 0, 150000) > 0) {
                            $reply = @fread($sock, 65535);
                            if (is_string($reply) && $reply !== '') {
                                $enc = nl_encode_datagram(NL_NET_UDP, $dg['host'], $dg['port'], $reply);
                                if ($enc !== null) {
                                    $outUnreliable[] = [
                                        'flags'     => NL_FLAG_DATAGRAM,
                                        'stream_id' => $streamID,
                                        'seq'       => 0,
                                        'payload'   => $enc,
                                    ];
                                }
                            }
                        }
                        @fclose($sock);
                    }
                }
            }
        }
    }

    // Pull any v2 mailbox items into tx_unacked
    if (is_file($mailboxFile)) {
        $mfp = @fopen($mailboxFile, 'c+');
        if ($mfp && flock($mfp, LOCK_EX)) {
            $mRaw = stream_get_contents($mfp);
            ftruncate($mfp, 0);
            fflush($mfp);
            flock($mfp, LOCK_UN);
            fclose($mfp);
            if (is_string($mRaw) && $mRaw !== '') {
                foreach (explode("\n", trim($mRaw)) as $line) {
                    $bin = base64_decode($line, true);
                    if ($bin !== false && $bin !== '') {
                        $tSeq = $sess['tx_next_seq']++;
                        $sess['tx_unacked'][(string)$tSeq] = [
                            'flags'     => NL_FLAG_DATA,
                            'stream_id' => 1,
                            'seq'       => $tSeq,
                            'payload'   => base64_encode($bin),
                        ];
                    }
                }
            }
        }
    }

    nl_atomic_write($stateFile, (string)json_encode($sess));

    $outFrames = [];
    foreach ($sess['tx_unacked'] as $ent) {
        if (count($outFrames) >= NL_MAX_FRAMES_PER_BATCH) {
            break;
        }
        $outFrames[] = [
            'flags'     => (int)$ent['flags'],
            'stream_id' => (int)$ent['stream_id'],
            'seq'       => (int)$ent['seq'],
            'payload'   => (string)base64_decode((string)$ent['payload'], true),
        ];
    }
    foreach ($outUnreliable as $uf) {
        if (count($outFrames) >= NL_MAX_FRAMES_PER_BATCH) {
            break;
        }
        $outFrames[] = $uf;
    }
    if (count($outFrames) === 0) {
        $outFrames[] = ['flags' => NL_FLAG_ACK_ONLY, 'stream_id' => 0, 'seq' => 0, 'payload' => ''];
    }

    $maxPlain = max(256, $cfg['max_chunk'] - NL_PREFIX_SIZE - NL_GCM_TAG_SIZE);
    $respBatch = nl_encode_batch($batch['session_id'], (int)$sess['rx_ack_seq'], 0, $outFrames, $maxPlain);
    if ($respBatch === null) {
        return ['ok' => false];
    }
    return ['ok' => true, 'batch_b64' => base64_encode($respBatch)];
}

// ---------------------------------------------------------------------------
// CLI Holder & Shutdown Entrypoint
// ---------------------------------------------------------------------------

if (PHP_SAPI === 'cli' && isset($argv) && is_array($argv)) {
    $holderIdx = array_search('--holder', $argv, true);
    if ($holderIdx !== false && isset($argv[$holderIdx + 1])) {
        $spoolDir = (string)$argv[$holderIdx + 1];
        $cfg = nl_load_config();
        $cfg['spool_dir'] = $spoolDir;
        $keys = nl_derive_keys($cfg['secret'], $cfg['relay_id']);
        $srvInfo = nl_ipc_bind_server($spoolDir);
        register_shutdown_function(static function () use ($srvInfo): void {
            nl_ipc_unlink_if_matches_files($srvInfo['addr_file'], $srvInfo['sock_file'], $srvInfo['token']);
        });
        $engine = new NLHolderEngine($cfg, $keys);
        nl_holder_loop($srvInfo['server'], $srvInfo['token'], $srvInfo['addr_file'], $srvInfo['sock_file'], $engine);
        exit(0);
    }
    $shutdownIdx = array_search('--shutdown', $argv, true);
    if ($shutdownIdx !== false && isset($argv[$shutdownIdx + 1])) {
        $spoolDir = (string)$argv[$shutdownIdx + 1];
        $meta = nl_ipc_read_meta($spoolDir);
        if ($meta !== null) {
            $res = nl_ipc_call($meta, 'SHUTDOWN', [], 2.0, $spoolDir);
            echo json_encode($res ?? ['ok' => false]) . "\n";
        } else {
            echo json_encode(['ok' => true, 'not_running' => true]) . "\n";
        }
        exit(0);
    }
}

// ---------------------------------------------------------------------------
// HTTP Request Entrypoint
// ---------------------------------------------------------------------------

nl_clean_response_headers();
$cfg = nl_load_config();

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST') {
    nl_send_decoy_and_exit($cfg['decoy_mode']);
}

$raw = file_get_contents('php://input', false, null, 0, $cfg['max_chunk'] * 2 + 8192);
if ($raw === false || $raw === '' || strlen($raw) > ($cfg['max_chunk'] * 2 + 4096)) {
    nl_send_decoy_and_exit($cfg['decoy_mode']);
}

// Legacy v1 compatibility (only if explicitly present and enabled)
if ($cfg['allow_legacy_v1'] && isset($_SERVER['HTTP_X_WP_TS'], $_SERVER['HTTP_X_WP_NONCE_SIG'])) {
    nl_handle_legacy_v1($cfg, $raw);
}

// NL-WP-v2 Carrier extraction + Cryptographic authentication BEFORE touching holder
$carrier = nl_extract_carrier_request($raw);
if ($carrier === null) {
    nl_send_decoy_and_exit($cfg['decoy_mode']);
}

$keys = nl_derive_keys($cfg['secret'], $cfg['relay_id']);
$now  = time();
$opened = nl_open_envelope_stateless($keys, NL_DIR_C2S, $now, $carrier['env']);
if ($opened === null) {
    nl_send_decoy_and_exit($cfg['decoy_mode']);
}

$rawBatch  = $opened['pt'];
$replayKey = $opened['replay_key'];

// Connect to or start persistent socket-holder
$spoolDir = $cfg['spool_dir'];
nl_ensure_dir($spoolDir);
$paths = nl_holder_paths($spoolDir);

$turnRes = null;
$fpmBackgroundEngine = null;
$fpmSrvInfo = null;

// Fast-path: try existing holder without waiting on flock
$meta = nl_ipc_read_meta($spoolDir);
if ($meta !== null) {
    $turnRes = nl_ipc_call($meta, 'TURN', [
        'batch_b64'  => base64_encode($rawBatch),
        'replay_key' => $replayKey,
        'now'        => $now,
    ], 5.0, $spoolDir, true);
}

// Slow-path: acquire holder.lock, re-check, then spawn CLI or FPM holder
if ($turnRes === null) {
    $lockFp = @fopen($paths['lock'], 'c+');
    if ($lockFp && flock($lockFp, LOCK_EX)) {
        $meta = nl_ipc_read_meta($spoolDir);
        if ($meta !== null) {
            $turnRes = nl_ipc_call($meta, 'TURN', [
                'batch_b64'  => base64_encode($rawBatch),
                'replay_key' => $replayKey,
                'now'        => $now,
            ], 5.0, $spoolDir, true);
        }

        if ($turnRes === null) {
            $isFpm = !in_array(PHP_SAPI, ['cli', 'cli-server', 'phpdbg'], true) && function_exists('fastcgi_finish_request');
            if ($isFpm) {
                $fpmSrvInfo = nl_ipc_bind_server($spoolDir);
                register_shutdown_function(static function () use ($fpmSrvInfo): void {
                    nl_ipc_unlink_if_matches_files($fpmSrvInfo['addr_file'], $fpmSrvInfo['sock_file'], $fpmSrvInfo['token']);
                });
                $fpmBackgroundEngine = new NLHolderEngine($cfg, $keys);
                $turnRes = $fpmBackgroundEngine->handleTurn($rawBatch, $replayKey, $now);
            } elseif (nl_spawn_detached_holder($spoolDir)) {
                $deadline = microtime(true) + 2.5;
                while (microtime(true) < $deadline) {
                    $meta = nl_ipc_read_meta($spoolDir);
                    if ($meta !== null) {
                        $ping = nl_ipc_call($meta, 'PING', [], 0.5);
                        if (is_array($ping) && !empty($ping['ok'])) {
                            $turnRes = nl_ipc_call($meta, 'TURN', [
                                'batch_b64'  => base64_encode($rawBatch),
                                'replay_key' => $replayKey,
                                'now'        => $now,
                            ], 5.0, $spoolDir, false);
                            break;
                        }
                    }
                    usleep(15000);
                }
            }
        }
        flock($lockFp, LOCK_UN);
        fclose($lockFp);
    }
}

// Synchronous direct fallback if neither FPM nor CLI spawn succeeded
if ($turnRes === null) {
    $turnRes = nl_handle_sync_fallback($cfg, $keys, $rawBatch, $replayKey, $now);
}

if (!is_array($turnRes) || empty($turnRes['ok']) || empty($turnRes['batch_b64'])) {
    nl_send_decoy_and_exit($cfg['decoy_mode']);
}

$respBatch = base64_decode((string)$turnRes['batch_b64'], true);
if (!is_string($respBatch)) {
    nl_send_decoy_and_exit($cfg['decoy_mode']);
}

$s2cEnv = nl_seal_envelope($keys, NL_DIR_S2C, time(), $respBatch);
if ($s2cEnv === null) {
    nl_send_decoy_and_exit($cfg['decoy_mode']);
}

$body = nl_wrap_carrier_response($carrier['kind'], $s2cEnv, time());
nl_clean_response_headers();
http_response_code(200);
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');
header('Content-Length: ' . strlen($body));
if (PHP_SAPI === 'cli-server') {
    header('Connection: close');
}
echo $body;

if ($fpmBackgroundEngine !== null && $fpmSrvInfo !== null && function_exists('fastcgi_finish_request')) {
    while (ob_get_level() > 0) {
        @ob_end_flush();
    }
    @flush();
    @fastcgi_finish_request();
    nl_holder_loop(
        $fpmSrvInfo['server'],
        $fpmSrvInfo['token'],
        $fpmSrvInfo['addr_file'],
        $fpmSrvInfo['sock_file'],
        $fpmBackgroundEngine
    );
}
