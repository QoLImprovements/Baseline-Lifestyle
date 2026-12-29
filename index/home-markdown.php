<?php
declare(strict_types=1);

// Reuse the public homepage cards. No session, remote requests or private data.
header('Content-Type: text/markdown; charset=utf-8');
header('Vary: Accept', false);
header('Link: <https://baselinelifestyle.org/>; rel=canonical', false);
$source = file_get_contents(__DIR__ . '/../index.html');
preg_match_all('~<a class="card card--[^"]+" href="(/[^"]+)">.*?<h2>([^<]+)</h2>\s*<p>([^<]+)</p>~s', $source, $cards, PREG_SET_ORDER);
if (!$cards || !preg_match('~href="mailto:([^"]+)"~', $source, $contact)) {
    http_response_code(503);
    exit;
}
echo "# Baseline Lifestyle\n";
foreach ($cards as [, $path, $title, $summary]) {
    echo "\n## [", html_entity_decode($title, ENT_QUOTES | ENT_HTML5, 'UTF-8'),
        "](https://baselinelifestyle.org", $path, ")\n\n",
        html_entity_decode($summary, ENT_QUOTES | ENT_HTML5, 'UTF-8'), "\n";
}
preg_match_all('~<a class="communal-link" role="menuitem" href="(/[^"]+)"[^>]*>([^<]+)</a>~', $source, $communal, PREG_SET_ORDER);
if ($communal) {
    echo "\n## Communal\n";
    foreach ($communal as [, $path, $title]) {
        echo "\n- [", html_entity_decode($title, ENT_QUOTES | ENT_HTML5, 'UTF-8'),
            "](https://baselinelifestyle.org", $path, ")\n";
    }
}
echo "\n[Contact Baseline Lifestyle](mailto:", $contact[1], ")\n";
