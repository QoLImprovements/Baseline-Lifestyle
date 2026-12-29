<?php
declare(strict_types=1);

require_once __DIR__ . '/../../sitewide/api/cupboard_music_access.php';
bl_require_cupboard_music_access(true);
header('Content-Type: application/javascript; charset=utf-8');
readfile(__DIR__ . '/js/hymns.js');
