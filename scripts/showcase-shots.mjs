#!/usr/bin/env node
// 依 src/lib/showcase.json 重拍首頁與 /service/ 用的實站畫面（public/images/showcase/*.webp）。
// 只拍已經上線的網址：各站改版上線後重跑一次就會換成新畫面，頁面程式不用改。
// 要換成別頁，改 showcase.json 那一筆的 url／scroll 就好。設計稿與本機預覽一律不收。
// 案例限 site.ts 的 CASES；畫面只裁切與壓縮，不修圖。/cases/ 的小圖仍由 case-shots.mjs 產生。
// 用法：node scripts/showcase-shots.mjs [只重拍的 name…]
//
// 欄位：kind 尺寸；width 改用別的視窗寬（等比例縮放）；scroll 往下捲幾 px；anchor＋offset 捲到某元素上方；element 只拍該元素；trim 選單下再多切幾 px；view 改用別的視窗高（首頁第一屏會跟著螢幕高度伸縮的站，設成「選單高＋trim＋裁切高」才不會切到底部的字）；hide 拍之前先藏起來的元素（只用來藏本站自己的固定列，不藏別站內容）。
// kind＝stage／stage-m 是首頁第一屏的放大畫面，會切掉該站自己的選單列。
import pw from "/mnt/yao-care/seo-ops/node_modules/playwright/index.js";
import { createRequire } from "node:module";
import { readdirSync, readFileSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";
const root = resolve(import.meta.dirname, "..");
const pnpm = resolve(root, "node_modules/.pnpm");
const sharp = createRequire(resolve(pnpm, readdirSync(pnpm).find((d) => d.startsWith("sharp@")), "node_modules/sharp/package.json"))("sharp");
const OUT = resolve(root, "public/images/showcase");
mkdirSync(OUT, { recursive: true });
const shots = JSON.parse(readFileSync(resolve(root, "src/lib/showcase.json"), "utf8"));
// 視窗寬、高、像素密度、輸出寬
const SIZE = {
  stage: [1360, 680, 1.25, 1700], "stage-m": [560, 430, 1.5, 840],
  d: [1440, 900, 1, 1440], t: [768, 1030, 1, 768], m: [390, 844, 2, 640], tall: [1100, 1290, 1.6, 1100],
};
const only = process.argv.slice(2);
// 本站的畫面在改版上線前先拍本機預覽：SELF=http://127.0.0.1:4401 node scripts/showcase-shots.mjs arthurs-check arthurs-log
const SELF = process.env.SELF;
const browser = await pw.chromium.launch();
let failed = 0;
for (const s of shots.filter((x) => !only.length || only.includes(x.name))) {
  if (SELF && s.slug === "arthurs") s.url = s.url.replace("https://arthurs.tw", SELF);
  else if (!/^https:\/\//.test(s.url)) throw new Error(`${s.name}：只收 https 的線上網址`);
  const [w0, h0, dpr, out] = SIZE[s.kind];
  const w = s.width ?? w0, h = Math.round((h0 * w) / w0);
  const stage = s.kind.startsWith("stage");
  const ctx = await browser.newContext({ viewport: { width: w, height: s.view ?? h + (stage ? 200 : 0) }, deviceScaleFactor: dpr, locale: "zh-TW" });
  // 巡拍不得灌進各站的流量統計。
  await ctx.route(/google-analytics|googletagmanager|doubleclick|clarity\.ms|facebook\.net/, (r) => r.abort());
  const page = await ctx.newPage();
  try {
    const res = await page.goto(s.url, { waitUntil: "load", timeout: 60000 });
    if (!res.ok()) throw new Error(`HTTP ${res.status()}`);
    await page.waitForTimeout(2500);
    if (s.hide) await page.addStyleTag({ content: `${s.hide}{display:none}` });
    let png;
    if (s.element) png = await page.locator(s.element).first().screenshot({ timeout: 60000 });
    else {
      const y = s.anchor
        ? await page.evaluate(([q, o]) => document.querySelector(q).getBoundingClientRect().top + scrollY - o, [s.anchor, s.offset ?? 0])
        : s.scroll ?? 0;
      if (y) { await page.evaluate((t) => scrollTo({ top: t, behavior: "instant" }), y); await page.waitForTimeout(1500); }
      const nav = stage ? await page.evaluate(() => {
        const e = document.querySelector("header");
        const b = e ? e.getBoundingClientRect().bottom : 0;
        return b > 0 && b < 160 ? Math.ceil(b) : 0;
      }) + (s.trim ?? 0) : 0;
      png = await page.screenshot({ timeout: 60000, clip: { x: 0, y: nav, width: w, height: h } });
    }
    const big = await sharp(png).resize(out).webp({ quality: 80 }).toFile(`${OUT}/${s.name}.webp`);
    if (s.kind === "d") await sharp(png).resize(800).webp({ quality: 78 }).toFile(`${OUT}/${s.name}-800.webp`);
    console.log(`ok ${s.name} ${big.width}x${big.height} ${Math.round(big.size / 1024)}KB`);
  } catch (e) { failed++; console.log(`失敗（保留舊圖）${s.name} ${e.message.slice(0, 80)}`); }
  await ctx.close();
}
await browser.close();
process.exitCode = failed ? 1 : 0;
