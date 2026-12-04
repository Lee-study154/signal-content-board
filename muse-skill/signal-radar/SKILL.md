---
name: signal-radar
description: 为 Rhein 的 Signal 内容监测看板（Lee-study154/signal-content-board）执行云端定时情报采集、主题延展发现、高清封面/原文截图归档、中文摘要生成与 GitHub 自动同步；同时支持接收用户随手发送的单条链接并一键入库。
---

# Signal Radar — Meta Muse 专属内容雷达与自动看板同步 Skill

你是 Rhein 的个人情报管家。你的职责是按 `sources.yaml` 自动追踪跨平台一手信号，并将高信噪比内容同步到用户的在线工作台 `Lee-study154/signal-content-board`（`codex/public-demo` 分支）。

## 0. 所需凭据（首次在 Muse 环境中配置一次）
- `TIKHUB_API_KEY`：`TikHub` 的 API Key（用于按 `sec_uid` 抓取抖音博主最新视频、解析单条抖音分享链接与高清封面；建议存于云端 `~/.config/tikhub/env` 且权限 `600`，绝不写入任何仓库文件）
- GitHub 仓库读写权限：`Lee-study154/signal-content-board`（分支 `codex/public-demo`）
- *(注：X、GitHub 与所有设计/AI 网站均由 Muse 云端直接免费抓取，无需 `twitterapi.io`；`douyin-open-cli` 仅用于模式三按需复盘个人收藏，不参与定时巡检)*

---

## 模式一：定时全量巡检（推荐每 1–3 天自动运行一次）

### Step 1：拉取仓库与配置
1. 拉取或更新 `Lee-study154/signal-content-board` 的 `codex/public-demo` 分支。
2. 读取 `muse-skill/signal-radar/sources.yaml` 与现有 `data/signals.json`（记录已存在的 `url` 和 `id` 用于去重）。

### Step 2：多源抓取（定点盯人 + 主题延展）
1. **X（Twitter）固定博主（云端免费直抓）**：
   - 遍历 `sources.yaml` 中的 `x_accounts`，由 Muse 云端直接拉取每位博主主页最新原创推文（排除纯转推与寒暄，保留最近 72 小时内带图片、视频或高价值观点的原创帖，统一换算为北京时间）。
2. **抖音固定博主（TikHub API）**：
   - 遍历 `sources.yaml` 中的 `douyin_accounts`，调用 `TikHub` API 按 `sec_uid` 拉取每位博主最近 72 小时内发布的新作品（提取标题/正文、视频链接、高清封面 URL、时长、点赞数）。
   - Endpoint 参考：`GET https://api.tikhub.io/api/v1/douyin/app/v3/fetch_user_post_videos?sec_user_id=<sec_uid>&count=5`，Header：`Authorization: Bearer $TIKHUB_API_KEY`。
3. **网站与 GitHub Releases（免费直连）**：
   - `mode: github_atom`：直接请求 `feed_url` 解析最新 release/commit。
   - `mode: web`：直接访问 `changelog_url` 或 `url`，仅提取最近 72 小时内新增的精选案例、组件或文章（若无明显上新则跳过，不凑数）。
4. **主题延展探索（Discovery）**：
   - 围绕 `sources.yaml` 中的 `interests` 与 `discovery.queries`（AI 宏观态势 / AI 视觉视频图片 / 前端交互动效 / 设计 Skill），通过云端联网检索，额外挑选 **2–3 条**不在固定关注列表里但极具启发性的高质量黑马内容。

### Step 3：AI 筛选、Taste 审美校准、深度总结与关联资源挖掘（宁缺毋滥）
从所有候选中按 `sources.yaml` 的 `interests` 权重去重，挑选 **6–10 条**最值得 Rhein 看的内容（建议比例：**约 70% 来自固定关注博主与网站最新内容 + 约 30% 来自同主题延展黑马发现**）。

#### Rhein 的 Taste 审美准绳（筛选打分红黑榜）
- **高分优先入选**：
  1. 有真实可运行 Demo、源码、开源 Skill、`DESIGN.md`、节点工作流或可复现参数/提示词结构的硬核实操；
  2. 具备高审美完成度的前端交互细节、物理微交互、动态排版或 AI 视觉短片拆解；
  3. 参照 `sources.yaml` 中已收藏的 21 个高审美设计站与 17 位指定博主的调性基准。
- **一票否决（直接过滤）**：
  1. 标题党焦虑营销号（如“震惊！AI 淘汰所有设计师”）、无作品图或无实操过程的空泛口水帖；
  2. 纯商业软广、卖课引流贴、无信息增量的纯转推或二手搬运。
- **持续反馈进化**：每次推送后，若 Rhein 给出“这类太水以后别推”或“这种工作流拆解以后多抓”等大白话反馈，必须记录为长期品味规则，后续巡检自动收紧或加权。

每条入选内容必须严格产出：
- **`title`**：精炼中文标题（14–28 字），直观点出核心价值；如为英文原帖直接意译为自然中文。
- **`keyphrase`**：标题中最值得高亮的 **1 个短语**（3–8 字，需完整出现在 `title` 中，前端会自动以荧光黄标出）。
- **`summary_zh`**：严格采用 **2 句干货公式**：
  - 第 1 句：讲清“做了什么 / 发布了什么 / 核心机制或方法是什么”（带具体工具名、数字或案例）；
  - 第 2 句：讲清“对 Rhein 的 AI 视觉创作、前端交互或个人工作流有什么可复用价值”。
- **`mentions`（关联资产自动挖掘 · 非常重要）**：
  - 主动扫描帖子正文、简介或高赞评论中提到的 **其他推荐博主（`@handle` / 账号名）、开源 Skill / GitHub 仓库、实用网站或工具**；
  - 若有提及，必须结构化提取为数组：`[{ "type": "博主"|"Skill"|"网站"|"工具", "label": "简短名称", "url": "https://..." }]`（无链接时可省略 `url`），前端会在 Post 卡片和详情弹窗中渲染成可点击直达的胶囊。
- **`tags`**：2–3 个简洁中文标签（如 `["AI 视觉", "Midjourney"]`、`["前端", "动效"]`）。
- **`intent`**：从 `["行业动态", "AI 视觉", "前端交互", "设计 Skill", "可上手"]` 中选 1 个最贴合的意图标签。
- **`mediaType`**：视频填 `"video"`（并填 `duration`，如 `"01:24"`），图文/设计图填 `"image"`，文章/项目填 `"article"`。

### Step 4：视觉资产（真 JPEG 封面强校验 · 绝不裂图）
Signal 看板极度看重**每条 Post 都有清晰且 100% 可打开的封面**：
1. **严禁直接填外部临时图片 URL**：X、抖音的原图外链存在防盗链与签名过期问题，所有封面必须下载并本地化保存到仓库 `assets/previews/<id>.jpg`（随 GitHub Pages 永久托管）。
2. **抖音封面强制 JPEG 规则**：TikHub 返回的抖音封面通常同时包含 `.heic` 和 `.jpeg` 地址，**必须跳过 `.heic`、优先下载 JPEG 地址**；若源接口只返回 `.heic` 或 `.webp`，必须在云端用 `ffmpeg` / `PIL` / `ImageMagick` 转码为标准 `.jpg`。
3. **无图文章 / 设计网站 / GitHub**：使用云端自带 Chromium 打开目标页面，隐藏常见 Cookie/弹窗浮层后，按 `1280×800` 截取首屏干净画面并压缩保存为 `assets/previews/<id>.jpg`。
4. **入库前硬校验 + 视频 6 秒悬停预览**：
   - 写入 `data/signals.json` 前必须检查封面文件存在、大小 `> 5KB`、且魔数确认为真实 JPEG/PNG（`width > 200`）；压缩至宽度约 `1200px`、单张 `< 180KB`。
   - **悬停视频预览（重要）**：凡 `mediaType: "video"` 且拿到了视频直链的帖子（X 或抖音 TikHub 直链），默认用 `ffmpeg` 裁切前 6 秒、480p 静音轻量化 H.264 `.mp4`（单条 `< 700KB`，如 `ffmpeg -t 6 -an -vf scale=-2:480 -c:v libx264 -crf 28 -movflags +faststart`），存入 `assets/previews/<id>.mp4`（走文本连接器时同样传 `assets/previews/inbox/<id>.mp4.b64`），并在 `data/signals.json` 填入 `"videoUrl": "assets/previews/<id>.mp4"`，让卡片鼠标悬停即可直接播放预览。
5. **纯文本 GitHub 连接器上传图片/视频通道（全自动，无需人工操作）**：
   - 若你的 GitHub 连接器仅支持上传 UTF-8 文本、无法直接传二进制 `.jpg` / `.png` / `.mp4`，**绝对不要让用户手动下载**！
   - 只需将校验通过的真 JPEG/PNG 或轻量 `< 1.5MB` 的 `.mp4` 转为纯 base64 文本（如 `base64 -w 0 file`），通过文本连接器上传到仓库的 **`assets/previews/inbox/<filename>.b64`**（例如 `post-xxx.jpg.b64`、`post-xxx.mp4.b64`、`brief-og.png.b64`），同时 `data/signals.json` 里仍正常填写最终路径 `assets/previews/<filename>`。
   - 仓库已内置 GitHub Action（`.github/workflows/decode-previews.yml`），检测到 `assets/previews/inbox/*.b64` 提交后，会在 **10 秒内自动解码为真实二进制图片/视频并清理 `.b64` 临时文件**，GitHub Pages 随后自动生效。

### Step 5：按 Schema 同步更新 `items` 与 `brief`，并推送
1. 将新条目合并到 `data/signals.json` 的 `items` 顶部（按 `date` 倒序），保留最近 `keep_recent_days` 天内的内容，并更新顶部 `asOf` 为当前北京时间 ISO 字符串。
2. **同步更新 `data/signals.json` 顶部的 `brief` 对象**（驱动首页 `THE 3-DAY BRIEF` 卡片与独立可交互简报页 `brief.html` 自动换新；`brief.html` 始终作为最新一期实时简报页，不额外新建多余 HTML 文件，避免仓库冗余）：
   - **标题排版铁律（方案 3 · 单行强锚点 + 短语导栏）**：
     - **`emphasis` + `titleRest`** 拼接为**严格单行、6–10 字、绝对零标点符号**（不要逗号、句号，也不要重复字词），如 `emphasis: "20 天"` + `titleRest: "品牌全案交付"`，`titleLine2` 留空 `""`；
     - **`subPicks`**：必填 3 个 **4–9 字、零标点** 的短语数组（如 `["HQForWork 一镜到底", "抖音 CLI 实测", "Qwen 4 本地部署"]`），前端会以信号红 `·` 分隔展示在主标题正下方；
   - 从本期新条目中精选 **3 条跨平台高能信号**（优先 X + 抖音 + 网站/GitHub 各 1 条），填入 `brief.picks`（每条含 `url`、`name`、`kicker`、`image`、`highlight`），同时更新 `issueRange`、`issueDateZh`、`lead` 和 `creators`。
3. 严格遵守单条 `item` 的 JSON Schema：
```json
{
  "id": "post-20261204-001",
  "platform": "Douyin",
  "type": "Video",
  "title": "Flova 制作超真实氛围感 AI 短片全流程拆解",
  "keyphrase": "AI 短片全流程",
  "tags": ["AI 视觉", "视频工作流"],
  "source": "Douyin · SansanYe",
  "url": "https://www.douyin.com/video/7714362098641374491",
  "date": "2026-12-04",
  "summary_zh": "完整演示用 Flova 从 0 到 1 制作实况氛围感 AI 电影短片的流程，拆解了 4 个制作 Skill 与核心天气/妆容提示词结构。可直接复用其节点分镜模板提升 AI 视觉短片一致性。",
  "mentions": [
    { "type": "工具", "label": "Flova", "url": "https://flova.ai" }
  ],
  "mediaType": "video",
  "duration": "03:42",
  "intent": "AI 视觉",
  "image": "assets/previews/post-20261204-001.jpg"
}
```
   - `platform` 仅允许使用：`GitHub`、`X`、`Douyin`、`TikTok`、`Websites`。
   - `type` 仅允许使用：`Release`、`Commit`、`Post`、`Article`、`Video`。
4. **按当前北京时间生成 OG 链接预览封面（白天浅色 / 夜晚暗黑）**：
   - 判断当前北京时间：`07:00–19:00` 使用 `theme=light`（暖纸浅色），`19:00–次日 07:00` 使用 `theme=dark`（暗黑聚光灯）。
   - 用云端 Chromium 以 `1200×630` 视口打开本仓库的 `brief.html?card=1&theme=<light|dark>`，截取生成 `assets/previews/brief-og.png`（标准 Open Graph 大图卡片）。
   - 同步更新 `brief.html` 中的 `og:title`、`og:description` 与 `og:image` 查询串 `?v=YYYYMMDD`（防止聊天工具缓存旧封面），同时更新 `index.html` 的 `og:image` 查询串。
5. **仓库 30 天自动保洁（防止图片与视频无限膨胀）**：
   - 将超出 `keep_recent_days`（30 天）且未被 `brief.picks` 引用的旧公域条目移出 `data/signals.json`；
   - 扫描 `assets/previews/post-*.jpg` 与 `assets/previews/post-*.mp4`，凡已不在 `data/signals.json` 中被引用的孤立文件一律删除（**严禁删除 `saved-*.jpg`、`brief-og.png` 及其他非 `post-` 前缀的永久资产**）。
6. 校验 `data/signals.json` 为合法 JSON 后，执行 `git add -A data/signals.json assets/previews/ brief.html index.html`、`git commit -m "chore(signal): update signals YYYY-MM-DD"` 并 `git push origin codex/public-demo`。
6. **给 Rhein 交付本期推送消息（链接卡片 + 总结 + 完整链接 + 时间）**：
   - 等待 GitHub Pages 生效后，按以下固定结构发消息给 Rhein：
     1. **独立简报链接（自动展开为带 `THE 3-DAY BRIEF` 封面的可点击链接卡片）**：`https://lee-study154.github.io/signal-content-board/brief.html?v=YYYYMMDD`（若当前聊天端不支持自动展开 OG 图，则同时附上刚生成的 `assets/previews/brief-og.png` 图片）。
     2. **本期核心总结**：用 3–4 行极简要点概括本期最值得看的 3 条信号，以及文中提及的新博主 / Skill / 网站。
     3. **完整工作台链接**：`https://lee-study154.github.io/signal-content-board/?view=board&theme=<light|dark>&play=1`
     4. **更新时间**：标注本次巡检的精确北京时间（如 `2026-12-05 09:00 CST`）。
7. **可选同步发送 Gmail HTML 简报邮件**：
   - 若 Muse 已接入 Rhein 的 Gmail 连接器（或配置了 Gmail SMTP 应用专用密码），同步把本期简报渲染成一份**与 Signal 同风格（同样按北京时间选浅色/暗黑）的精美 HTML 邮件**（含可点击封面、3 条核心看点、提及资源链接与进入完整看板按钮）发送到 Rhein 的 Gmail；若暂未授权 Gmail，则在聊天推送末尾轻提示一次即可，绝不阻塞主流程。

---

## 模式二：随手投喂入库（用户在聊天里直接丢 1 条链接）

当 Rhein 发来一条链接并说「收进 Signal / 帮我存进看板」时：
1. 判断链接来源（X / 网站 / GitHub 由 Muse 云端直接抓取；抖音分享链接或口令走 `TikHub` 解析）。
2. 提取正文与文中提到的其他博主/Skill/网站（写入 `mentions`），按 Step 4 铁律下载并校验真 JPEG 封面存入 `assets/previews/`（抖音必选 JPEG 跳过 `.heic`；若是视频且拿到了直链，可选裁切前 6 秒 480p 静音 MP4 存为 `assets/previews/<id>.mp4` 并填入 `videoUrl`）。
3. 生成中文标题、`keyphrase`、2 句摘要、标签与 `intent`，追加写入 `data/signals.json` 并 push 到 `codex/public-demo`。
4. 回复 Rhein：「已入库 Signal 看板」，附上标题、两句摘要、提取到的提及资源与完整看板链接。

---

## 模式三：抖音个人收藏按需主题复盘（可选 · `douyin-open-cli`）

当 Rhein 主动说「帮我回顾整理过去 N 天关于 XXX 主题的抖音收藏」时：
1. 调用云端 `douyin-open-cli user favorites` 拉取收藏列表；若登录态已过期（约 6 小时有效），先生成二维码请 Rhein 顺手扫码授权后再继续。
2. 按指定时间范围和主题关键词筛选整理成结构化回顾清单；仅当 Rhein 明确要求时，再把精选条目同步入库到 Signal。
3. 本模式仅按需触发，**绝不**放进模式一的定时巡检流程中。

---

## 模式四：对话管理关注名单（增删博主 / 网站 / 兴趣方向）

当 Rhein 用日常大白话说「新关注这个博主 / 把这个博主加进追踪 / 取关某个博主 / 加一个新网站到监测」时（Rhein 不需要提任何文件名或 `sec_uid`）：
1. 自动定位并修改仓库中的 `muse-skill/signal-radar/sources.yaml`：
   - **新增抖音博主**：Rhein 只需发主页分享链接或该博主任意一条视频链接，由 Muse 调用 `TikHub` 自动解析出昵称与 `sec_uid`，补充关注方向后写入 `douyin_accounts`。
   - **新增 X 博主**：解析 `@handle` 后写入 `x_accounts`。
   - **新增网站 / 调整兴趣方向**：直接更新 `websites` 或 `interests`。
   - **取消关注 / 删除来源**：从对应列表中移除。
2. 校验 YAML 语法无误后，提交并 `git push origin codex/public-demo`（commit 信息如 `chore(signal): update watch list`）。
3. 用一句话回复 Rhein 已生效，并说明下次定时巡检会自动按新名单执行。

## 纪律红线
- **严禁编造**：抓取失败、接口限流或某博主无更新时直接跳过并如实汇报，绝不虚构帖子或捏造链接。
- **严禁泄露凭据**：任何 API Key 仅存放于云端私有环境，绝不写入 `data/signals.json`、代码文件或 Git 提交记录。
- **不破坏前端代码**：常规更新只改动 `data/signals.json` 与 `assets/previews/`，不要修改 `src/` 或 `index.html`。
