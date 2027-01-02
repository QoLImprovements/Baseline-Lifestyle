<?php
declare(strict_types=1);

require_once __DIR__ . '/../../sitewide/api/cupboard_music_access.php';
// Let release checks compare the deployed files without serving any score data.
if (isset($_GET['release_check'])) {
    $release = hash_init('sha256');
    foreach (['baseline-music.html', 'js/hymns.js', 'reviewed.json'] as $file) {
        $path = __DIR__ . '/' . $file;
        if (!is_readable($path) || !hash_update_file($release, $path)) {
            $release = null;
            break;
        }
    }
    if ($release !== null) {
        header('X-Music-Release: ' . hash_final($release));
    }
}
bl_require_cupboard_music_access();
require __DIR__ . '/baseline-music.html';
