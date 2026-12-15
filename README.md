# Study Planner
Arabic-first RTL study planner with editable backlog, daily schedule, local backup/import, Supabase account sync, Vercel hosting and Android APK workflow.

## Study plan defaults
- Graphic Design: 7 lectures, target 28 Dec 2026
- Arabic: 12 lectures, target 11 Jan 2027
- Programming: 14 lessons, target 14–15 Jan 2027
- English: 34 lectures, flexible pace
- History: 12 lessons, flexible pace
- Default sleep: 23:00–08:00

All dates, tasks, lesson durations, sleep times and schedule entries are editable in the app. Recurring lesson slots are marked as drafts until confirmed.

## Supabase
A separate Supabase project is used. The `study_plans` table stores one JSON plan per authenticated user and RLS restricts access to the owner's row. The publishable key is safe for client use; never add a service-role key to the app.

## Android
GitHub Actions builds a debug APK on pushes to main or manual workflow dispatch. Open Actions → Build Android APK → latest run → Artifacts → study-planner-debug-apk.

## Web
Connect this repository to a separate Vercel project with framework preset Other, root directory `./`, and no build command/output directory (static hosting).