<?php
declare(strict_types=1);
require_once dirname(__DIR__, 3) . '/sitewide/api/resource_authority.php';

require_once dirname(__DIR__, 3) . '/sitewide/api/cupboard_music_access.php';
bl_require_cupboard_music_access(true);
$uid = bl_require_user_id();
$path = bl_saved_user_resource_path($uid, 'cupboard-settings');
$default = ['view'=>'original','selections'=>[]];
$method = strtoupper((string)($_SERVER['REQUEST_METHOD'] ?? 'GET'));

try {
  if ($method === 'GET') {
    $resource = bl_resource_file_read($path, $default);
    bl_json(['ok'=>true, 'revision'=>$resource['revision'], 'settings'=>$resource['data']]);
  }
  if ($method !== 'POST') bl_json(['ok'=>false, 'error'=>'method_not_allowed'], 405);
  $input = bl_input_json();
  $revision = bl_resource_required_revision_from_input($input);
  $view = $input['view'] ?? null;
  $slot = $input['slot'] ?? null;
  $values = $input['values'] ?? null;
  if ($view !== null) {
    if (!in_array($view, ['original','suggested'], true) || $slot !== null) throw new InvalidArgumentException();
  } else {
    if (!is_string($slot) || !preg_match('/^[a-z0-9-]{1,120}:(original|vegan|gluten-free|gluten-free-vegan):(original|suggested)$/D', $slot)
        || !is_array($values) || count($values)>64) throw new InvalidArgumentException();
    foreach ($values as $source=>$key) {
      foreach ([$source,$key] as $id) {
        if (!is_string($id) || !preg_match('/^[a-z][a-z0-9-]{0,79}$/D',$id)) throw new InvalidArgumentException();
      }
    }
  }
  $written = bl_resource_file_mutate($path, $default, static function(array $data) use ($slot,$values,$view): array {
    if ($view !== null) $data['view'] = $view;
    elseif ($values) $data['selections'][$slot] = $values;
    else unset($data['selections'][$slot]);
    if (count($data['selections'] ?? [])>2000) throw new InvalidArgumentException();
    return $data;
  }, $revision);
  bl_json(['ok'=>true, 'revision'=>$written['revision'], 'settings'=>$written['data']]);
} catch (BaselineSavedDataConflictException $e) {
  bl_resource_conflict_response($e);
} catch (InvalidArgumentException $e) {
  bl_json(['ok'=>false, 'error'=>'invalid_cupboard'], 400);
} catch (Throwable $e) {
  bl_json(['ok'=>false, 'error'=>'cupboard_settings_failed'], 500);
}
