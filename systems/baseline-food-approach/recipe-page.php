<?php
declare(strict_types=1);

// Read the same checked, static projection as the interactive food catalogue.
// Never select a file or construct a public URL from a query parameter.
$source = file_get_contents(__DIR__ . '/baseline-food-approach.html');
$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
if (!preg_match('~^/baseline-food-approach/recipes/([a-z0-9-]+)/?$~D', (string)$path, $route)
    || !str_contains($source, 'data-recipe-slug="' . $route[1] . '"')) {
    http_response_code(404);
    header('X-Robots-Tag: noindex');
    echo $source;
    exit;
}

function recipeText(DOMNode $node): string {
    return trim(preg_replace('/\s+/u', ' ', $node->textContent));
}

function publicRecipe(string $source, string $slug): array {
    $doc = new DOMDocument();
    $doc->loadHTML('<?xml encoding="utf-8" ?>' . $source, LIBXML_NONET | LIBXML_NOERROR | LIBXML_NOWARNING);
    $xp = new DOMXPath($doc);
    $card = $xp->query('//div[@data-recipe-slug="' . $slug . '"]')->item(0);
    $title = recipeText($xp->query('.//div[@class="recipe-title-row"]/h3', $card)->item(0));
    $dog = $card->getAttribute('data-category') === "Dog's";
    $ingredients = [];
    $lines = [];
    foreach ($xp->query('.//ul[@data-recipe-view-group="standard"]/li', $card) as $row) {
        if ($row->getAttribute('class') === 'ing-subhead') {
            $lines[] = "\n### " . recipeText($row) . "\n";
        } else {
            $ingredients[] = recipeText($row);
            $lines[] = '- ' . recipeText($row);
        }
    }
    // Alternate appliances are choices. Only describe the default method as steps.
    $steps = [];
    foreach ($xp->query('(.//ol[@data-recipe-view-group="standard" and not(@hidden)])[1]/li', $card) as $step) {
        $steps[] = ['@type'=>'HowToStep', 'text'=>recipeText($step)];
    }
    if (!$title || !$ingredients || !$steps) {
        throw new RuntimeException('Incomplete recipe projection');
    }
    $url = 'https://baselinelifestyle.org/baseline-food-approach/recipes/' . $slug;
    $name = $title . ($dog && stripos($title, 'dog') === false ? ' (for dogs)' : '');
    $description = $name . ' — ingredients and preparation instructions from Baseline Food Approach.';
    $webpage = ['@type'=>'WebPage', '@id'=>$url.'#webpage', 'url'=>$url, 'name'=>$name,
        'description'=>$description, 'inLanguage'=>'en',
        'isPartOf'=>['@id'=>'https://baselinelifestyle.org/baseline-food-approach/system#webpage']];
    if (!$dog && stripos($title, '(Testing)') === false) {
        $webpage['mainEntity'] = ['@type'=>'Recipe', 'name'=>$name, 'url'=>$url,
            'recipeIngredient'=>$ingredients, 'recipeInstructions'=>$steps];
    }
    return [$webpage, $lines, $steps];
}

header('Vary: Accept', false);
try {
    [$page, $lines, $steps] = publicRecipe($source, $route[1]);
    if (preg_match('~^\s*text/markdown\s*$~i', $_SERVER['HTTP_ACCEPT'] ?? '')) {
        header('Content-Type: text/markdown; charset=utf-8');
        echo '# ', $page['name'], "\n\n[Interactive recipe](", $page['url'], ")\n\n## Ingredients\n";
        echo "\n", implode("\n", $lines);
        echo "\n\n## Default method\n";
        foreach ($steps as $i=>$step) echo "\n", $i+1, '. ', $step['text'];
        echo "\n";
        exit;
    }
    $name = htmlspecialchars($page['name'], ENT_QUOTES, 'UTF-8');
    $summary = htmlspecialchars($page['description'], ENT_QUOTES, 'UTF-8');
    $json = json_encode(['@context'=>'https://schema.org'] + $page,
        JSON_THROW_ON_ERROR | JSON_HEX_TAG | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    [$head, $body] = explode('</head>', $source, 2);
    $head = preg_replace_callback('~<title>.*?</title>|<meta (?:name="description"|property="og:(?:title|description|url)") content="[^"]*">|<link rel="canonical" href="[^"]*">|<script type="application/ld\+json">.*?</script>~s',
        static function ($match) use ($name, $summary, $page, $json) {
            $tag = $match[0];
            if (str_starts_with($tag, '<title>')) return '<title>'.$name.' | Baseline Food Approach</title>';
            if (str_starts_with($tag, '<script')) return '<script type="application/ld+json">'.$json.'</script>';
            if (str_starts_with($tag, '<link')) return '<link rel="canonical" href="'.$page['url'].'">';
            $value = str_contains($tag, 'og:title') ? $name :
                (str_contains($tag, 'og:url') ? $page['url'] : $summary);
            return substr($tag, 0, strpos($tag, 'content="')+9).$value.'">';
        }, $head, -1, $count);
    if ($count !== 7) throw new RuntimeException('Unexpected food metadata');
    echo $head, '</head>', $body;
} catch (Throwable $error) {
    error_log('Food metadata unavailable for ' . $route[1]);
    echo $source;
}
