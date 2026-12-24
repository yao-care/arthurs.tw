import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { pathToFileURL } from "node:url";
import headingFont, { FONT_URL, headings } from "./heading-font.mjs";

const page = (body) => `<head><link rel="preload" href="${FONT_URL}" as="font"><style>@font-face{font-family:"Arthurs Heading";src:url("${FONT_URL}") format("woff2")}</style></head><body>${body}</body>`;
async function build(body, options) {
  const dir = mkdtempSync(`${tmpdir()}/hf-`) + "/";
  writeFileSync(`${dir}index.html`, page(body));
  const warned = [];
  await headingFont(options).hooks["astro:build:done"]({ dir: pathToFileURL(dir), logger: { info() {}, warn: (m) => warned.push(m) } });
  return { dir, html: readFileSync(`${dir}index.html`, "utf8"), warned };
}

test("只收 h1、h2 與 hf 的字，巢狀標籤與實體字元都算進去", () => {
  const h = headings('<h1 id=a>甲<span>乙</span><br>&amp;</h1><p>丙</p><a class="x hf">丁<b>戊</b></a><p>己</p><script>"<h2>庚</h2>"</script>');
  assert.deepEqual(h.map((x) => x.text), ["甲乙&", "丁戊"]);
});
test("新標題的字自動進字型檔，檔名跟著內容變", async () => {
  const a = await build("<h1>網站健檢</h1>"), b = await build("<h1>網站健檢</h1><h2>憑證龜裂</h2>");
  const [fa, fb] = [a, b].map((x) => readdirSync(`${x.dir}fonts`)[0]);
  assert.notEqual(fa, fb);
  assert.ok(b.html.includes(`/fonts/${fb}`) && !b.html.includes(FONT_URL));
});
test("字型沒有的字：該標題整段改用系統字型，其他標題不受影響", async () => {
  const { html, warned } = await build('<h1 class="t">網站\u{2A6D6}</h1><h2>常見問題</h2>');
  assert.ok(html.includes('<h1 class="sf t">') && html.includes("<h2>常見問題</h2>"));
  assert.equal(warned.length, 1);
});
test("切字失敗：拿掉字型宣告，不丟錯誤", async () => {
  const { html, warned } = await build("<h1>網站</h1>", { source: "/不存在" });
  assert.ok(!html.includes("arthurs-heading") && html.includes("<h1>網站</h1>"));
  assert.equal(warned.length, 1);
});
