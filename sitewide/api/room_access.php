<?php
declare(strict_types=1);

require_once __DIR__ . '/config.php';

// Preserve the existing kitchen unlock, expiry and explicit lock behaviour.
const BL_ROOM_SESSION_KEY = 'recipe_box_access_until';

function bl_require_room_access(bool $api = false): void {
  bl_session_start();
  bl_no_cache_headers();
  header('X-Robots-Tag: noindex, nofollow, noarchive', true);
  if ((int)($_SESSION[BL_ROOM_SESSION_KEY] ?? 0) > time()) return;

  unset($_SESSION[BL_ROOM_SESSION_KEY]);
  if ($api) bl_json(['ok'=>false, 'error'=>'protected_section_locked'], 403);
  // Keep the requested score, recipe or ingredient in this session only.
  $uri = (string)($_SERVER['REQUEST_URI'] ?? '');
  if (strlen($uri) <= 2048 && preg_match('~^/baseline-(?:music/system|recipe-box/(?:recipes|ingredient-library)(?:/[a-z0-9-]+)?)/?(?:\?[^\r\n]*)?$~D', $uri)) {
    $_SESSION['room_return'] = $uri;
  }
  header('Location: /?protected=locked', true, 302);
  exit;
}
