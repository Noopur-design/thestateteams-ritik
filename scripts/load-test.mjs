// Asks a server many times at once and says how fast it answers. Only for servers of your own: a hosting may see it as an attack.
//
//   node scripts/load-test.mjs http://localhost:3100 [--seconds 10] [--users 20] [--paths /,/pricing,/api/ready]
import { parseArgs } from "node:util";

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    seconds: { type: "string", default: "10" },
    users: { type: "string", default: "20" },
    paths: { type: "string", default: "/,/services,/pricing,/portfolio,/get-in-touch,/api/health,/api/ready" },
  },
});
const address = positionals[0];
if (!address || !URL.canParse(address)) {
  console.error("Which server? node scripts/load-test.mjs http://localhost:3100");
  process.exit(1);
}

const at = (sorted, part) => sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * part))] ?? 0;
const results = [];
for (const path of values.paths.split(",")) {
  const times = [];
  let errors = 0;
  const started = performance.now();
  const end = started + Number(values.seconds) * 1000;
  const user = async () => {
    while (performance.now() < end) {
      const begin = performance.now();
      try {
        const response = await fetch(new URL(path, address), { signal: AbortSignal.timeout(15_000), redirect: "manual" });
        await response.arrayBuffer();
        if (response.status >= 400) errors++;
      } catch {
        errors++;
      }
      times.push(performance.now() - begin);
    }
  };
  await Promise.all(Array.from({ length: Number(values.users) }, user));
  const seconds = (performance.now() - started) / 1000;
  times.sort((a, b) => a - b);
  const [p50, p95, p99] = [0.5, 0.95, 0.99].map((part) => Math.round(at(times, part)));
  results.push({ path, requests: times.length, "per second": Math.round(times.length / seconds), "p50 ms": p50, "p95 ms": p95, "p99 ms": p99, errors });
}
console.table(results);
if (results.some(({ errors }) => errors)) process.exitCode = 1;
