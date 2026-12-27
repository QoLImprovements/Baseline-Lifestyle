<?php
declare(strict_types=1);

// Test-only assertions; never loaded by application code.
function baseline_contract_assert(bool $condition, string $message): void {
  if(!$condition) throw new RuntimeException($message);
}

function baseline_contract_read_json(string $path): array {
  $raw = file_get_contents($path);
  if($raw === false) throw new RuntimeException('read_failed:' . $path);
  return json_decode($raw, true, 64, JSON_THROW_ON_ERROR);
}

/**
 * Remove only randomly named contract fixtures directly below the system temp
 * directory. Never follow a symlink into another directory.
 */
function baseline_contract_remove_tree(string $directory, bool $strict = false): void {
  $tempRoot = realpath(sys_get_temp_dir());
  if($tempRoot === false || realpath(dirname($directory)) !== $tempRoot
    || !preg_match('/^baseline-[a-z0-9-]+-[a-f0-9]{16}$/D', basename($directory))){
    throw new InvalidArgumentException('not_a_contract_temp_directory');
  }
  $remove = static function(string $path, bool $isDirectory) use ($strict): void {
    $removed = $isDirectory ? @rmdir($path) : @unlink($path);
    if($strict && !$removed) throw new RuntimeException('fixture_cleanup_failed:' . $path);
  };
  if(is_link($directory)){
    $remove($directory, false);
    return;
  }
  if(!is_dir($directory)) return;
  $iterator = new RecursiveIteratorIterator(
    new RecursiveDirectoryIterator($directory, FilesystemIterator::SKIP_DOTS),
    RecursiveIteratorIterator::CHILD_FIRST
  );
  foreach($iterator as $item){
    $remove($item->getPathname(), !$item->isLink() && $item->isDir());
  }
  $remove($directory, true);
}
