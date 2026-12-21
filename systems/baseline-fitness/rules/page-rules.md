# Baseline Fitness — page rules

Follow the repository-wide rules and handbook for source ownership, routes,
saved-data authority and shared presentation.

## Workouts and plans

- Keep the current, completed and future workout views distinct. Opening a
  saved plan must retain its identity and completion history; rescheduling
  must not discard completed sessions.
- Display the weekly frequency and restrict selected weekdays to the chosen
  schedule. Plan editing returns to the existing generator; the normal
  workout completion action remains authoritative.
- Fetch and render large saved plans only as needed. Prevent duplicate
  requests, stale-response replacement, duplicate route handlers and
  unnecessary construction of hidden session panels.

## Voice workouts

- Shared voice settings and recognition infrastructure belong to the
  sitewide voice runtime. Fitness owns the workout-specific adapter.
- Start microphone capture only on deliberate voice session entry. Manual
  actions and voice use the same workout controller. Keep the result
  (success/failure) separate from the achieved quantity.
- Use the shared 150-second default maximum recovery setting. Do not claim
  that a prototype or a setting alias means a command is implemented.
- Test recognition errors, state-specific commands, manual fallback and
  closing voice mode without overwriting recorded results.
