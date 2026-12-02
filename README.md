<p align="center">
  <img src="./assets/readme/signal-cover.jpg" width="100%" alt="Signal 内容监测看板的宣传封面，展示桌面端工作台与深色移动端画面。">
</p>

<p align="center">
  <a href="https://lee-study154.github.io/signal-content-board/assets/readme/signal-promo-4k60.mp4"><b>观看产品宣传片 · 19 秒 / 4K60</b></a>
  &nbsp;·&nbsp; <a href="https://lee-study154.github.io/signal-content-board/">打开在线演示</a>
  &nbsp;·&nbsp; <a href="#本地运行">本地运行</a>
</p>

**Signal 是一个个人内容工作台。** 从三天简报开始，查看 GitHub、网站、X 和抖音的内容与原始出处，把值得尝试的条目收进集合，再按主题或日期找回来。

<p align="center">
  <img src="./assets/readme/film-frames.jpg" width="100%" alt="宣传片中的六个画面，依次展示点阵开场、桌面看板、Framer Agent 资讯卡、手机展示和深色趋势页面。">
</p>

## 从发现到回看

- **Board · 阅读** — 查看三天简报、GitHub 周榜与近期待办，在 Fresh finds 浏览原文、来源画面和中文摘要。
- **Saved · 整理** — 收藏或粘贴链接，加入多个集合，添加备注与图片，按来源、主题、集合和试用状态筛选。
- **Trends · 回顾** — 按主题查看七天走势，选择日期回到当天的具体内容和原文。
- **Calendar · 计划** — 按日期查看内容与议程，创建、编辑和完成待办。重叠的跨日任务分行显示。

## 看看工作台

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/readme/board-dark.png">
  <img src="assets/readme/board-light.png" width="100%" alt="Signal Board 首页，包含侧栏、三天简报、月历、待办和 GitHub 周榜。">
</picture>

<details>
<summary>查看 Saved、Trends 和 Calendar</summary>

### Saved

![Saved 收藏页，资源列表提供来源和集合筛选，并显示试用状态。](assets/readme/saved-light.png)

### Trends

![Trends 周回顾，左侧列出主题，右侧显示七天走势与发文量变化。](assets/readme/trends-light.png)

### Calendar

![Calendar 月视图，日期标出内容来源，下方显示选中日期的议程。](assets/readme/calendar-light.png)

</details>

界面支持浅色、深色和跟随系统。每个浏览器会话首次进入时播放点阵开场，按 Esc 可跳过。按 `/` 聚焦搜索，用方向键和 Enter 打开结果。

## 本期内容与保存方式

当前演示是 **2026 年 11 月 26 日至 12 月 2 日的人工选编快照**，收录 18 条原文。GitHub 周榜取自 12 月 2 日 02:59 的官方页面，Trends 和 Calendar 使用同一批内容。

收藏、备注、集合、待办和偏好保存在当前浏览器的 `localStorage`。不同浏览器和域名各自保存数据。自动采集、每三天更新、Grok 接入和跨设备同步仍待接入。

## 本地运行

需要 Git 和 Python 3。

```sh
git clone https://github.com/Lee-study154/signal-content-board.git
cd signal-content-board
python3 -m http.server 8765 --bind 127.0.0.1
```

在浏览器打开 [http://127.0.0.1:8765/](http://127.0.0.1:8765/)。使用支持内置测试运行器的 Node.js，可运行现有测试。

```sh
node --test src/*.test.cjs
```
