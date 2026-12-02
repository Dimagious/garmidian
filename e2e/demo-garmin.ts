import type { FakeHandle, ObsidianHelpers } from "obsidian-plugin-dev-kit/e2e";

/**
 * A believable year of Garmin data for pictures and clips. Nobody's real numbers: a seeded generator
 * with weekly rhythm, a slow fitness trend and a training week (swim Monday, run Tuesday and Thursday,
 * strength Wednesday, bike Saturday, long run Sunday). Same seed, same year, every time.
 */
export function installDemoGarmin(obsidian: ObsidianHelpers, days: number, delayMs = 0, opts: { swim?: boolean } = {}): Promise<FakeHandle> {
    // The factory runs in the page: it cannot see anything of this file, so everything comes through `arg`.
    return obsidian.replace("garmidian", "http", (arg: { days: number; delay: number; swim: boolean }) => {
        const { days: n, delay, swim } = arg;
        let seed = 20261106;
        const rnd = (): number => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
        const noise = (amp: number): number => (rnd() - 0.5) * 2 * amp;
        const clamp = (v: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, v));
        const pad = (x: number): string => String(x).padStart(2, "0");
        const total = n;

        interface Day { date: string; steps: number; rhr: number; stress: number; sleepSecs: number; sleepScore: number; hrv: number; battery: number; vo2: number; spo2: number; spo2Low: number; resp: number; respLow: number }
        const dayRows: Day[] = [];
        const acts: Array<{ activityType: { typeKey: string }; startTimeLocal: string; distance: number; duration: number }> = [];
        let prevHard = 0;
        for (let i = 0; i < total; i++) {
            const d = new Date(Date.now() - (total - 1 - i) * 864e5);
            const date = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
            const dow = d.getDay(); // 0 Sunday
            const progress = i / Math.max(1, total - 1);
            let hard = 0;
            // the last days are always a full training week, so a picture taken on any weekday has numbers in every card
            const recent = i >= total - 8;
            const add = (typeKey: string, hour: number, meters: number, secs: number): void => { acts.push({ activityType: { typeKey }, startTimeLocal: `${date} ${pad(hour)}:10:00`, distance: Math.round(meters), duration: Math.round(secs) }); };
            let runBoost = 0;
            if (swim !== false && dow === 1 && (rnd() < 0.75 || recent)) { const km = 1.5 + rnd() * 1.2; add("lap_swimming", 7, km * 1000, km * 10 * 120 + noise(120)); hard += 0.5; }
            if (dow === 2 && (rnd() < 0.88 || recent)) { const km = 6 + rnd() * 3 + progress * 1.5; add("running", 6, km * 1000, km * (350 - progress * 14 + noise(12))); hard += 1; runBoost = 3500; }
            if (dow === 3 && (rnd() < 0.65 || recent)) { add("strength_training", 18, 0, 2700 + rnd() * 1200); hard += 0.6; }
            if (dow === 4 && (rnd() < 0.85 || recent)) { const km = 8 + rnd() * 4 + progress * 2; add("running", 6, km * 1000, km * (345 - progress * 14 + noise(12))); hard += 1.2; runBoost = 5000; }
            if (dow === 6 && (rnd() < 0.6 || recent)) { const km = 40 + rnd() * 35; add("cycling", 8, km * 1000, (km / (25 + rnd() * 5)) * 3600); hard += 1.4; if (i % 3 === 0 || recent) add("running", 12, 5000, 1650); }
            if (dow === 0 && (rnd() < 0.8 || recent)) { const km = 14 + rnd() * 7 + progress * 3; add("running", 8, km * 1000, km * (355 - progress * 15 + noise(12))); hard += 2; runBoost = 9000; }
            const weekend = dow === 0 || dow === 6;
            const sleepH = clamp(6.7 + (weekend ? 0.6 : 0) + noise(0.55) - prevHard * 0.08, 5.4, 9);
            const sleepScore = Math.round(clamp(66 + (sleepH - 6.5) * 9 + noise(5) + progress * 4, 52, 97));
            dayRows.push({
                date,
                steps: Math.round(clamp(7600 + (weekend ? 1400 : 0) + runBoost + noise(2300), 1800, 24000)),
                rhr: Math.round(clamp(55 - progress * 6 + noise(1.6) + prevHard * 0.6, 44, 62)),
                stress: Math.round(clamp(24 + (weekend ? -4 : 3) + noise(6) + prevHard, 12, 48)),
                sleepSecs: Math.round(sleepH * 3600),
                sleepScore,
                hrv: Math.round(clamp(46 + progress * 14 + noise(5) - prevHard * 2.5, 30, 78)),
                battery: Math.round(clamp(58 + sleepScore * 0.32 + noise(6), 48, 99)),
                vo2: Math.round((49 + progress * 3 + noise(0.4)) * 10) / 10,
                spo2: Math.round(clamp(95.5 + noise(0.9), 92, 99) * 10) / 10,
                spo2Low: Math.round(clamp(88 + noise(2.5) + (sleepH - 7) * 1.2, 80, 94)),
                resp: Math.round(clamp(14.2 + noise(0.7) + prevHard * 0.3, 12, 18) * 10) / 10,
                respLow: Math.round(clamp(10.5 + noise(1), 8, 13)),
            });
            prevHard = hard;
        }
        const within = (url: string): Day[] => {
            const q = new URL(url);
            const a = q.searchParams.get("startDate") ?? url.split("/").slice(-2)[0] ?? "";
            const b = q.searchParams.get("endDate") ?? url.split("/").slice(-1)[0] ?? "";
            return dayRows.filter((d) => d.date >= a && d.date <= b);
        };
        const respond = (req: { url: string; method: string }): Promise<{ status: number; text: string }> => {
            const json = (v: unknown): Promise<{ status: number; text: string }> => Promise.resolve({ status: 200, text: JSON.stringify(v) });
            if (req.method === "POST") return Promise.resolve({ status: 200, text: "demo.jwt" });
            const u = req.url;
            if (u.includes("dailysummaries")) return json({ data: within(u).map((d) => ({ calendarDate: d.date, movement: { steps: { value: d.steps, distanceInMeters: d.steps * 0.75 } }, heartRate: { restingValue: d.rhr }, stress: { avgLevel: d.stress }, bodyBattery: { maxValue: d.battery, minValue: 22 } })) });
            if (u.includes("dailySleepSummariesByDate")) return json(within(u).map((d) => ({ calendarDate: d.date, sleepTimeSeconds: d.sleepSecs, sleepScores: { overall: { value: d.sleepScore } }, averageSpO2Value: d.spo2, lowestSpO2Value: d.spo2Low, averageRespirationValue: d.resp, lowestRespirationValue: d.respLow })));
            if (u.includes("hrv/daily")) return json({ hrvSummaries: within(u).map((d) => ({ calendarDate: d.date, lastNightAvg: d.hrv })) });
            if (u.includes("maxmet/daily")) {
                // like the real endpoint: an entry only on the days Garmin recomputed it, which are days with a run or a ride
                const on = (d: Day, type: string): boolean => acts.some((x) => x.startTimeLocal.slice(0, 10) === d.date && x.activityType.typeKey === type);
                return json(within(u).filter((d) => on(d, "running") || on(d, "cycling")).map((d) => ({
                    generic: on(d, "running") ? { calendarDate: d.date, vo2MaxValue: Math.round(d.vo2), vo2MaxPreciseValue: d.vo2, sport: "RUNNING" } : null,
                    cycling: on(d, "cycling") ? { calendarDate: d.date, vo2MaxValue: Math.round(d.vo2 - 4), vo2MaxPreciseValue: Math.round((d.vo2 - 4) * 10) / 10, sport: "CYCLING" } : null,
                })));
            }
            if (u.includes("activities/search")) {
                const q = new URL(u);
                const start = Number(q.searchParams.get("start") ?? "0");
                const a = q.searchParams.get("startDate") ?? "";
                const b = q.searchParams.get("endDate") ?? "";
                return json(acts.filter((x) => x.startTimeLocal.slice(0, 10) >= a && x.startTimeLocal.slice(0, 10) <= b).slice(start, start + 200));
            }
            return Promise.resolve({ status: 404, text: "" });
        };
        return (req: { url: string; method: string }) => (delay ? new Promise((r) => setTimeout(r, delay)).then(() => respond(req)) : respond(req));
    }, { days, delay: delayMs, swim: opts.swim ?? true });
}
