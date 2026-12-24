# arthurs.tw — 維運手冊

AI 網站銷售漏斗站。**核心商品＝一次性顧問服務**（含用 AI 建站＋交接＋帶你上手；**沒有月費**）。定位（`site.ts` 的 `POSITIONING`；2026-12-24 老闆拿掉口號「AI 這波，人人都用得上」，同時拿掉的還有「你不孤單」「你做這行幾十年的本事」與品牌名 A·R·T·H·U·R 拆字，**別再寫回來**）：「看不懂 AI、沒空管網站，都可以把網站交給我。」原本的「大家都能享受 AI 紅利」被文案守門判為浮誇口號而換掉（2026-08-01 實查：全站已無「AI 紅利」字樣，原註記說 about/service/index 等處仍留舊說法已過時）——**不是**便宜的按頁建站/網頁外包，別把它寫成「建站費/按頁數計費」。**網站本身即服務的活體示範**（用同一套方式建置、由 AI 持續協助更新內容）。

> 💰 **價格政策（2026-07-21 老闆定案，取代先前的固定定價）**：**全站不公開固定金額**，改為「多少錢直接問我」——讀者可見處用直接口語（首頁 Hero／§8、service、diy、QA：「多少錢直接問我，加 LINE 或來信」）；meta description 與 `llms.txt` 用「費用洽詢報價」；`seo.ts` 的 `Service.Offer` 只留描述、**不放 price 數字**。**沒有集中的價格常數**（2026-07-26 校正：舊文寫的 `FEE_NOTE` 已隨 `PRICE_LABEL`、`SITE.price` 一起移除，全 repo 只剩本檔提過它；`priceModel="一次性顧問費"` 仍在 `site.ts` 但無頁面引用）。**口徑的正本＝QA `how-much-does-it-cost`**（「為什麼不寫價格、怎麼問、費用性質」都在那題講完整），其餘頁面只寫一句口語並連向該題。**別再把任何金額寫回站上**；要恢復標價，得同時改該題 QA＋各頁口語＋`seo.ts` 的 `Service.Offer`。原含舊定價字樣的 QA slug 已改名為 `what-does-the-service-include`。
>
> 📛 **`/pricing/` 的顯示名稱＝「方案與費用」**（2026-07-26 全站統一）：NAV、Footer、麵包屑、`<title>`、breadcrumb JSON-LD、`llms.txt`、`llms-full.txt` 都已改成這個名字，原本混用的「服務範圍」「方案與價格」已清掉。要改名得七處一起改。**例外不要動**：`site.ts` 的 QA 分類名「價格與服務範圍」是分類、不是頁名（改它要連動各 QA frontmatter 的 `category`）；seo-ops `sites/arthurs.tw.json` 的 `flagship` 標籤同步改過。

- 正式站：https://arthurs.tw （GitHub Pages + 自訂根網域，`public/CNAME`）
- Repo：`yao-care/arthurs.tw`（公開）
- 部署：push `main` → `.github/workflows/deploy.yml` 自動 build＋部署 Pages。

## 技術棧 / 常用指令
Astro + @astrojs/sitemap，純靜態，Node ≥ 22.12，pnpm。
```bash
pnpm install
pnpm dev                # 本機開發 http://localhost:4321
pnpm build              # 先跑設計守門，再 astro build（產 dist/）
pnpm check:design       # 只跑設計規範守門
pnpm test               # 標題字型切字的測試
```
改動後務必 `pnpm build` 成功再 commit/push（CI 會再跑一次；green 才算數）。

## 設計規範（守門：scripts/check-design.mjs，build 前自動跑，違規 fail）
- **顏色**只在 `src/styles/variables.css` 定義：oklch 為準、hex 為 fallback；元件一律 `var(--color-*)`，不寫 hex/rgb。
- **字級**一律 `--text-*` 階梯，**最小 18px**，內文不小於 `--text-base`；禁 px 硬編字級。
- 禁 `!important`；禁外部 CDN。
- **字型（2026-12-24 老闆定案，取代原本的「一律系統堆疊」）**：標題用自架的 Arthurs Heading（LINE Seed TW ExtraBold 改名，OFL 1.1，授權全文 `public/fonts/OFL.txt`），內文用系統字。
  - 只有 `h1`、`h2` 與 class 帶 `hf` 的元素能用標題字型；其他地方要用就加 `class="hf"`，不要在 CSS 寫 `--font-heading`（check-design 會擋）。
  - **新增文章或改標題不用處理字型**：每次 build 由 `scripts/heading-font.mjs` 掃全站標題，從母檔 `assets/fonts/arthurs-heading-full.woff2` 現切。字型本身沒有的罕用字，那一個標題會整段改用系統字並在 build 印警示；切字失敗則全站標題退回系統字，不擋內容更新。`scripts/check-heading-font.mjs` 在 build 最後實際打開字型檔核對，有標題會混字型就擋下。
  - 換字型才跑 `scripts/build-heading-font.py` 重做母檔（OFL 規定改作版不得叫 LINE Seed TW）。
- **版面（2026-12 改版）**：客戶網站的實際畫面是主角，介面只用白、灰、深青，琥珀色只當底線與加號；方角、細線，**不用卡片、陰影、編號圓圈**。共用元件：`PageHead`（內頁頁首）、`Closing`（收尾傳網址）、`UrlBar`、`CaseShot`、`Screen`；共用樣式 `showcase.css`，內頁各段在 `inner.css`，首頁 `home.css`，服務頁 `service.css`。
- **實站畫面**：`/cases/` 用 `scripts/case-shots.mjs`，首頁與其他頁用 `scripts/showcase-shots.mjs`（清單在 `src/lib/showcase.json`）。客戶站或本站改版後要重拍；照片只用查得到授權的，圖說標攝影者。
- 例外：HTML 屬性無法用 var() 的顏色（如 `<meta theme-color>`）放 `src/lib/site.ts`（.ts 不受守門掃描）。
- 品牌色：深藍青 primary（信任/可追蹤）＋暖琥珀 accent（人味）；佔位性質，要換色改 variables.css 的 oklch 與 hex 兩處。

## 文案守門（scripts/check-copy.mjs，build 前自動跑，違規 fail）
掃 `src/` 下 .md/.ts/.astro，對這幾種**具體 AI 味**做 100% 攔截：① 雙破折號插入句（一句塞兩段、`——…——` 夾註）② 八股連接詞（首先/其次/綜上所述/不僅…而且…）③ 浮誇詞（一站式/賦能/卓越/無縫/一鍵/完美…）④ emoji ⑤ 全形數字。
- **侷限（別誤會成萬能）**：語意層級的 AI 味（一句話硬塞太多、生硬名詞化）**無法用正則窮盡**，仍需人工把關；守門只保證上列固定樣式不會混進去。
- **刻意不收的規則**：「的樣子」「長頓號串」——它們大量命中正常中文（還原成…的樣子／服務清單枚舉），當規則只會誤擋、逼人忽略守門。要加新規則前先 grep 全站確認不會誤傷正常文案。

### 語感層：獨立 agent 審查（`.claude/settings.json` 的 PostToolUse hook）
regex 守門只擋固定樣式；「一句太繞、名詞化、對仗過工整」這種語感層 AI 味要**在寫的 session 當場、由獨立的另一雙眼睛審**。已設 PostToolUse agent hook（`if` 限 `src/content/**`、`src/lib/site.ts`、`src/pages/**` 的 Write/Edit）：改到文案就自動 spawn 一個獨立 Sonnet agent 讀該檔、挑 AI 味回報，作者當場修。
- ⚠️ **繞過漏洞（2026-08-26 實地踩到）**：hook 的 matcher 是 `Write|Edit`，**用 Bash 跑 sed／python 改檔不會觸發**。build 裡的 regex 守門（`check-copy`）照樣會跑，但語感那道會整個跳過，而語感正是 regex 抓不到的那一半。改 `src/content/**`、`src/lib/site.ts`、`src/pages/**` 的**文案**時一律用 Write/Edit 工具；真的用了 Bash 批次改（例如一次換 12 條 `CASES.desc`），改完必須自己逐條複看那幾種樣式，並在回覆裡講明 hook 沒觸發，不要當作已經過關。
- **啟用注意**：hook 檔若在 session 開始時不存在，設定監看不會生效，需開一次 `/hooks` 或重啟該 session 才會開始觸發（之後自動）。
- 這是「很強的自動關卡」，非數學意義 100%（LLM 判斷有機率性）；仍以人最終定稿為準。

## 內容維護（最常見任務）
內容與版型分離，內容在 `src/content/`（Content Collections，schema 在 `src/content.config.ts`）：

| 集合 | 目錄 | 路由 | frontmatter 重點 |
|------|------|------|------|
| 常見問題 | `src/content/qa/<slug>.md` | `/qa/`、`/qa/<slug>/` | question, category, answer(50–100字), order, updated, related[] |
| 文章 | `src/content/articles/<slug>.md` | `/articles/`、`/articles/<slug>/` | title, category, summary, order, created, updated, reason, sources, aiHelp, humanReview |
| 更新紀錄 | `src/content/updates/<slug>.md` | `/updates/` | title, date, page, reason, source, aiHelp, humanReview, watch, status |
| 案例 | `src/content/cases/<slug>.md` | `/cases/`、`/cases/<slug>/` | 內頁正文在 md；**名稱／產業／實站網址等事實層仍以 `site.ts` 的 `CASES` 為準**，`[slug].astro` 只取用不複製。新增案例要兩邊都有：`CASES` 一筆＋同 slug 的 md |

- **新增一題 QA**：在 `src/content/qa/` 新增 `<slug>.md`，填齊 frontmatter；若要上首頁精選，於 `src/lib/site.ts` 的 `FEATURED_QA` 加一筆。
- **新增一篇文章**：在 `src/content/articles/` 新增 `<slug>.md`。
- **記一筆更新**：在 `src/content/updates/` 新增 `<date>-<slug>.md`（會顯示在 `/updates/`）。**注意：站上沒有 content-lab 這一頁**——`/content-lab/` 實測 404、不在 sitemap、全站無連結，2026-07-26 前它一直被誤列在 seo-ops 的追蹤與催收錄清單裡（日報天天報「Google 還沒發現」，其實是頁根本不存在），現已移除。別再把它寫回任何清單或連結。
- **新增內容頁後要同步 seo-ops 追蹤清單**：`/mnt/yao-care/seo-ops/sites/arthurs.tw.json` 的 `trackUrls`（GSC 逐頁收錄檢查）**不會自動跟著 sitemap 長**。`indexPing` 的催收錄候選集是由當日 coverage（來源＝`trackUrls`）動態推導的，**刻意不留第二份靜態 urls 清單**；新增一篇文章或一題 QA，只需補進 `trackUrls`，不要另開催收錄清單。

## 文案原則（務必遵守）
- **受眾中性、不分行業（2026-07-20 老闆定案）**：受眾＝任何想搭上 AI 紅利、但看不懂 AI／沒空管網站的人，不論行業、不論懂不懂 AI。**不得**把受眾綁定任何特定行業別（早期曾誤寫成某某『產業老闆』，已全數清掉，別再寫回），也**不得**換成另一個窄族群（中小企業／小店／工作室／接案者…）。泛稱用「老闆」「很多人」「不少公司」「你」即可；痛點（網站沒人更新、沒有行銷人手、資料零散過時、不懂技術後台）是普世的，不要冠上任何行業。
- **老闆語言**：首頁級頁面不出現 GitHub / repository / Pages / deploy / source code；改說「客戶自己持有的網站空間／帳號」。技術細節放 QA。
- **誠實不灌水**：不保證 Google 排名、不保證被 AI 推薦、不保證訂單或固定時間成效；只承諾「持續依數據改善」。
- **不捏造**客戶名稱、見證、數字、案例。`/cases/` 只放真實已上線作品（site.ts 的 CASES）。缺的證據（示範影片、成效數字）誠實標「錄製中／資料累積中」。
- 去 AI 味：不用 emoji、不用「首先/其次/綜上所述」八股、不用浮誇形容詞；半形數字。

## 公開 skill 的正本＝獨立 repo（2026-08-03 起）
`ai-ready-website` skill 的**正本在 [yao-care/ai-ready-website](https://github.com/yao-care/ai-ready-website)（MIT）**，站上 `public/skills/ai-ready-website/SKILL.md` 是同步副本，**改動一律先改 repo 再同步過來**，不要只改站上這份（兩份漂移過一次就再也對不回去）。repo 內含兩支守門腳本與五份範本（token／schema／JSON-LD／sitemap／deploy）。
- ⚠️ **搬任何檔案進該 repo 前先掃內部痕跡**：2026-08-03 第一次搬就帶出 5 處指向其他客戶站的註記（`dreamer868`／`folk.tw`／`yao.care`／`olderkkk`）與 arthurs.tw 網址。repo 對外宣稱「不含任何特定主機的內部設定」，掃描指令：`grep -rn "dreamer868\|folk\.tw\|yao\.care\|olderkkk\|arthurs\|weiqi\|kittyhub\|tlsr\|vuko\|evidencetoday\|twdro\|crinhealthcare"`。
- **投稿版不得有導流句**：SKILL.md 原有「真的卡住，也可以改用顧問服務代勞」已移除，多份 awesome 清單明文排除導向付費服務的內容。`/diy/` 頁面本身保留「會的人自己做、不會的再找我」定位，兩者刻意分開。

## 單一真實來源
- **事實與文案骨幹**：`src/lib/site.ts`（品牌、聯絡、導覽、每站都做到的五件事 `PILLARS`、痛點、解法、方案、精選 QA、真實案例 CASES）。
- **結構化資料**：`src/lib/seo.ts`（Organization / WebSite / Service / FAQPage / Breadcrumb / Article），由 `BaseLayout.astro` 與各頁輸出 JSON-LD。
- **服務區域**：`site.ts` 的 `SERVICE_AREAS`（`base` 登記地行政區／`meetup` 可約當面談的縣市，行政區全名，餵 `seo.ts` 的 `areaServed`／`meetupLabel` 同一批縣市的口語寫法，給頁面正文／`remoteNote`）。**正文一律「台中」、schema 一律「臺中市」，兩種寫法刻意分開，別統一**。改一處會同步 `/taichung/`、Organization 與 local Service 的 `areaServed`、`llms.txt`、`llms-full.txt`。
- **`/taichung/`＝地域字落地頁（2026-07-30 新增）**：站上唯一為「台中 網站架設／台中 ai 建站／台中 公司網站」這類地域意圖寫的頁（在此之前這批目標字全數零曝光，因為沒有頁在打）。NAV 刻意不放（NAV 是購買動線，已 6 項），入口＝Footer「服務」欄＋`/about/`＋`/service/`＋`/pricing/` 的正文連結。sitemap priority 0.9（與 website-check／pricing／service 同級，在 `astro.config.mjs`）。在地案例只從 `CASES` 篩真的在台中的（目前只有鄭骨館體雕中心），**不得為了湊數把非台中案例寫成在地案例**。
- **`/pricing/` 不要再放首頁已有的區塊（2026-07-30）**：該頁曾長期卡 `Discovered - currently not indexed`，可控原因是一半篇幅（`PLAN.includes`／`STEPS`／`OWNERSHIP`）與首頁下半重複。已把三步驟流程區換成該頁獨有的三段（金額由哪三件事決定／結束時你手上會有什麼／哪幾種情況建議先不要做，皆為該頁區域變數，非 `site.ts` 事實）。**流程要講就連去 `/service/`，別再複製回來。**（7-28 那批已試過「補厚內容＋補內鏈」，兩天後狀態未變，故這次改的是重複度。）
- **sitemap `lastmod`（2026-08-02 加，別拿掉）**：`astro.config.mjs` 的 `serialize` 會逐頁寫真實 `lastmod`——內容頁取 frontmatter 的 `updated`（缺則 `created`），靜態頁取該頁原始檔最後一次 commit 日期，查不到就不給。**鐵律：不得整份塞 `new Date()`**，那等於宣稱全站每一頁今天都改過，Google 會折扣整份 sitemap。緣由：實測 13 天，Google 爬過的頁 100% 收錄（歷來 0 筆 `Crawled - not indexed`），卡住的 20 頁全部 `lastCrawlTime=null`＝根本還沒被爬，瓶頸是爬取配額不是內容品質；而原本整份 sitemap 沒有任何 `lastmod`，只有 Google 明說不看的 `changefreq`/`priority`。**推論：新頁產出速度遠高於爬取速度時，加頁只會讓佇列變長**，所以看到「未收錄」不要用再寫內容來解。查當下的速度差：`python3 -c "import json;d=json.load(open('/mnt/yao-care/arthurs.tw/data/seo-daily/<最新>.json'));c=d['index']['coverage'];print(len(c),sum(1 for x in c if not x.get('lastCrawlTime')))"`。
  - ⚠️ **2026-08-03 校正：上面那句「瓶頸是爬取配額、只能等」講得太滿**。當天查 GSC sitemaps API 發現 `lastDownloaded` 停在 07-28、Google 手上只有 **41 個網址**，而線上 sitemap 已有 **73 個且逐頁有 lastmod**——**32 頁從沒被告知過，08-02 加的 lastmod 一次都沒被讀到**。也就是有一段不是配額，是我們沒送。**GSC API 沒有「請求建立索引」端點**（UI 那顆按鈕沒有 API），唯一正規手段是 `sitemaps.submit`，當天已補進 `lib/google.mjs` 並由 `seo-collect` 每天自動判斷過期才重送（詳見 `.claude/ops/seo-ops.md` 同名章節）。**往後看到「未收錄」先查 `lastDownloaded` 與線上網址數對不對得上，再談配額。**
  - 📌 **2026-08-04 起的作法：缺口優先補進既有頁，不是開新頁**。當日 71 個追蹤網址仍有 40 個 `lastCrawlTime=null`。該日盤出 7 個內容缺口（來源＝PTT 五個相關板 521 筆討論串標題，非 Google 搜尋建議），**只開 2 個新網址**（`website-or-social-media`／`seo-or-ads`），其餘 5 個（公司信箱與 DNS／WordPress 與 Wix／網站被駭與託管商出事／一頁式與手機版該不該加價／「侵權」用字）全部補進既有文章，不增 URL。**佇列還深的時候，補既有頁比開新頁划算**，因為既有頁多半已經被爬過，改了 `updated` 就會帶新的 `lastmod` 進 sitemap。
- **SEO/AEO/GEO**：`robots.txt.ts`（開放 AI 爬蟲＋sitemap）、`llms.txt.ts`（純文字**目錄**：站台簡介＋分區連結）、`llms-full.txt.ts`（純文字**全文**：服務說明＋全部 QA 與文章正文＋真實案例，讓 AI 一次讀完直接引用，不必逐頁爬；內容一律取自 `src/content/` 正本與 `site.ts`，勿手寫成第二份會漂移的副本）、sitemap priority 差異化（astro.config.mjs）。

## 數據串接現況（2026-07-24 校正，原「待補」多已完成）
- **聯絡管道**：✅ 已填。`SITE.email` = `service@yao.care`、`SITE.line` = LINE 加好友連結。`/website-check/` 表單**實際走 formsubmit.co 的 ajax 端點轉寄到 `SITE.email`**（2026-07-25 讀碼校正；原本寫「走 mailto」是錯的，mailto 只是表單旁的備援按鈕）。這是唯一會把訪客資料交給第三方的地方，隱私權政策已據此列出。
- **表單成敗判讀（2026-08-26 修，別改回去）**：formsubmit.co 的 ajax 端點**失敗時照樣回 HTTP 200**，成敗只寫在 body 的 `success` 欄位（實測：無效收件人也回 `200` ＋ `{"success":"false"}`）。`website-check/index.astro` 原本只看 `r.ok`，任何失敗都會被當成功——訪客看到感謝頁、GA4 記一筆 `generate_lead`、我們卻收不到詢問，帳面上完全看不出掉單。現已改成解析 body 並要求 `success === "true"` 才導向感謝頁。**新增任何表單一律照這個判讀**，不要只信狀態碼。（2026-08-26 實測當下投遞是正常的，回 `success:"true"`，此修正是補失效路徑不是救火。）
- **GA4**：✅ 已接。`site.ts` `gaId: "G-86T9ZDJGYH"` 全站輸出（`BaseLayout.astro` 亦支援 `PUBLIC_GA_ID` 覆寫）。實測有數據流入；`BaseLayout.astro` 已送 `line_click`／`email_click`／`generate_lead`，三個都已是 Key event（`generate_lead`／`line_click` 2026-07-31 設定，`email_click` 2026-08-26 補上——當時只設了 LINE 沒設 Email，同一類聯絡意圖漏掉一半）。查法：`node -e` 打 Admin API `properties/546228958/keyEvents`，SA 那把金鑰對 GA4 有 edit 權限（不只唯讀）。**新增任何聯絡管道的事件，記得同步設成 Key event**，否則 KPI 只看得到一半。
  - **自訪排除（2026-09-07 加，別改回去）**：在此之前 gtag 無條件輸出，`pnpm dev`／`pnpm preview` 的 localhost 頁面照打 GA4，老闆自己巡站也照算，全期 139 個 session 有 128 個是 direct（08-26 歸因筆記）。現在 `BaseLayout.astro` 只在 `location.hostname` 等於 `SITE.url` 的主機名時才動態載入 gtag.js；另有內部標記：任一頁網址帶 `?internal=1` 會在該瀏覽器的 localStorage 記住 `arthurs_internal=1`，之後全站都不送，`?internal=0` 解除。**老闆與所有會巡站的人各自的瀏覽器都要做一次標記**，換瀏覽器或清資料要重做。刻意不用 GA4 後台的內部流量資料篩選器：篩選器要另外建、建完還得從「測試」切到「啟用」，少一步就等於沒做。`window.gtag` 在不載入時仍會掛上（事件只進佇列不會送出），各頁 script 不用另外判斷。
  - **GA4 後台待辦（只能在 UI 做，API 沒有這個端點）**：管理 → 資料串流 → 網站串流 → 設定代碼設定 → 列出不想要的參照連結，加 `fofa.info`、`iseek.com`（掃描器，全期 6 個 referral session）。做完把日期補到這一行。
- **GSC**：✅ 已接。`sc-domain:arthurs.tw` 驗證完成、sitemap 已提交；納入 seo-ops 每日收集（`/mnt/yao-care/seo-ops/sites/arthurs.tw.json`，服務帳號 `/root/.config/arthurs/ga4-sa.json` 唯讀拉 GA4+GSC）。cron：collect 每天 22:00／週報週一；**反思與大腦 2026-09-07 起改為每週一（00:40／01:15）**，因為 08-21 起連續 17 天以上全是 no-op，每天重讀同一份結論只是燒 token。改回每天要老闆明示。
- **催收錄 indexPing**：老闆 2026-07-24 交代開啟，**現況以設定檔為準**（查法：`python3 -c "import json;print(json.load(open('/mnt/yao-care/seo-ops/sites/arthurs.tw.json'))['indexPing'])"`）。2026-08-17 曾有 agent 以「Indexing API 官方只適用 JobPosting／直播事件頁」為由自行停用並寫成既定政策，老闆 08-21 確認從未下過停用指令，已復原（seo-ops commit bb8353f）。**要再停用必須有老闆明示，並把原話寫進設定檔的 `_note`**（doctrine R8：「我判斷不必要」是提案不是狀態）。sitemap 提交、URL Inspection、GSC coverage 監測照舊；`trackUrls` 仍是唯一的逐頁監測清單。
- **曝光現況一律查當日 JSON，不看這裡的描述**：`ls -t /mnt/yao-care/arthurs.tw/data/seo-daily/*.json | head -1` 取最新檔，看 `gsc.totals`（曝光／點擊／平均排名）、`ga4.taiwanOrganicSessions`（真實自然搜尋人數）、`index.coverage`（收錄與從未被爬的頁數）。**2026-08-26 做過一次全期歸因，結論寫在 `/mnt/yao-care/seo-ops/notes/arthurs.tw-成效歸因-2026-08-26.md`**：站內技術面已無缺口，卡的是這個站鎖定的字沒有人搜、真實訪客幾乎不存在（大部分 session 是自訪）。**不要再用「補內容／補內鏈／衝站外」解釋或處理它**，那三條都試過且已證偽。要判斷選字有沒有需求，先跑 `node /mnt/yao-care/seo-ops/bin/keyword-demand.mjs --site arthurs.tw`，零量字不要進 pinned。
- **GEO 目標問句的正本＝seo-ops 的 `ai-visibility/arthurs.tw/questions.md`，不在站台設定檔（2026-09-17 定案）**：原本 `sites/arthurs.tw.json` 有一欄 `geo.targetQuestions`，稽核要求它逐字在 `targetQueries.pinned` 內，等於拿 GSC 關鍵字曝光當「AI 有沒有推薦我們」的代理指標。08-26 起 pinned 只收有實證的字，那三句對話式問句（公司網站沒人更新／chatgpt 查不到我公司／沒有行銷人員 網站怎麼更新）GSC 零曝光、刻意不進 pinned，稽核就從 08-28 起天天回報同一個假缺口，反思層每週重讀一次再判不執行，前後 20 天。當天已把該欄位整個廢掉（seo-ops PR #1）：`lib/geo.mjs` 的「問句」一欄改成檢查 questions.md 存在且有問句，`mechanism-audit` 的同步檢查刪除，合併後 arthurs.tw 的 GEO 稽核全綠。**別再把那三句加回 pinned**（09-17 有個 PM session 在伺服器上加過一次，合併時已捨棄）；要改 AI 抽查的問句一律改 questions.md，每月 1 號的 ai-visibility-remind 讀的就是它。GSC 追蹤字與 AI 抽查問句是兩條線、兩個正本，不要再合成一份。
- **🚫 自有站之間互連＝禁止（2026-07-29 老闆確認）**：不得為了 SEO 從 yao-care 家族的其他自有站連過來。屬 PBN 類做法，判成連結操作的風險高於收益。**例外**：`/cases/` 連客戶實站是產品內容，不是連結建設，照做。
- **🚫 站外清單（Tier 3）整份下架，不得再提（2026-08-26 老闆兩次打斷）**：老闆 07-24 批准過一份六項站外待辦（Bing／Wikidata／媒體投稿／awesome list／社群回答／`/website-check/` 打磨）。2026-08-26 老闆先說「1 2 3 都不碰，你不要再提了！」，再說「4 5 我不是說不是關鍵嗎？你又拿出來講！」。**六項全部下架**：不論已完成、被否決、還是卡在外部，往後都不要出現在任何盤點、建議、待辦或回覆裡，也不要再問。用「已完成」「⛔ 被外部擋住」「這項需要你本人」的形式列出來，一樣算再提一次。歷史紀錄留在 `/mnt/yao-care/seo-ops/notes/arthurs-skill-pr-watch.md` 與 `arthurs.tw-媒體投稿-稿件與窗口.md`，只作存檔，不作為可提案項。**站外連結不是這個站的關鍵，不要再往那個方向找答案。**跨站版本見 `.claude/ops/seo-ops.md` 同名章節。
- **品牌色**：目前為深藍青＋暖琥珀佔位，用戶確認後可調 `variables.css`。
- **收費模型（2026-07-21 更新）**：一次性顧問費、無月費、不綁約；**不公開固定金額**，改「多少錢直接問我（加 LINE 或來信）」，詳見檔案頂端「價格政策」。若日後要恢復標價或加「後續協助/月費」層級，需回頭調 how-much-does-it-cost QA（口徑正本）、pricing、service、diy 與 is-consulting-required / what-does-the-service-include / can-beginners-use-ai QA（目前這些都寫「不強制、日後再另談、金額直接問、不報月費數字」）。
- **法律頁（2026-07-25 完成）**：`/privacy/`、`/terms/`、`/disclaimer/` 三頁上線，頁尾 `footer-bottom` 有連結、`llms.txt` 有分區。**署名與生效日期的單一真實來源＝`site.ts` 的 `LEGAL`**（`operator`、`company`、`taxId`、`address`、`phone`、`updated`、`pages[]`）；改 `LEGAL` 一處，三頁法律頁＋Footer＋`/about/` 聯絡卡＋`seo.ts` 的 Organization JSON-LD 全部同步。**2026-07-28 老闆改口徑，登記資料改為公開**（原「暫不公開全名/統編/地址」已作廢）：`company`＝藥提醒科技有限公司、`taxId`＝83620786、`address`＝臺中市西區臺灣大道二段 239 號 13 樓。理由是這些本來就是公開商業登記資料，站上不寫並不少揭露什麼，只是讓 Google 少一個能對上 Google 商家檔案的 NAP 訊號。`LEGAL.phone`＝`04 2310 0969`（**空白分隔，與 Google 商家檔案上的寫法一致**；2026-07-29 先寫成連字號 `04-23100969`，經老闆核對商家檔案後同日改正）。**勿自行格式化**，NAP 的價值在與商家檔案一字不差；`tel:` 連結會自動去掉非數字，不受寫法影響。留空字串時 Footer、about 聯絡卡、JSON-LD 的 telephone 會自動略過。`LEGAL.gbpUrl`＝Google 商家檔案分享連結，餵給 `seo.ts` 的 Organization `sameAs`。**改這三個欄位前先確認 Google 商家檔案怎麼寫，必須一字不差**，否則 Google 無法把本網域對上那個商家檔案。隱私權政策照實列出會經手資料的第三方（formsubmit.co／Google Analytics 4＋Search Console／託管平台／LINE、Email／OpenAI），改動資料流時**必須同步改這頁**。版型共用 `inner.css` 的 `.reading`／`.prose`。
- **`/ai-check/` 不靠 OpenAI 的未公開參數（2026-07-25 定案，別改回去）**：按鈕按一下同時做兩件事——問題寫進剪貼簿、開新分頁到 `https://chatgpt.com/?q=<encodeURIComponent(問題)>`；**問題原文另外直接印在頁面上**（`.ask-q`）。三條路（剪貼簿／`q=` 帶入／頁面上的原文）任一條活著這頁就能用，OpenAI 改參數也不會變死路。文案照實寫「問題已經填好就直接按 Enter，沒填就貼上再按 Enter」，**不得回到暗示會自動送出的寫法**。`hints=search` 已拿掉（老闆回報送出後有問題時它有嫌疑，且示範不需要強制搜尋模式）。老闆實測看到的 `[Statsig] .../ces/v1/rgstr 503 biscuit_baker_service_me_circuit_open` 是 OpenAI 遙測端點的斷路器，與送訊息的 `/backend-api/conversation` 無關，屬雜訊。
- **沒有本人照片就不放**（2026-12-24 老闆定案）：不用圖庫人物代替本人或團隊。
- 第二階段內容：操作示範影片（尚未錄）。**案例內頁已完成**：`/cases/<slug>/` 由 `src/content/cases/*.md` 與 `site.ts` 的 `CASES` 共同驅動，兩邊 slug 必須一一對應（查法：`ls src/content/cases/ | sed 's/.md$//'` 與 `CASES` 的 slug 比對），頁數不寫死在這裡。
