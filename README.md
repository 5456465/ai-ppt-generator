# AI PPT 生成器（SlideCraft · Anna App）

基于 **Anna App（`schema: 4` · `static-spa`）** 构建的纯前端 AI 幻灯片工作台，采用 **React + TypeScript + Tailwind CSS + PptxGenJS**，零独立后端、零硬编码外部 API Key，所有 AI 能力均严格经由 Anna 宿主 `anna.llm.*` 代理执行。

## Anna Staging 应用信息

| 字段 | 配置值 | 来源文件 |
|---|---|---|
| 应用名称（`name`） | `AI PPT 生成器` | `app.json` |
| 应用标识（`slug`） | `ai-ppt-generator` | `app.json` |
| 分类（`category`） | `productivity` | `app.json` |
| 默认视图（`ui.views[0]`） | `name: "main"` / `title: "AI PPT 生成器"` | `manifest.json` |
| 生产 Mock 开关 | `VITE_USE_MOCK=false` | `.env.production` |

## 架构与核心设计

### 1. 两步流产品架构
1. **主题 → 可编辑大纲**：用户输入主题、页数（4/6/8 页）与风格，调用 `generateOutline` 生成结构化大纲卡片；用户可直接编辑标题、增删要点、调整页序与单页版式。
2. **大纲 → 结构化幻灯片 JSON → 实时预览与导出**：确认大纲后调用 `generateDeckFromOutline` 产出完整 `SlideDeck` JSON，在三栏工作台中支持 16:9 实时预览、6 套主题切换、逐页微调、AI 单页润色、全屏放映及一键导出 `.pptx`。

### 2. 纯前端结构化 JSON + PptxGenJS 选型
- **纯静态 SPA 打包**：Vite 配置 `base: "./"` 并构建至 `bundle/`，满足 Anna 平台沙箱 iframe 与 CSP 约束，无需任何服务端转发或文件渲染服务。
- **结构化协议驱动双端一致**：所有页面统一抽象为 6 种版式（`cover`、`bullets`、`metrics`、`two-column`、`timeline`、`closing`）与共享主题色板（`src/constants/themes.ts`），前端 `SlidePreview.tsx` 与浏览器端 `PptxGenJS` 导出器（`src/services/pptxExporter.ts`）读取同一份 `SlideDeck` JSON，保证预览与导出的 `.pptx`（含演讲者备注）高度一致。

### 3. JSON 容错与 `thinking: false` 控耗设计
- **宿主直连与自动降级**：`src/services/llmClient.ts` 动态加载 Anna 宿主提供的 `/static/anna-apps/_sdk/latest/index.js`，优先调用 `anna.llm.stream`（65,536 token 上限），遇到旧版宿主 `-32601` 时自动降级至 `anna.llm.complete`（8,192 token 上限）。
- **`thinking: false` 显式控耗**：遵循 Anna Host API 规范，结构化 JSON 生成请求默认显式传入 `thinking: false`，防止推理型模型把隐藏思考 token 计入 `maxTokens` 导致输出截断、空内容或额外 CU 消耗；同时监测 `stopReason === "maxTokens"` 与 `APP_QUOTA_EXCEEDED` 等宿主错误码。
- **三层 JSON 容错与字段归一化**：`extractJsonFromLlmText` 依次尝试直接解析、提取 Markdown ` ```json ` 代码块、截取首尾 `{...}`；随后通过 `normalizeOutline` / `normalizeDeck` 校验合法版式并补全缺失字段，确保渲染与导出永不因模型格式波动崩溃。

### 4. 本地零额度 Mock 策略
- **Vite 本地开发（`.env.development`）**：默认 `VITE_USE_MOCK=true`，`llmClient` 直接返回内置 6 页多版式结构化大纲与幻灯片 JSON（`src/mocks/mockDeck.ts`），零额度消耗即可调试完整两步流、UI 微调与 `.pptx` 导出。
- **Anna 沙箱离线联调**：提供 `fixtures/mock-llm.jsonl`，配合 `npm run anna:dev:mock` 可在生产构建包（`VITE_USE_MOCK=false`）下零额度验证真实 Host RPC 桥接。
- **生产构建（`.env.production`）**：强制 `VITE_USE_MOCK=false`，确保发布包 100% 走 Anna 宿主 AI。

## 常用命令

```bash
npm install

# 1. 本地零额度开发（VITE_USE_MOCK=true）
npm run dev

# 2. 生产构建与 Anna 严格清单校验
npm run build
npm run anna:validate

# 3. Anna 本地沙箱离线回放 / 真实宿主联调
npm run anna:dev:mock
anna-app login --host https://staging.anna.partners
npm run anna:dev:real
```
