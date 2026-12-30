<?php
declare(strict_types=1);

require_once __DIR__ . '/support/php-contract.php';

require_once dirname(__DIR__) . '/sitewide/migration/sqlite_secure_exporter.php';

$base = sys_get_temp_dir() . '/baseline-voice-export-' . bin2hex(random_bytes(8));
$source = $base . '/copied.sqlite';
$output = $base . '/shadow/Saved Data';
@mkdir($base, 0700, true);

try{
  if(!extension_loaded('pdo_sqlite')) throw new RuntimeException('pdo_sqlite_required_for_voice_export_contract');
  $db = new PDO('sqlite:' . $source, null, null, [PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION]);
  $db->exec('CREATE TABLE users(id INTEGER PRIMARY KEY,name TEXT,email TEXT,email_normalized TEXT,pass_hash TEXT,auth_provider TEXT,google_sub TEXT,created_at INTEGER,updated_at INTEGER,last_login_at INTEGER)');
  $db->exec("INSERT INTO users VALUES(7,'Fixture','fixture@example.test','fixture@example.test','hash','password',NULL,1700000000,1700000100,NULL)");
  $db->exec('CREATE TABLE voice_settings(user_id INTEGER PRIMARY KEY,settings_json TEXT NOT NULL,updated_at INTEGER NOT NULL)');
  $settings = json_encode([
    'enabled'=>true,
    'spokenResponses'=>false,
    'language'=>'en-GB',
    'voiceURI'=>'fixture-voice',
    'rate'=>1.25,
    'pitch'=>0.9,
    'volume'=>0.8,
    'confirmNumbers'=>true,
    'confirmCommands'=>false,
    'restAnnouncements'=>true,
    'countdownAnnouncements'=>false,
    'maximumRestSeconds'=>180,
  ], JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR);
  $stmt = $db->prepare('INSERT INTO voice_settings VALUES(7,:settings,1700000600)');
  $stmt->execute([':settings'=>$settings]);
  $db = null;

  $report = bl_secure_export_sqlite_copy($source, $output);
  baseline_contract_assert_clean_export($report);
  $path = $output . '/Users/000007/voice.json';
  baseline_contract_assert(is_file($path), 'voice file missing');
  baseline_contract_assert(!is_dir($output . '/Migration Report'), 'migration metadata entered Saved Data');
  baseline_contract_assert(($report['counts']['voiceSettings'] ?? 0) === 1, 'voice row count failed');
  baseline_contract_assert(($report['counts']['voiceFiles'] ?? 0) === 1, 'voice file count failed');
  $resource = baseline_contract_read_json($path);
  baseline_contract_assert(($resource['data']['enabled'] ?? false) === true, 'direct enabled setting missing');
  baseline_contract_assert(($resource['data']['maximumRestSeconds'] ?? 0) === 180, 'direct rest limit missing');
  baseline_contract_assert(($resource['data']['voiceURI'] ?? '') === 'fixture-voice', 'voice URI missing');
  baseline_contract_assert(!array_key_exists('settings', $resource['data']), 'obsolete settings wrapper remains');
  baseline_contract_assert(count($resource['data']) === 12, 'voice settings allowlist drifted');

  $fieldMap = bl_secure_export_field_map();
  baseline_contract_assert(($fieldMap['voice_settings']['target'] ?? '') === 'Users/{padded-id}/voice.json', 'voice target drifted');
  baseline_contract_assert(count($fieldMap['voice_settings']['allowedSettings'] ?? []) === 12, 'voice field map allowlist drifted');

  $db = new PDO('sqlite:' . $source, null, null, [PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION]);
  $settings = json_encode([
    'enabled'=>'true',
    'language'=>'',
    'rate'=>99,
    'pitch'=>0,
    'volume'=>-5,
    'maximumRestSeconds'=>9999,
    'legacyWakeWord'=>'baseline',
  ], JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR);
  $stmt = $db->prepare('UPDATE voice_settings SET settings_json=:settings WHERE user_id=7');
  $stmt->execute([':settings'=>$settings]);
  $db = null;

  $review = bl_secure_export_sqlite_copy($source, $output);
  baseline_contract_assert_clean_export($review);
  $normalised = baseline_contract_read_json($path);
  baseline_contract_assert(($normalised['data']['enabled'] ?? false) === true, 'boolean normalisation failed');
  baseline_contract_assert(($normalised['data']['language'] ?? '') === 'en-GB', 'language default failed');
  baseline_contract_assert((float)($normalised['data']['rate'] ?? 0) === 2.0, 'rate clamp failed');
  baseline_contract_assert((float)($normalised['data']['pitch'] ?? 0) === 0.5, 'pitch clamp failed');
  baseline_contract_assert((float)($normalised['data']['volume'] ?? -1) === 0.0, 'volume clamp failed');
  baseline_contract_assert(($normalised['data']['maximumRestSeconds'] ?? 0) === 600, 'rest limit clamp failed');
  baseline_contract_assert(
    ($review['unmappedFields']['voice_settings.settings_json'] ?? []) === ['legacyWakeWord'],
    'unknown voice setting was not reported'
  );
  baseline_contract_assert(!array_key_exists('legacyWakeWord', $normalised['data']), 'unknown voice setting entered resource');

  echo "voice direct export schema contract passed\n";
}finally{
  bl_export_remove_tree($base);
}
