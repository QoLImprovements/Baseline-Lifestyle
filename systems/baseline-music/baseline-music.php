<?php
declare(strict_types=1);

require_once __DIR__ . '/../../sitewide/api/room_access.php';
bl_require_room_access();
readfile(__DIR__ . '/baseline-music.html');
