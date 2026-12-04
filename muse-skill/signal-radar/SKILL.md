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

### Step 3：AI 筛选与结构化加工（宁缺毋滥）
从所有候选中按 `interests` 权重去重，挑选 **6–10 条**最值得 Rhein 看的内容。每条按以下标准产出：
- **`title`**：精炼中文标题（14–28 字），直观点出核心价值；如为英文原帖直接意译为自然中文。
- **`summary_zh`**：**2 句精炼中文总结**（第 1 句讲清“做了什么/发了什么”，第 2 句讲清“对 AI 视觉创作、前端交互或工作流有什么可借鉴价值”），拒绝营销号废话。
- **`tags`**：2–3 个简洁中文标签（如 `["AI 视觉", "Midjourney"]`、`["前端", "动效"]`）。
- **`intent`**：从 `["行业动态", "AI 视觉", "前端交互", "设计 Skill", "可上手"]` 中选 1 个最贴合的意图标签。
- **`mediaType`**：视频填 `"video"`（并填 `duration`，如 `"01:24"`），图文/设计图填 `"image"`，文章/项目填 `"article"`。

### Step 4：视觉资产（高清封面 / 原文截图）落库
Signal 看板的核心体验是**真实画面溯源**：
- **抖音 / X 带图或视频帖子**：直接下载原帖高清封面图或第一张高清作品图，压缩为 WebP 或 JPG（宽度约 `1200px`，单张 `< 180KB`），保存到 `assets/previews/<id>.jpg`。
- **普通网站 / GitHub / 设计参考站**：使用云端自带 Chromium 打开目标页面，隐藏常见 Cookie/弹窗浮层后，按 `1280×800` 截取首屏干净画面并压缩保存到 `assets/previews/<id>.jpg`。

### Step 5：按 Schema 更新 `data/signals.json` 并推送
1. 将新条目合并到 `data/signals.json` 的 `items` 顶部（按 `date` 倒序），保留最近 `keep_recent_days` 天内的内容，并更新顶部 `asOf` 为当前北京时间 ISO 字符串。
2. 严格遵守以下单条 JSON Schema：
```json
{
  "id": "post-20261204-001",
  "platform": "Douyin",
  "type": "Video",
  "title": "Flova 制作超真实氛围感 AI 短片全流程拆解",
  "tags": ["AI 视觉", "视频工作流"],
  "source": "Douyin · SansanYe",
  "url": "https://www.douyin.com/video/7714362098641374491",
  "date": "2026-12-04",
  "summary_zh": "完整演示用 Flova 从 0 到 1 制作实况氛围感 AI 电影短片的流程，拆解了 4 个制作 Skill 与核心天气/妆容提示词结构。",
  "mediaType": "video",
  "duration": "03:42",
  "intent": "AI 视觉",
  "image": "assets/previews/post-20261204-001.jpg"
}
```
   - `platform` 仅允许使用：`GitHub`、`X`、`Douyin`、`TikTok`、`Websites`。
   - `type` 仅允许使用：`Release`、`Commit`、`Post`、`Article`、`Video`。
3. 校验 `data/signals.json` 为合法 JSON 后，执行 `git add data/signals.json assets/previews/`、`git commit -m "chore(signal): update signals YYYY-MM-DD"` 并 `git push origin codex/public-demo`。
4. **给 Rhein 推送速览消息**：按「AI 宏观 / AI 视觉 / 前端交互 / 设计 Skill」分组，发一条极简精炼的文字速览 + 线上看板链接，方便手机 1 分钟扫完。

---

## 模式二：随手投喂入库（用户在聊天里直接丢 1 条链接）

当 Rhein 发来一条链接并说「收进 Signal / 帮我存进看板」时：
1. 判断链接来源（X / 网站 / GitHub 由 Muse 云端直接抓取；抖音分享链接或口令走 `TikHub` 解析）。
2. 提取正文、下载高清封面或用 Chromium 截一张 `1280×800` 原文图存入 `assets/previews/`（若是视频且拿到了直链，可选裁切前 6 秒 480p 静音 MP4 存为 `assets/previews/<id>.mp4` 并填入 `videoUrl` 以支持卡片悬停播放）。
3. 生成中文标题、2 句摘要、标签与 `intent`，追加写入 `data/signals.json` 并 push 到 `codex/public-demo`。
4. 回复 Rhein：「已入库 Signal 看板」，附上标题与两句摘要。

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
