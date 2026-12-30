<?php
declare(strict_types=1);

require_once __DIR__ . '/../../sitewide/api/cupboard_music_access.php';
bl_require_cupboard_music_access(true);
$review = json_decode((string)file_get_contents(__DIR__ . '/reviewed.json'), true);
$data = file_get_contents(__DIR__ . '/js/hymns.js');
if ($data === false || hash('sha256', $data) !== ($review['catalogueSha256'] ?? null)) {
    http_response_code(503);
    exit;
}
if (isset($_GET['page'])) {
    $name = $_GET['page'];
    if (!is_string($name) || !in_array($name, $review['pages'] ?? [], true) || !preg_match('/^[a-z]+-[1-9][0-9]?$/D', $name)) {
        http_response_code(404);
        exit;
    }
    $file = __DIR__ . '/editions/' . $name . '.png';
    if (!is_file($file)) {
        http_response_code(404);
        exit;
    }
    header('Content-Type: image/png');
    readfile($file);
    exit;
}
header('Content-Type: application/javascript; charset=utf-8');
echo $data;
