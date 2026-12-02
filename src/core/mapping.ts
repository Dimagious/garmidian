// Personal API responses -> frontmatter fields. Pure functions, no network.
import { SPORTS, type Units } from "./catalog";
import type { DayRecord } from "./types";
import { fromMeters } from "./units";

type Json = unknown;
const rec = (v: Json): Record<string, Json> | null => (v !== null && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, Json>) : null);
const arr = (v: Json): Json[] => (Array.isArray(v) ? v : []);
const num = (v: Json): number | null => (typeof v === "number" && Number.isFinite(v) ? v : null);
const str = (v: Json): string | null => (typeof v === "string" ? v : null);

export type DayMap = Map<string, Record<string, number | string>>;

function slot(days: DayMap, date: string): Record<string, number | string> {
  let d = days.get(date);
  if (!d) { d = {}; days.set(date, d); }
  return d;
}

/**
 * /usersummary-service/v2/dailysummaries -> steps, resting_hr, stress, body_battery (the day's highest value).
 * Distance is deliberately not read: the range endpoints only report walking distance, while the
 * full daily distance exists only in the per-day endpoint (one request per day).
 */
export function mapDailySummaries(json: Json, days: DayMap): void {
  for (const item of arr(rec(json)?.data)) {
    const r = rec(item);
    const date = str(r?.calendarDate);
    if (!r || !date) continue;
    const out = slot(days, date);
    const steps = rec(rec(r.movement)?.steps);
    const stepsVal = num(steps?.value);
    if (stepsVal !== null) out.steps = stepsVal;
    const rhr = num(rec(r.heartRate)?.restingValue);
    if (rhr !== null) out.resting_hr = rhr;
    const stress = num(rec(r.stress)?.avgLevel);
    if (stress !== null && stress >= 0) out.stress = stress; // -1 means "not measured"
    const battery = num(rec(r.bodyBattery)?.maxValue);
    if (battery !== null) out.body_battery = battery;
  }
}

/** "7h 43min", same text Garmin Health Sync writes, so existing templates read it */
export function formatDuration(seconds: number): string {
  const total = Math.round(seconds / 60);
  return `${Math.floor(total / 60)}h ${total % 60}min`;
}

// Plausible ranges for a night reading. Garmin sends 0 or a negative number for "not measured", and a sensor glitch can send worse.
const SPO2_RANGE: readonly [number, number] = [50, 100]; // percent
const RESP_RANGE: readonly [number, number] = [4, 60]; // breaths per minute

/** One reading rounded to one decimal, or null when it is missing or outside the range. */
function reading(v: Json, [lo, hi]: readonly [number, number]): number | null {
  const n = num(v);
  return n !== null && n >= lo && n <= hi ? Math.round(n * 10) / 10 : null;
}

/**
 * /sleep-service/sleep/dailySleepSummariesByDate -> sleep_score, sleep_duration, and the night's blood oxygen and
 * breathing (spo2_avg, spo2_low, resp_avg, resp_low). The highs are not kept: the highest SpO2 is nearly always 99 or 100
 * and the highest respiration is a movement spike, so neither says anything a chart could show.
 */
export function mapSleep(json: Json, days: DayMap): void {
  for (const item of arr(json)) {
    const r = rec(item);
    const date = str(r?.calendarDate);
    if (!r || !date) continue;
    const found: Record<string, number> = {};
    const score = num(rec(rec(r.sleepScores)?.overall)?.value);
    const secs = num(r.sleepTimeSeconds);
    if (score !== null) found.sleep_score = score;
    const night: [string, Json, readonly [number, number]][] = [
      ["spo2_avg", r.averageSpO2Value, SPO2_RANGE], ["spo2_low", r.lowestSpO2Value, SPO2_RANGE],
      ["resp_avg", r.averageRespirationValue, RESP_RANGE], ["resp_low", r.lowestRespirationValue, RESP_RANGE],
    ];
    for (const [field, raw, range] of night) {
      const v = reading(raw, range);
      if (v !== null) found[field] = v;
    }
    if (!secs && !Object.keys(found).length) continue;
    const out = slot(days, date);
    Object.assign(out, found);
    if (secs) out.sleep_duration = formatDuration(secs);
  }
}

/** /hrv-service/hrv/daily/{from}/{to} -> hrv (last night average) */
export function mapHrv(json: Json, days: DayMap): void {
  for (const item of arr(rec(json)?.hrvSummaries)) {
    const r = rec(item);
    const date = str(r?.calendarDate);
    const v = num(r?.lastNightAvg);
    if (date && v !== null) slot(days, date).hrv = v;
  }
}

const VO2_MAX = 100; // far above Garmin's scale, so anything over it is not a reading

/** One entry's reading: the precise value when there is one, else the whole-number one. Zero and nonsense are no reading. */
function vo2Value(entry: Record<string, Json> | null): number | null {
  const v = num(entry?.vo2MaxPreciseValue) ?? num(entry?.vo2MaxValue);
  return v !== null && v > 0 && v <= VO2_MAX ? Math.round(v * 10) / 10 : null;
}

/**
 * /metrics-service/metrics/maxmet/daily/{from}/{to} -> vo2max_run (`generic`) and vo2max_bike (`cycling`).
 * Garmin lists only the days it recomputed, and a day without cycling has `cycling: null`, so a field is written
 * only where a value exists. The precise value (one decimal) is used: the whole-number one makes a line chart a staircase.
 */
export function mapVo2Max(json: Json, days: DayMap): void {
  for (const item of arr(json)) {
    const r = rec(item);
    if (!r) continue;
    for (const [key, field] of [["generic", "vo2max_run"], ["cycling", "vo2max_bike"]] as const) {
      const entry = rec(r[key]);
      const date = str(entry?.calendarDate) ?? str(r.calendarDate);
      const v = vo2Value(entry);
      if (date && v !== null) slot(days, date)[field] = v;
    }
  }
}

const SPORT_OF: Record<string, string> = {
  running: "run", trail_running: "run", treadmill_running: "run", track_running: "run", virtual_run: "run", street_running: "run",
  cycling: "bike", road_biking: "bike", indoor_cycling: "bike", mountain_biking: "bike", gravel_cycling: "bike", virtual_ride: "bike", e_bike_fitness: "bike",
  lap_swimming: "swim", open_water_swimming: "swim",
  strength_training: "strength",
};

/**
 * activities/search -> run_km, run_min, bike_km, ... summed per local day. Multi-sport is not split.
 * With `units` imperial the distances are run_mi, bike_mi and swim_yd instead.
 */
export function mapActivities(json: Json, days: DayMap, units: Units = "metric"): void {
  const totals = new Map<string, Record<string, number>>();
  for (const item of arr(json)) {
    const r = rec(item);
    const key = str(rec(r?.activityType)?.typeKey);
    const start = str(r?.startTimeLocal);
    const sport = key ? SPORT_OF[key] : undefined;
    if (!r || !start || !sport) continue;
    const date = start.slice(0, 10);
    const t = totals.get(date) ?? {};
    const meters = num(r.distance) ?? 0;
    const secs = num(r.duration) ?? 0;
    t[`${sport}_m`] = (t[`${sport}_m`] ?? 0) + meters;
    t[`${sport}_min`] = (t[`${sport}_min`] ?? 0) + secs / 60;
    totals.set(date, t);
  }
  for (const [date, t] of totals) {
    const out = slot(days, date);
    for (const [sport, def] of Object.entries(SPORTS)) {
      const meters = t[`${sport}_m`];
      if (def.dist && meters !== undefined) out[def.dist[units].field] = fromMeters(meters, def.dist[units].unit);
      const minutes = t[`${sport}_min`];
      if (minutes !== undefined) out[def.min] = Math.round(minutes);
    }
  }
}

export function toRecords(days: DayMap): DayRecord[] {
  return [...days.entries()].map(([date, fields]) => ({ date, fields })).sort((a, b) => a.date.localeCompare(b.date));
}
