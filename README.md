# Garmy

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Dimagious/garmidian/HEAD/docs/banner-dark.svg">
  <img alt="Garmy (garmidian): your Garmin data, as a dashboard in your Obsidian notes"
       src="https://raw.githubusercontent.com/Dimagious/garmidian/HEAD/docs/banner-light.svg">
</picture>

[![License: MIT](https://img.shields.io/badge/license-MIT-7c5ce8)](https://github.com/Dimagious/garmidian/blob/main/LICENSE)
[![Obsidian 1.13+](https://img.shields.io/badge/Obsidian-1.13%2B-7c5ce8)](https://obsidian.md)
[![Languages](https://img.shields.io/badge/languages-7-7c5ce8)](#seven-languages)
[![Buy me a coffee](https://img.shields.io/badge/support-buy%20me%20a%20coffee-7c5ce8)](https://buymeacoffee.com/dimagious)
[![Video overview on YouTube](https://img.shields.io/badge/YouTube-2%20min%20overview-ff0000?logo=youtube&logoColor=white)](https://youtu.be/iQwe1YdaFCE)

**Paste a Garmin key. Pick what you care about. Get a dashboard in your note.**

Sleep, HRV, resting heart rate, Body Battery, steps, runs, rides, swims and strength sessions, drawn as cards, charts and year maps from your own Garmin data. About a minute from install to your first dashboard.

<img alt="The Garmy wizard in Obsidian: a Garmin key is pasted, a year of history loads in four parts, the user chooses what to show, previews the dashboard on their own numbers and creates the note, which then scrolls through recovery cards, charts, a year map by sport and monthly goals" src="https://raw.githubusercontent.com/Dimagious/garmidian/HEAD/docs/screens/film-wizard.gif" width="100%">

**Install:** Settings, **Community plugins**, **Browse**, search for **Garmy**. Garmy draws its blocks with [Dashy](https://github.com/Dimagious/dashsidian), so install Dashy the same way. Then open the command palette and run **Garmy: Build a Garmin dashboard**.

### Watch the 2 minute overview

[<img alt="Garmy video overview on YouTube: the wizard's library of eleven dashboards, with a play button" src="https://raw.githubusercontent.com/Dimagious/garmidian/HEAD/docs/screens/video-overview.jpg" width="560">](https://youtu.be/iQwe1YdaFCE)

From the Garmin key to a finished dashboard, on my own data. [Watch on YouTube](https://youtu.be/iQwe1YdaFCE).

[Website](https://dimagious.github.io/garmidian/) · [Guides](https://dimagious.github.io/garmidian/guides/) · [Get a Garmin Personal API key](https://dimagious.github.io/garmidian/guides/garmin-personal-api-key/) · [Changelog](https://github.com/Dimagious/garmidian/blob/main/CHANGELOG.md)

## Why you might want it

**You do not have to learn a query language.** Garmy writes the dashboard for you, out of ordinary Dashy blocks in an ordinary note. You can read it, edit it, move it to your home page, or stop using the plugin and keep everything.

**It only shows what you actually have.** No swimming cards if you never swim. No year map after three days of data. Charts and week-over-week comparisons appear once there is enough history to mean something, and monthly goals come from your own last 28 days, not from someone else's numbers.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Dimagious/garmidian/HEAD/docs/screens/dashboard-1-dark.png">
  <img alt="Recovery cards in an Obsidian note: sleep score, sleep duration, HRV, Body Battery, resting heart rate and stress" src="https://raw.githubusercontent.com/Dimagious/garmidian/HEAD/docs/screens/dashboard-1-light.png">
</picture>

**A year of history takes seconds.** Garmy reads Garmin's official Personal API in about 17 requests, saves one plain note per day, and from then on your dashboards work offline.

<p>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Dimagious/garmidian/HEAD/docs/screens/dashboard-3-dark.png">
    <img alt="Sleep, Body Battery, HRV and resting heart rate charts with a steps card, a 10,000-step streak and daily steps as bars" src="https://raw.githubusercontent.com/Dimagious/garmidian/HEAD/docs/screens/dashboard-3-light.png" width="49%">
  </picture>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Dimagious/garmidian/HEAD/docs/screens/dashboard-5-dark.png">
    <img alt="This week's run, bike, swim and strength cards, weekly training minutes as stacked bars and a month calendar" src="https://raw.githubusercontent.com/Dimagious/garmidian/HEAD/docs/screens/dashboard-5-light.png" width="49%">
  </picture>
</p>

**It stays fresh.** Garmy syncs shortly after Obsidian starts and then every 6, 12 or 24 hours (your choice, or off). The three most recent days are rewritten on every sync, because a day is not finished until it is over.

**It grows with you.** A dashboard built after three days is small. A month later, run **Rebuild the dashboard in this note**: Garmy regenerates only its own part, adds the charts, year maps and goals that were not possible before, picks up a sport you started since, and leaves everything you wrote around it alone.

<img alt="A dashboard built from six days of data shows a few cards and a note that charts come after a week; after the rebuild command it shows recovery cards, week-over-week comparisons, charts, a year map and monthly goals, and the text around it is unchanged" src="https://raw.githubusercontent.com/Dimagious/garmidian/HEAD/docs/screens/film-rebuild.gif" width="100%">

## Eleven dashboards

The third step of the wizard is a library. Cards the data cannot fill yet are greyed out and say what they wait for, so the list is yours: lifting has no distance, a swim page counts in yards in miles mode, and a sport you never do is not offered.

<img alt="The wizard choice step: the cards Everything, Sleep, Run, Triathlon, Race build and Weekly review are selected one after another" src="https://raw.githubusercontent.com/Dimagious/garmidian/HEAD/docs/screens/film-library.gif" width="70%">

| Dashboard | What it shows | Needs |
|---|---|---|
| Everything | Recovery, movement and training in one dashboard | any data |
| Morning glance | Four numbers from last night with two weeks behind each, small enough for a home page | any data |
| Sleep | Score and duration, nights above 80, a streak of 7 hour nights, a year map, night blood oxygen and respiration charts | sleep score or duration |
| HRV and recovery | HRV, resting heart rate, Body Battery and stress against your usual | one of those |
| Steps | Daily average, 10,000 step streaks, the month and a goal for it, weekly averages, a year map | steps |
| Run, Bike, Swim, Strength | One sport: this week, this month, the longest, sessions, weekly volume, a goal, and the recovery signals that fit it | that sport |
| Triathlon | Swim, bike and run side by side, bike-then-run days, a year map by sport | two of the three |
| Race build | Days to the start, four weeks against the four before, how your body takes it | a race date or a folder |
| Weekly review | For a weekly note: that week against your usual | any data |
| Monthly review | For a monthly note: that month day by day | any data |
| Year so far | Totals, the longest effort per sport, months side by side, a year map | 60 days |

The kind is stored in the note, so **Rebuild the dashboard in this note** builds the same kind again. A weekly or monthly review is named for its period (`2026-W45`, `2026-11`) because that name is how Dashy knows which days it counts; if you already keep weekly notes, use **Insert into the current note** inside one. The [guides](https://dimagious.github.io/garmidian/guides/) go through each: [the library](https://dimagious.github.io/garmidian/guides/garmin-dashboard-templates-obsidian/), [running](https://dimagious.github.io/garmidian/guides/garmin-running-dashboard-obsidian/), [weekly review](https://dimagious.github.io/garmidian/guides/obsidian-weekly-review-garmin/), [race build](https://dimagious.github.io/garmidian/guides/garmin-race-countdown-obsidian/) and [steps](https://dimagious.github.io/garmidian/guides/garmin-steps-streak-obsidian/).

## Seven languages

The wizard, settings and notices follow Obsidian's language and fall back to English: English, Russian, Spanish, German, French, Portuguese (Brazil) and Japanese. The words inside the dashboard are chosen separately, so you can keep an English interface and a dashboard in your own language.

<img alt="The first step of the wizard in English, German, French, Spanish, Portuguese, Japanese and Russian" src="https://raw.githubusercontent.com/Dimagious/garmidian/HEAD/docs/screens/film-languages.gif" width="70%">

<sub>Translations other than English and Russian were machine-assisted and are open to correction by native speakers: [open an issue](https://github.com/Dimagious/garmidian/issues).</sub>

## Already keep Garmin numbers in your notes?

If Garmin Health Sync or your own script writes metrics such as `steps` or `sleep_score` into daily notes, the first step of the wizard can find those folders and build the dashboard from them. No key, no loading. Notes need a date in the name (`2026-11-06`, or the format of your daily notes from Daily notes or Periodic Notes, for example `06.11.2026`) and at least two known metrics. Formats with month or weekday names are not read.

## What it writes

One note per day in `Garmy/data`, with these properties when Garmin has them: `steps`, `resting_hr`, `stress`, `sleep_score`, `sleep_duration`, `hrv`, `spo2_avg`, `spo2_low`, `resp_avg` and `resp_low` (blood oxygen in percent and respiration in breaths per minute during the night, average and lowest), `body_battery` (the day's highest value), `vo2max_run` and `vo2max_bike` (only on days Garmin recomputed them; load your history again in the wizard to fill in past days), and per sport `run_km`, `run_min`, `bike_km`, `bike_min`, `swim_km`, `swim_min`, `strength_min`. Folders are configurable.

**Kilometers or miles.** Choose in the wizard (More options) or in settings. In miles mode the distances are `run_mi`, `bike_mi` and `swim_yd`, because a pool is measured in yards. A fresh install on an en-US machine starts in miles, everything else in kilometers. Switching converts the notes already on disk, asks Garmin for nothing, and keeps both sets of properties, so you can switch back. Run **Rebuild the dashboard in this note** to redraw a dashboard in the new unit.

A dashboard note sits between two comment markers (`%% garmy:start %%` and `%% garmy:end %%`) with its choices, including which dashboard it is, in one `garmy` property, which is how the rebuild knows what to do.

## What it does not do

- **No Training Readiness.** Garmin's Personal API does not provide it.
- **No full daily distance.** The range endpoints report walking distance only, so Garmy does not write `distance_km` rather than show a wrong number.
- **Not tested on a phone yet.** The plugin is not desktop-only and uses only Obsidian's own APIs, but nobody has run it on an iPhone or Android device, so treat mobile as unverified.
- **Not a coach.** It draws your numbers. It does not interpret them.

## Disclosures

- **Account and key.** You need a Garmin Connect account and a Personal API key you create yourself. Garmin describes the Personal API as meant for individuals who want programmatic access to their own data, and not for commercial applications serving multiple end users. Garmy has no server and no accounts: it runs on your computer with your own key, it is free, and any donation is voluntary. Read the terms you accept when you create a key.
- **Attribution.** Every dashboard names Garmin as its data source right under the title, as Garmin's API brand guidelines ask. Keep that line if you share a screenshot. If Garmin rejects the key (it expires after the lifetime you chose), Garmy says so once and settings offer **Replace key**.
- **Network.** The plugin contacts `personal.connectapi.garmin.com` and nothing else: once to exchange the key for a 24 hour token, then to read your own data. It uses Obsidian's `requestUrl`. There is no telemetry, no analytics and no ads.
- **Your data.** Health data stays in your vault. If your vault is synced (iCloud, git, Obsidian Sync), the daily notes sync with it, like any other note.
- **Secrets.** The key lives in Obsidian's secure storage, never in a note or `data.json`. The token stays in memory.
- **Support.** Garmy is free and nothing is locked behind a payment. If it saves you time, [you can buy me a coffee](https://buymeacoffee.com/dimagious); the plugin itself shows no ads and no donation prompts.
- **Files.** The plugin creates notes in the data folder and the dashboard folder you configure, and changes only the dashboard part of a note you ask it to rebuild. The only time it looks across the whole vault is when you click **Look for those notes**: it reads note properties from Obsidian's cache to find folders that already hold Garmin numbers, opens no file, and keeps nothing.

Garmy is an independent project and is not affiliated with, endorsed by or sponsored by Garmin. Garmin and Garmin Connect are trademarks of Garmin Ltd. or its subsidiaries.

<sub>Every picture and clip above is the real plugin running in real Obsidian, on generated demo data that is nobody's health data (`npm run capture`).</sub>

## Requirements

Obsidian 1.13.0 or newer, the [Dashy](https://github.com/Dimagious/dashsidian) plugin, and a Garmin Personal API key.

## Development

```bash
npm install
npm run lint && npm run typecheck && npm test && npm run build
npm run e2e                       # real Obsidian, fake Garmin (needs macOS Obsidian and a Dashy build, see CLAUDE.md)
GARMIN_LIVE=1 npm run e2e -- e2e/live.spec.ts   # real Garmin, key from the Keychain (service garmin-personal-api)
npm run capture                   # retake the README pictures and clips (needs ffmpeg)
npm run listing                   # rebuild the community directory pictures in docs/listing from the capture
npm run site:check && npm run site:assemble   # the website in site/, deployed to GitHub Pages on a release tag
```

Layers: `src/core` (mapping, data profile, dashboard composer, no I/O), `src/api` (client with injected transport), `src/i18n` (one file per language), `src/app` (wizard, note storage, sync, settings), `src/main.ts`. [Changelog](https://github.com/Dimagious/garmidian/blob/main/CHANGELOG.md).

MIT licensed.
