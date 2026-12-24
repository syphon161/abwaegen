import fs from "node:fs";

const file = "AGENTS.md";
const text = fs.readFileSync(file, "utf8");

const today = new Intl.DateTimeFormat("de-DE", {
  timeZone: "Europe/Berlin",
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
}).format(new Date());

const next = text.replace(
  /(Heutiges Datum ist der )\d{2}\.\d{2}\.\d{4}(\.)/,
  `$1${today}$2`
);

if (next === text) {
  console.log(`[update-agents-date] already current: ${today}`);
  process.exit(0);
}

if (!/Heutiges Datum ist der \d{2}\.\d{2}\.\d{4}\./.test(next)) {
  console.error("[update-agents-date] date pattern not found in AGENTS.md");
  process.exit(1);
}

fs.writeFileSync(file, next, "utf8");
console.log(`[update-agents-date] updated to ${today}`);
