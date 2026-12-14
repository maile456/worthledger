# 物息 WorthLedger

> **物尽其用，日息见值。**  
> 高颜值、零登录、100% 本地隐私的个人物品「日均 / 单次使用成本」展柜、二手残值净成本折算器、冲动消费拔草模拟器 & 3:4 年度好物海报工坊。
>
> **Know what truly earns its keep.**  
> A tactile, local-first, zero-login personal object cost-per-use cabinet, resale-adjusted net cost engine, impulse-buy simulator & watermark-free 3:4 HD poster studio.

**在线体验 · Live Demo:** 👉 **[https://maile456.github.io/worthledger/](https://maile456.github.io/worthledger/)**

---

## 为什么做「物息 WorthLedger」？ · Why WorthLedger?

很多人买了一万块的电脑用了 500 天每天只要十几块，却因为 300 块打折买回来的衣服只穿了 1 次而血亏。市面上常见的物品日均成本 App（如轻物、我的物品、有数等）往往限制免费物品数量、强制注册账号，或将二手残值折算、数据导出与年度海报锁在付费会员里。

**物息 WorthLedger** 是一套完全免费开源（MIT）、纯浏览器本地运行的高颜值替代方案：打开网页 3 秒即可上手，不需要登录、不上传任何隐私数据，手机与电脑随时打开即用。

---

## 核心亮点 · Highlights

- **双轨摊销引擎（按天 + 按次打卡）**
  - 数码、家具、家电采用 **按天摊销（¥/天）**，自动随日期递减；
  - 服饰、包袋、鞋履、相机、厨具采用 **按次打卡（¥/次）**，点一下 **`+1 用了一次`** 实时弹出成本降幅气泡，把「用回本」变成治愈的日常仪式。
- **一键切换「原价口径」vs「扣除二手残值 / 闲鱼回血净成本」**
  - 支持填入预估二手残值（如相机、Apple 设备等高保值硬件）或标记「已出二手回血」，瞬间看清每件物品的**真实净持有成本**。
- **回本目标线 & 消费清醒度评分**
  - 自定义每件物品的心理回本线（如咖啡 ≤ ¥8/次、耳机 ≤ ¥3.5/天），自动识别 **已回本 / 稳健服役 / 吃灰预警 / 已出回血**，首页顶部直出「回本王者 vs 吃灰警报」对比展台。
- **「值不值得买」冲动消费拔草计算器**
  - 下单前花 10 秒拖动滑块，自动折算净单次成本、等效拿铁杯数与至少需要使用的次数，直接给出 **闭眼冲 / 冷静 72 小时 / 快跑吃灰警告** 理性判决。
- **3:4 小红书超清海报工坊（原生 2x Canvas，零水印）**
  - 一键导出 **1200×1600 (3:4)** 超清 PNG，内置 **杂志画报 Editorial / 超市热敏小票 Receipt / 暗室画廊 Gallery** 三套高定版式，支持勾选「年度吃灰反思」反差模块。
- **克制高级审美 & 全端适配**
  - 内置 **宣纸暖白 / 苹果银灰 / 暗室炭黑** 3 套极简主题与 **中 / EN 双语一键切换**；支持上传物品实拍照片（前端自动等比压缩存入本地）、JSON 完整备份恢复、UTF-8 BOM CSV 导出（Excel 打开不乱码）。

---

## 本地运行与开发 · Local Development

```bash
git clone https://github.com/maile456/worthledger.git
cd worthledger
npm install
npm run dev
```

### 测试与构建 · Test & Build

```bash
npm run typecheck   # TypeScript 严格类型检查
npm test            # Vitest 单元测试与 UI 集成测试
npm run build       # 构建静态站点至 dist/
```

---

## 隐私与开源协议 · Privacy & License

- **100% 本地存储**：所有物品数据、图片缩略图与偏好设置均保存在你的浏览器 `localStorage` 中，不经过任何后端服务器，随时可一键导出 JSON/CSV 备份带走。
- **开源协议**：本项目基于 [MIT License](./LICENSE) 开源，欢迎 Star、Fork 或二次定制。
