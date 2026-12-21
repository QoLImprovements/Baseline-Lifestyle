<?php
declare(strict_types=1);

require_once __DIR__ . '/support/php-contract.php';

$dbPath = sys_get_temp_dir() . DIRECTORY_SEPARATOR . 'baseline-database-contract-' . bin2hex(random_bytes(8)) . '.sqlite';
putenv('BASELINE_DB_PATH=' . $dbPath);
$_SERVER['REMOTE_ADDR'] = '198.51.100.20';

try {
  require_once dirname(__DIR__) . '/sitewide/api/config.php';

  baseline_contract_assert(bl_db_path() === $dbPath, 'configured_path_ignored');
  baseline_contract_assert(!file_exists($dbPath), 'temporary_database_already_exists');

  $db = bl_db();
  baseline_contract_assert(file_exists($dbPath), 'temporary_database_not_created');
  baseline_contract_assert($db === bl_db(), 'database_connection_not_reused');
  baseline_contract_assert($db->query('PRAGMA quick_check')->fetchColumn() === 'ok', 'database_integrity_failed');
  baseline_contract_assert((int)$db->query('PRAGMA user_version')->fetchColumn() === BL_CORE_SCHEMA_VERSION, 'core_schema_version_incorrect');

  $tables = $db->query("SELECT name FROM sqlite_master WHERE type = 'table'")->fetchAll(PDO::FETCH_COLUMN) ?: [];
  foreach(['users','password_reset_tokens','favourites','binaural_presets','voice_settings','schema_migrations','rate_limit_events'] as $table){
    baseline_contract_assert(in_array($table, $tables, true), 'missing_table_' . $table);
  }

  $migrationRuns = 0;
  $migration = function(PDO $migrationDb) use (&$migrationRuns): void {
    $migrationRuns++;
    $migrationDb->exec('CREATE TABLE database_contract_marker (id INTEGER PRIMARY KEY)');
  };
  bl_apply_schema_migration($db, 'database-contract', 1, $migration);
  bl_apply_schema_migration($db, 'database-contract', 1, $migration);
  baseline_contract_assert($migrationRuns === 1, 'migration_reapplied');
  $version = (int)$db->query("SELECT version FROM schema_migrations WHERE scope = 'database-contract'")->fetchColumn();
  baseline_contract_assert($version === 1, 'migration_version_not_recorded');

  baseline_contract_assert(bl_rate_limit_allow('contract', 'Person@Example.Test', 1, 60), 'first_rate_limit_event_rejected');
  baseline_contract_assert(!bl_rate_limit_allow('contract', 'person@example.test', 1, 60), 'rate_limit_not_enforced');
  baseline_contract_assert((int)$db->query('SELECT COUNT(*) FROM rate_limit_events')->fetchColumn() === 1, 'rate_limit_event_count_incorrect');

  echo "database contract passed\n";
} finally {
  putenv('BASELINE_DB_PATH');
  foreach([$dbPath, $dbPath . '-wal', $dbPath . '-shm'] as $temporaryPath){
    if(file_exists($temporaryPath)) @unlink($temporaryPath);
  }
}
