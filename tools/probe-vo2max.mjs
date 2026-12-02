// Range-limit and density probe for /metrics-service/metrics/maxmet/daily. Key from Keychain, never printed.
// Prints status codes and counts only, never a health value.
import { execFileSync } from "node:child_process";
const key = execFileSync("/usr/bin/security", ["find-generic-password", "-s", "garmin-personal-api", "-w"]).toString().trim();
const B = "https://personal.connectapi.garmin.com";
const tokRes = await fetch(B + "/personalapitoken-service/personal-api/personal-api-key/token", { method: "POST", headers: { Authorization: "ApiKey " + key } });
console.log("token status", tokRes.status);
if (tokRes.status !== 200) process.exit(1);
const tok = (await tokRes.text()).trim().replace(/^"|"$/g, "");
const day = 864e5;
const iso = (t) => new Date(t).toISOString().slice(0, 10);
const to = Date.parse(iso(Date.now()) + "T00:00:00Z");
// 367 days is accepted, 370 is refused (probed 2026-12-02); 1 day and a far-past range show what an empty answer looks like.
for (const n of [1, 7, 31, 90, 365, 367, 370]) {
  const a = iso(to - (n - 1) * day), b = iso(to);
  const r = await fetch(`${B}/metrics-service/metrics/maxmet/daily/${a}/${b}`, { headers: { Authorization: "Bearer " + tok } });
  const t = await r.text();
  let info = `body ${t.length} chars`;
  try {
    const j = JSON.parse(t);
    if (Array.isArray(j)) info = `${j.length} items (${(100 * j.length / n).toFixed(0)}% of ${n} days), run ${j.filter((x) => x.generic).length}, bike ${j.filter((x) => x.cycling).length}`;
  } catch { /* keep the length */ }
  console.log(n, "days:", r.status, info);
}
const old = await fetch(`${B}/metrics-service/metrics/maxmet/daily/2000-01-01/2000-01-31`, { headers: { Authorization: "Bearer " + tok } });
console.log("year 2000:", old.status, `body ${(await old.text()).length} chars`);
