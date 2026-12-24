#!/usr/bin/env node
// 產生 /cases/ 與案例內頁用的實站截圖（public/images/cases/）。
//   <slug>.webp      首頁，1440 寬；<slug>-800.webp 給手機與小格
//   <slug>-deep.webp 代表內頁，800 寬，插在案例內文對應段落
//
// 為什麼是截圖不是示意圖（2026-08-26）：案例頁不得放任何非真實的圖，抓的是各站當下的實際畫面。
// 網站改版後要重跑，否則圖會跟實站對不起來。拍壞的保留舊圖。
//
// 用法：node scripts/case-shots.mjs [只重拍的檔名…]，例如 folk folk-deep
// 本站改版上線前要先拍新畫面：SELF=http://127.0.0.1:4401 node scripts/case-shots.mjs arthurs arthurs-deep
// 相依：playwright 借用主機上 seo-ops 既有的安裝，sharp 用本 repo 的。
import pw from "/mnt/yao-care/seo-ops/node_modules/playwright/index.js";
import { createRequire } from "node:module";
import { readdirSync } from "node:fs";
import { resolve } from "node:path";
const root = resolve(import.meta.dirname, "..");
const pnpm = resolve(root, "node_modules/.pnpm");
const sharp = createRequire(resolve(pnpm, readdirSync(pnpm).find((d) => d.startsWith("sharp@")), "node_modules/sharp/package.json"))("sharp");
const OUT = resolve(root, "public/images/cases");
const SELF = process.env.SELF ?? "https://arthurs.tw";

// 第三欄是要捲到的文字：代表內頁的重點常在頁面下方，直接截頂端只會拍到頁首，圖就跟旁邊的文字對不起來。
// 錨點要挑得夠精確，例如 yao.care 用「透明度」會命中頁面標題，要用「各國差異與限制」。沒有就截頂端。
const shots = [
  ["arthurs", `${SELF}/`],
  ["evidencetoday", "https://evidencetoday.news/"],
  ["yao-care", "https://www.yao.care/"],
  ["crin-healthcare", "https://crinhealthcare.org/"],
  ["dreamer868", "https://www.dreamer868.com/"],
  ["appi-news", "https://appi.news/"],
  ["weiqi-kids", "https://www.weiqi.kids/"],
  ["folk", "https://folk.tw/"],
  ["sutta-io", "https://sutta.io/"],
  ["olderkkk", "https://www.olderkkk.com/"],
  ["vuko", "https://www.vuko.life/"],
  ["twdro", "https://twdro.net/"],
  ["yao-care-deep", "https://www.yao.care/medical/txgnn/methodology/", "各國差異與限制"],
  ["vuko-deep", "https://www.vuko.life/guides/binaural-beats-for-sleep.html", "參考"],
  ["twdro-deep", "https://twdro.net/rules/compare/", "比較"],
  ["sutta-io-deep", "https://sutta.io/topics/marana/"],
  ["folk-deep", "https://folk.tw/deities/mazu", "來源"],
  ["dreamer868-deep", "https://www.dreamer868.com/articles/family-story-42/", "化名"],
  ["appi-news-deep", "https://appi.news/articles/taiwan-health-data-why-now/", "風險與限制"],
  ["evidencetoday-deep", "https://evidencetoday.news/articles/autonomic-nervous-dysfunction-anxiety-guide/", "參考"],
  ["crin-healthcare-deep", "https://crinhealthcare.org/case-studies/ndmc-kaohsiung/", "成果"],
  ["olderkkk-deep", "https://www.olderkkk.com/method/", "就醫"],
  ["arthurs-deep", `${SELF}/updates/`],
  // weiqi-kids 沒有代表內頁，只有首圖，內文不插圖。
];
const only = process.argv.slice(2);
const browser = await pw.chromium.launch();
let failed = 0;
for (const [name, url, anchor] of shots.filter(([n]) => !only.length || only.includes(n))) {
  const deep = name.endsWith("-deep");
  const ctx = await browser.newContext({ viewport: deep ? { width: 1280, height: 800 } : { width: 1440, height: 900 }, locale: "zh-TW" });
  // 巡拍不得灌進各站的流量統計。
  await ctx.route(/google-analytics|googletagmanager|doubleclick|clarity\.ms|facebook\.net/, (r) => r.abort());
  const p = await ctx.newPage();
  try {
    const res = await p.goto(url, { waitUntil: "load", timeout: 60000 });
    if (!res.ok()) throw new Error(`HTTP ${res.status()}`);
    await p.waitForTimeout(2500);
    if (anchor) {
      const el = p.locator(`text=${anchor}`).first();
      if (await el.count()) { await el.scrollIntoViewIfNeeded(); await p.waitForTimeout(1200); }
    }
    const png = await p.screenshot({ timeout: 60000 });
    const info = await sharp(png).resize(deep ? 800 : 1440).webp({ quality: 80 }).toFile(`${OUT}/${name}.webp`);
    if (!deep) await sharp(png).resize(800).webp({ quality: 78 }).toFile(`${OUT}/${name}-800.webp`);
    console.log(`ok ${name} ${info.width}x${info.height} ${Math.round(info.size / 1024)}KB`);
  } catch (e) { failed++; console.log(`失敗（保留舊圖）${name} ${e.message.slice(0, 80)}`); }
  await ctx.close();
}
await browser.close();
process.exitCode = failed ? 1 : 0;
