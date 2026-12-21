<?php
declare(strict_types=1);

// Both endpoints normalise these scalar fields identically. Visibility and
// the public field allowlist stay with the endpoints.
function bl_fitness_routine_text($value, int $maximum): string {
  $text = trim((string)$value);
  if(bl_str_len($text) > $maximum){
    $text = function_exists('mb_substr') ? (string)mb_substr($text, 0, $maximum) : substr($text, 0, $maximum);
  }
  return $text;
}

function bl_fitness_routine_frequency($value): array {
  $source = is_array($value) ? $value : [];
  $mode = strtolower(bl_fitness_routine_text($source['mode'] ?? 'weekly', 24));
  if(!in_array($mode, ['daily','days','weekly','monthly','as-needed'], true)) $mode = 'weekly';
  $allowedDays = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
  $days = [];
  foreach((is_array($source['days'] ?? null) ? $source['days'] : []) as $day){
    $day = bl_fitness_routine_text($day, 12);
    if(in_array($day, $allowedDays, true) && !in_array($day, $days, true)) $days[] = $day;
  }
  $timesPerWeekMin = max(1, min(14, (int)($source['timesPerWeekMin'] ?? ($source['timesPerWeek'] ?? 1))));
  $timesPerWeekMax = max($timesPerWeekMin, min(14, (int)($source['timesPerWeekMax'] ?? ($source['timesPerWeek'] ?? $timesPerWeekMin))));
  return [
    'mode'=>$mode,
    'days'=>$days,
    'timesPerWeek'=>$timesPerWeekMin,
    'timesPerWeekMin'=>$timesPerWeekMin,
    'timesPerWeekMax'=>$timesPerWeekMax,
    'timesPerMonth'=>max(1, min(31, (int)($source['timesPerMonth'] ?? 1))),
  ];
}
