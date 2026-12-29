<?php
declare(strict_types=1);

require_once __DIR__ . '/../../sitewide/api/room_access.php';
bl_require_room_access(true);
header('Content-Type: application/javascript; charset=utf-8');
readfile(__DIR__ . '/js/hymns.js');
