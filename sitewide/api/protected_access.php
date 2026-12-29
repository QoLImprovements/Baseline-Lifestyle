<?php
declare(strict_types=1);

require_once __DIR__ . '/room_access.php';

bl_session_start();
bl_no_cache_headers();

const BL_PROTECTED_ACCESS_SECONDS = 28800; // 8 hours

/**
 * Registry for digit-code protected website sections.
 * Add future sections here without changing the shared access panel.
 * Codes should normally be supplied through server environment variables.
 */
function bl_protected_sections(): array {
  return [
    'recipe_box' => [
      'code_hash' => '$2y$11$4bef87ba87e8922936084O9cDnYAXBsj9mpVt/fFh9riFeXKIb8Gi',
      'session_key' => BL_ROOM_SESSION_KEY,
      'rooms' => [
        ['label'=>'Music Room', 'href'=>'/baseline-music/system'],
        ['label'=>'The Vibrant Kitchen', 'href'=>'/baseline-recipe-box/recipes'],
      ],
    ],
    'baseline_psychology' => [
      // Organisational access code, not a secret credential:
      // 06 = AU6 (Cheek Raiser), 12 = AU12 (Lip Corner Puller).
      'code' => '0612',
      'session_key' => 'psychology_access_until',
      'redirect' => '/baseline-psychology/system',
    ],
  ];
}

function bl_protected_section_is_unlocked(array $section): bool {
  $sessionKey = (string)($section['session_key'] ?? '');
  if($sessionKey === '') return false;
  $until = (int)($_SESSION[$sessionKey] ?? 0);
  if($until <= time()){
    unset($_SESSION[$sessionKey]);
    return false;
  }
  return true;
}

$sections = bl_protected_sections();
$method = strtoupper((string)($_SERVER['REQUEST_METHOD'] ?? 'GET'));

if($method === 'GET'){
  $unlocked = [];
  foreach($sections as $sectionId => $section){
    if(bl_protected_section_is_unlocked($section)) $unlocked[] = $sectionId;
  }
  bl_json(['ok' => true, 'unlockedSections' => $unlocked]);
}

if($method !== 'POST'){
  bl_json(['ok' => false, 'error' => 'method_not_allowed'], 405);
}

$data = bl_input_json();
$action = strtolower(trim((string)($data['action'] ?? 'unlock')));

if($action === 'lock'){
  $sectionId = trim((string)($data['section'] ?? ''));
  if($sectionId !== '' && isset($sections[$sectionId])){
    $sessionKey = (string)($sections[$sectionId]['session_key'] ?? '');
    if($sessionKey !== '') unset($_SESSION[$sessionKey]);
  }else{
    foreach($sections as $section){
      $sessionKey = (string)($section['session_key'] ?? '');
      if($sessionKey !== '') unset($_SESSION[$sessionKey]);
    }
  }
  @session_regenerate_id(true);
  bl_json(['ok' => true]);
}

if($action !== 'unlock'){
  bl_json(['ok' => false, 'error' => 'invalid_action'], 400);
}

$code = trim((string)($data['code'] ?? $data['pin'] ?? ''));
if(!preg_match('/^\d{1,12}$/', $code)){
  bl_json(['ok' => false, 'error' => 'invalid_code'], 400);
}

$remoteAddress = trim((string)($_SERVER['REMOTE_ADDR'] ?? 'unknown'));
bl_require_rate_limit('protected_section_code', $remoteAddress, 8, 900);

$configuredSections = array_filter($sections, static function(array $section): bool {
  return trim((string)($section['code_hash'] ?? $section['code'] ?? '')) !== '';
});
if(!$configuredSections){
  bl_json(['ok' => false, 'error' => 'protected_access_not_configured'], 503);
}

foreach($configuredSections as $sectionId => $section){
  $expectedCode = (string)($section['code'] ?? '');
  $sessionKey = (string)($section['session_key'] ?? '');
  $redirect = (string)($section['redirect'] ?? '');
  $codeHash = (string)($section['code_hash'] ?? '');
  if($sessionKey === '' || ($redirect === '' && empty($section['rooms']))) continue;
  $matches = $codeHash !== '' ? password_verify($code, $codeHash) : hash_equals($expectedCode, $code);
  if(!$matches) continue;

  @session_regenerate_id(true);
  $_SESSION[$sessionKey] = time() + BL_PROTECTED_ACCESS_SECONDS;
  if (isset($section['rooms'])) {
    $rooms = $section['rooms'];
    $return = (string)($_SESSION['room_return'] ?? '');
    unset($_SESSION['room_return']);
    foreach ($rooms as $i => $room) {
      if (strpos($return, dirname($room['href']) . '/') === 0) $rooms[$i]['href'] = $return;
    }
    bl_json(['ok'=>true, 'section'=>$sectionId, 'rooms'=>$rooms]);
  }
  bl_json([
    'ok' => true,
    'section' => $sectionId,
    'redirect' => $redirect,
  ]);
}

bl_json(['ok' => false, 'error' => 'incorrect_code'], 401);
