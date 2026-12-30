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

function baseline_contract_assert_clean_export(array $report): void {
  baseline_contract_assert(is_array($report['invalid'] ?? null), 'export missing invalid record list');
  baseline_contract_assert($report['invalid'] === [], 'export reported invalid records');
}
