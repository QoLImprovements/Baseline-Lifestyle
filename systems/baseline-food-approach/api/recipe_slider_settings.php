<?php
declare(strict_types=1);
require_once dirname(__DIR__, 3) . '/sitewide/api/resource_authority.php';

bl_session_start();
$uid = bl_require_user_id();
$path = bl_saved_user_resource_path($uid, 'food-recipe-settings');
$default = ['sliders'=>[]];
$method = strtoupper((string)($_SERVER['REQUEST_METHOD'] ?? 'GET'));

try {
  if ($method === 'GET') {
    $resource = bl_resource_file_read($path, $default);
    bl_json(['ok'=>true, 'revision'=>$resource['revision'], 'sliders'=>(object)($resource['data']['sliders'] ?? [])]);
  }
  if ($method !== 'POST') bl_json(['ok'=>false, 'error'=>'method_not_allowed'], 405);
  $input = bl_input_json();
  $revision = bl_resource_required_revision_from_input($input);
  $recipe = $input['recipe'] ?? null;
  if (!is_string($recipe) || !preg_match('/^[a-zA-Z0-9_-]{1,120}$/D', $recipe) || !array_key_exists('value', $input)) {
    bl_json(['ok'=>false, 'error'=>'invalid_recipe_slider'], 400);
  }
  $value = $input['value'];
  if ($value !== null && !in_array($value, ['0','1','2'], true)) {
    bl_json(['ok'=>false, 'error'=>'invalid_recipe_slider'], 400);
  }
  $written = bl_resource_file_mutate($path, $default, static function(array $data) use ($recipe, $value): array {
    $sliders = is_array($data['sliders'] ?? null) ? $data['sliders'] : [];
    if ($value === null) unset($sliders[$recipe]);
    else $sliders[$recipe] = $value;
    if (count($sliders) > 200) throw new InvalidArgumentException('too_many_recipe_settings');
    return ['sliders'=>$sliders];
  }, $revision);
  bl_json(['ok'=>true, 'revision'=>$written['revision'], 'sliders'=>(object)$written['data']['sliders']]);
} catch (BaselineSavedDataConflictException $e) {
  bl_resource_conflict_response($e);
} catch (InvalidArgumentException $e) {
  bl_json(['ok'=>false, 'error'=>'invalid_recipe_slider'], 400);
} catch (Throwable $e) {
  bl_json(['ok'=>false, 'error'=>'recipe_slider_settings_failed'], 500);
}
