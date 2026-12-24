// 建置後守門：實際打開 dist 裡的字型檔，確認每個用標題字型的元素，字都在裡面；
// 含字型沒有的字的標題，必須整段標成系統字型（class sf）。違反就擋，避免標題混字型上線。
import { existsSync, readdirSync, readFileSync } from "node:fs";
import fontverter from "fontverter";
import { cmap, headings } from "./heading-font.mjs";
const root = process.argv[2] ?? "dist";
const fonts = new Map(), bad = [];
let checked = 0, system = 0;
for (const f of readdirSync(root, { recursive: true }).filter((x) => x.endsWith(".html"))) {
  const html = readFileSync(`${root}/${f}`, "utf8");
  const url = /@font-face\{[^}]*url\("(\/fonts\/arthurs-heading[^"]*)"\)/.exec(html)?.[1];
  if (!url) continue; // 切字失敗時整頁退回系統字型，沒有混字問題
  if (!existsSync(root + url)) { bad.push(`${f} 指向不存在的 ${url}`); continue; }
  if (!fonts.has(url)) fonts.set(url, cmap(await fontverter.convert(readFileSync(root + url), "truetype")));
  for (const h of headings(html)) {
    if (/class="[^"]*\bsf\b/.test(h.tag)) { system++; continue; }
    checked++;
    const miss = [...new Set(h.text)].filter((c) => !fonts.get(url).has(c));
    if (miss.length) bad.push(`${f}「${h.text.slice(0, 24)}」缺 ${miss.join("")}`);
  }
}
if (bad.length) { console.error(`[heading-font] ${bad.length} 處標題會混字型：\n` + bad.join("\n")); process.exit(1); }
console.log(`[heading-font] ✓ ${checked} 個標題的字都在字型檔裡，${system} 個整段用系統字型，字型檔 ${[...fonts.keys()].join("、") || "未使用"}`);
