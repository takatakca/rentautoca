import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { gzipSync } from "node:zlib";

const root = process.cwd();
const limit = Number(process.env.RENTAUTO_ENTRY_GZIP_BUDGET_BYTES || 300 * 1024);
if (!Number.isFinite(limit) || limit <= 0) throw new Error("Invalid entry gzip budget");

const html = await readFile(resolve(root, "dist/index.html"), "utf8");
const moduleScripts = [...html.matchAll(/<script[^>]*type="module"[^>]*src="([^"]+\.js)"[^>]*><\/script>/g)]
  .map((match) => match[1]);
const entry = moduleScripts.find((src) => /\/assets\/index-[^/]+\.js$/.test(src)) ?? moduleScripts[0];
if (!entry) throw new Error("Could not resolve Vite entry script from dist/index.html");

const relative = entry.replace(/^\//, "");
const bytes = await readFile(resolve(root, "dist", relative));
const gzipBytes = gzipSync(bytes, { level: 9 }).length;

console.log(`Rentauto entry bundle: ${relative}`);
console.log(`Rentauto entry gzip: ${gzipBytes} bytes; budget: < ${limit} bytes`);

if (gzipBytes >= limit) {
  throw new Error(`Entry bundle gzip budget exceeded: ${gzipBytes} >= ${limit}`);
}
