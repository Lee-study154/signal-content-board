# Signal

Signal 是一个个人内容看板，把 TikTok、X、GitHub 和网站文章放在同一处阅读。你可以从一份三天简报开始，把想试的工具收进收藏，再按主题或日期找回来。

**[打开在线演示 ↗](https://lee-study154.github.io/signal-content-board/)**

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/readme/board-dark.png">
  <img src="assets/readme/board-light.png" alt="Signal 首页，左侧为四页导航，中间是 Folo 和 Astro 三天简报，右侧是月历与待办，下方是 GitHub 周榜。">
</picture>

## 从阅读到回看

| 页面 | 可以做什么 |
| --- | --- |
| **Board · 阅读** | 读三天简报和 GitHub 周榜，查看即将到期的待办。在 Fresh finds 里切换卡片或时间线，展开一条内容，点红心收藏。 |
| **Saved · 整理** | 粘贴链接、附图、写备注，把同一条内容收入多个集合。按来源、主题、集合或状态筛选，试用后把 Want to try 改为 Tried。 |
| **Trends · 回顾** | 挑一个主题看七天走势，选中图上的日期查看当天内容，按平台筛选并回到原文。 |
| **Calendar · 计划** | 通过月历上的彩色标签查看每天的内容来源。重叠的待办在月历中分行显示。选择一天查看议程，点「编辑」修改待办名称和起止日期，完成后勾选。 |

<details>
<summary>查看 Saved、Trends 和 Calendar 的界面截图</summary>

### Saved

![Saved 收藏页，资源列表上方有来源和集合筛选，右侧显示每条收藏的试用状态。](assets/readme/saved-light.png)

### Trends

![Trends 周回顾，左侧列出主题，右侧显示所选主题的七天折线与发文量变化。](assets/readme/trends-light.png)

### Calendar

![Calendar 月视图，每天用彩色标签标出内容来源，下方显示选中日期的议程。](assets/readme/calendar-light.png)

</details>

每个浏览器会话首次进入时播放点阵开场，按 Esc 可跳过；开启减少动态效果时直接进入。界面支持浅色、深色和跟随系统。桌面侧栏收起后可以拖动，按 `/` 可聚焦搜索，用方向键选择结果，按 Enter 打开。

## 本期内容与保存方式

本期人工核对了 **2026 年 11 月 26 日至 12 月 2 日的 18 条原文**。发布日期按北京时间归档，GitHub 周榜取自 12 月 2 日 02:59 的官方页面。Trends 与 Calendar 使用同一批原文，Saved 保留每位访客自己的收藏和集合。

收藏、备注、集合、待办和偏好使用浏览器的 `localStorage` 保存。其他访客有各自的记录，更换浏览器或访问域名也会使用独立的存储。实际来源采集、每三天自动更新、Grok 接入和跨设备同步仍待接入。

## 本地运行

项目使用静态 HTML、CSS 和 JavaScript。安装 Git 和 Python 3 后，在终端运行以下命令即可启动。

```sh
git clone https://github.com/Lee-study154/signal-content-board.git
cd signal-content-board
python3 -m http.server 8765 --bind 127.0.0.1
```

在浏览器打开 [本地看板](http://127.0.0.1:8765/)。

要运行收藏数据测试，在项目目录另开终端，使用支持内置测试运行器的 Node.js 执行以下命令。

```sh
node --test saved-store.test.cjs
```
