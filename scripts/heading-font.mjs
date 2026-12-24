// 標題字型：每次建置依網站實際用到的字現切，不需要人工維護字表。
//
// 流程（astro build 收尾時自動跑）：
// 1. 掃 dist 所有頁面，收集會用標題字型的字：h1、h2，以及 class 帶 hf 的元素。
//    check-design.mjs 會擋下在這三種以外的地方使用 --font-heading 的 CSS，所以不會漏收。
// 2. 從母檔 assets/fonts/arthurs-heading-full.woff2 切出這些字，檔名帶內容雜湊，
//    字變了網址就變，瀏覽器不會拿到缺字的舊檔。
// 3. 母檔本身沒有的字（罕用字、日文漢字等）：含該字的那一個標題整段改用系統字型（加上 class sf），
//    同一個標題裡不會兩種字型混著出現。
// 切字失敗時整站標題退回系統字型並印警示，不擋下內容更新。
// 開發伺服器直接供應整份母檔，畫面和上線一致。
import { createHash } from "node:crypto";
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const SOURCE = new URL("../assets/fonts/arthurs-heading-full.woff2", import.meta.url);
export const FONT_URL = "/fonts/arthurs-heading.woff2"; // BaseLayout 寫這個網址，建置時換成帶雜湊的
const VOID = /^(?:area|base|br|col|embed|hr|img|input|link|meta|source|track|wbr)$/i;
const ENTITY = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
const decode = (s) => s.replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (m, e) =>
  e[0] === "#" ? String.fromCodePoint(/^#x/i.test(e) ? parseInt(e.slice(2), 16) : Number(e.slice(1))) : ENTITY[e] ?? m);

// 找出頁面裡每個用標題字型的元素：回傳開頭標籤的位置與裡面的純文字。
export function headings(html) {
  const found = [], stack = [];
  const re = /<!--[\s\S]*?-->|<(script|style|svg)\b[\s\S]*?<\/\1>|<(\/?)([a-z][\w-]*)((?:"[^"]*"|'[^']*'|[^>"'])*)>|([^<]+)/gi;
  for (const m of html.matchAll(re)) {
    if (m[5]) { for (const s of stack) if (s.hit) s.hit.text += m[5]; continue; }
    if (!m[3]) continue;
    const tag = m[3].toLowerCase();
    if (m[2]) {
      const i = stack.findLastIndex((s) => s.tag === tag);
      if (i >= 0) stack.length = i;
      continue;
    }
    if (VOID.test(tag) || m[4].endsWith("/")) continue;
    const cls = /\bclass=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i.exec(m[4]);
    const isHf = /(?:^|\s)hf(?:\s|$)/.test(cls?.[1] ?? cls?.[2] ?? cls?.[3] ?? "");
    const hit = tag === "h1" || tag === "h2" || isHf ? { at: m.index, tag: m[0], text: "" } : null;
    if (hit) found.push(hit);
    stack.push({ tag, hit });
  }
  for (const f of found) f.text = decode(f.text).replace(/\s+/g, "");
  return found;
}

// 整段退回系統字型：在開頭標籤加上 class sf。
const withClass = (tag) => /\bclass="/i.test(tag) ? tag.replace(/\bclass="/i, 'class="sf ')
  : /\bclass=/i.test(tag) ? tag.replace(/\bclass=([^\s>]+)/i, 'class="sf $1"') : tag.replace(/^<[\w-]+/, '$& class="sf"');

export default function headingFont({ source = SOURCE } = {}) {
  return {
    name: "arthurs-heading-font",
    hooks: {
      "astro:server:setup": ({ server }) => {
        server.middlewares.use(FONT_URL, (_req, res) => {
          res.setHeader("Content-Type", "font/woff2");
          res.end(readFileSync(source));
        });
      },
      "astro:build:done": async ({ dir, logger }) => {
        const root = fileURLToPath(dir);
        const pages = readdirSync(root, { recursive: true }).filter((f) => f.endsWith(".html"))
          .map((f) => ({ file: root + f, name: f, html: readFileSync(root + f, "utf8") }));
        for (const p of pages) p.heads = headings(p.html);
        const used = new Set(pages.flatMap((p) => p.heads.flatMap((h) => [...h.text])));
        for (let i = 33; i < 127; i++) used.add(String.fromCharCode(i));
        try {
          const require = createRequire(import.meta.url);
          const full = readFileSync(source);
          const have = cmap(await require("fontverter").convert(full, "truetype"));
          const font = await require("subset-font")(full, [...used].filter((c) => have.has(c)).join(""), {
            targetFormat: "woff2", keepFeatures: ["kern", "liga", "palt", "halt"], noHinting: true, notdefOutline: true,
          });
          const url = FONT_URL.replace(".woff2", `.${createHash("sha256").update(font).digest("hex").slice(0, 10)}.woff2`);
          mkdirSync(`${root}fonts`, { recursive: true });
          writeFileSync(root + url.slice(1), font);
          const fallback = [];
          for (const p of pages) {
            for (const h of p.heads.toReversed()) {
              const miss = [...new Set(h.text)].filter((c) => !have.has(c));
              if (!miss.length) continue;
              p.html = p.html.slice(0, h.at) + withClass(h.tag) + p.html.slice(h.at + h.tag.length);
              fallback.push(`${p.name}「${h.text.slice(0, 24)}」缺 ${miss.join("")}`);
            }
            writeFileSync(p.file, p.html.replaceAll(FONT_URL, url));
          }
          logger.info(`標題字型 ${[...used].filter((c) => have.has(c)).length} 字、${Math.round(font.length / 1024)} KB（${url}）`);
          if (fallback.length) logger.warn(`${fallback.length} 個標題含字型沒有的字，整段改用系統字型：${fallback.join("；")}`);
        } catch (e) {
          logger.warn(`標題字型切字失敗，全站標題改用系統字型：${e.message}`);
          for (const p of pages) writeFileSync(p.file, p.html
            .replace(/<link[^>]*rel="preload"[^>]*arthurs-heading[^>]*>/g, "")
            .replace(/@font-face\s*\{[^}]*arthurs-heading[^}]*\}/g, ""));
        }
      },
    },
  };
}

// 讀字型的 cmap（format 4 與 12），回傳有收錄的字。
export function cmap(ttf) {
  const b = Buffer.from(ttf), set = new Set();
  let t = 0;
  for (let i = 0; i < b.readUInt16BE(4); i++) if (b.toString("latin1", 12 + i * 16, 16 + i * 16) === "cmap") t = b.readUInt32BE(20 + i * 16);
  if (!t) throw new Error("字型沒有 cmap 表");
  for (let i = 0; i < b.readUInt16BE(t + 2); i++) {
    const s = t + b.readUInt32BE(t + 8 + i * 8), format = b.readUInt16BE(s);
    if (format === 12) {
      for (let g = 0; g < b.readUInt32BE(s + 12); g++) {
        const o = s + 16 + g * 12, end = b.readUInt32BE(o + 4), start = b.readUInt32BE(o), gid = b.readUInt32BE(o + 8);
        for (let c = start; c <= end; c++) if (gid + c - start) set.add(String.fromCodePoint(c));
      }
    } else if (format === 4) {
      const n = b.readUInt16BE(s + 6), ends = s + 14, starts = ends + n + 2, deltas = starts + n, offs = deltas + n;
      for (let k = 0; k < n; k += 2) {
        const end = b.readUInt16BE(ends + k), start = b.readUInt16BE(starts + k), off = b.readUInt16BE(offs + k);
        for (let c = start; c <= end && c < 0xffff; c++) {
          const gid = off ? b.readUInt16BE(offs + k + off + (c - start) * 2) : (c + b.readUInt16BE(deltas + k)) & 0xffff;
          if (gid) set.add(String.fromCharCode(c));
        }
      }
    }
  }
  return set;
}
