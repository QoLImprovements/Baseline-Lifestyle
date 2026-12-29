<?php
declare(strict_types=1);

require_once __DIR__ . '/config.php';

// Both destinations use the existing Cupboard grant. Account authentication
// and the Psychology grant remain independent.
function bl_require_cupboard_music_access(bool $resource = false): void {
  bl_session_start();
  bl_no_cache_headers();
  header('X-Robots-Tag: noindex, nofollow, noarchive', true);
  if ((int)($_SESSION['recipe_box_access_until'] ?? 0) > time()) return;
  unset($_SESSION['recipe_box_access_until']);
  if ($resource) {
    http_response_code(403);
  } else {
    header('Location: /?protected=locked', true, 302);
  }
  exit;
}
