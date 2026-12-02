# react-echarts 2.1.0 API 简化 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 删除 event bus / useCommand / name 机制，新增静态 `ReactEcharts.preload(url?)`，版本升到 2.1.0。

**Architecture:** 组件回归纯 props + onReady 的常规 React 封装；CDN 动态加载特性保留，预加载改为静态方法。init/dispose/resize/深度比较逻辑不动。

**Tech Stack:** React 18+, TypeScript, tsup, vitest + @testing-library/react。

**Spec:** docs/superpowers/specs/2026-12-02-api-simplify-design.md（如未单独落盘，以本会话确认的方案 A 为准：删 bus、加 preload、保留 spinner/onReady/scriptURL）

## Global Constraints

- 版本号：`2.1.0`（packages/lib/package.json）
- 保留：spinner、`onReady({ chart, echarts })`、`scriptURL`、`theme`、`initOptions`、深度比较 setOption
- 删除：`name` prop、`use-command.ts`、`event-bus.ts`、`DEFAULT_NAME`、`EVENTS`、`ReactEcharts.event`/`events`/`loadEcharts` 静态属性、`useCommand` 导出
- 新增：`ReactEcharts.preload(url?: string): Promise<EchartsModule>`
- 提交信息英文；不推送远程

## Review Focus

- 删除 `@jswork/event-mitt` 依赖后，`packages/lib/package.json` 的 dependencies 需同步移除（grep 确认无残留 import）
- `preload()` 与组件 init 共享同一 `loadEcharts`（幂等，`window.echarts` 命中即 resolve）——测试需覆盖「preload 后组件不再重复加载脚本」
- 文档（README / llms.txt / scripts/TEMPLATE.md）与代码 API 一致，不得残留 `useCommand`/`name`/`events` 字样

---

### Task 1: lib 源码删 bus、加 preload

**Files:**
- Modify: `packages/lib/src/index.tsx`
- Modify: `packages/lib/src/constants.ts`（删 `DEFAULT_NAME`、`EVENTS`、`EchartsEvent`）
- Delete: `packages/lib/src/use-command.ts`、`packages/lib/src/event-bus.ts`
- Modify: `packages/lib/package.json`（version 2.1.0；移除 `@jswork/event-mitt`）
- Test: `packages/lib/__tests__/02-chart.spec.tsx`

**Interfaces:**
- Produces: `ReactEcharts.preload(url?: string): Promise<EchartsModule>`；props 不再含 `name`；不再导出 `useCommand`

- [ ] **Step 1: 改写测试**

`02-chart.spec.tsx`：删除 `useCommand` 相关用例（"should preload echarts when useCommand emits loadEcharts" 及 import），新增用例：

```tsx
it('should preload echarts via static preload()', async () => {
  ReactEcharts.preload();
  await waitFor(() => expect(loadEcharts).toHaveBeenCalled());
});
```

（`loadEcharts` mock 已在文件头部存在，复用。）

- [ ] **Step 2: 运行测试确认失败**

Run: `cd packages/lib && pnpm test`
Expected: FAIL —— `ReactEcharts.preload` 不存在

- [ ] **Step 3: 实现修改**

`index.tsx`：
- 删除 `import { eventBus }`、`import { useCommand }`、`useCommand` 导出
- props 解构删除 `name`；删除 `name: loadEcharts` 的 event bus useEffect
- 静态挂载改为：

```tsx
const ReactEcharts = Object.assign(ReactEchartsRender, {
  version: VERSION,
  preload: (inUrl: string = SCRIPT_URL) => loadEcharts(inUrl),
});
```

- `constants.ts` 删 `DEFAULT_NAME`、`EVENTS`、`EchartsEvent`
- 删除 `use-command.ts`、`event-bus.ts`
- `package.json`：version → `2.1.0`，dependencies 移除 `@jswork/event-mitt`

- [ ] **Step 4: 运行全部测试确认通过**

Run: `cd packages/lib && pnpm test`
Expected: PASS

- [ ] **Step 5: 构建确认**

Run: `cd packages/lib && pnpm build`
Expected: 成功，无类型错误

- [ ] **Step 6: Commit**

```bash
git add -A packages/lib
git commit -m "feat!: replace event bus with static preload(), drop useCommand"
```

### Task 2: example 同步

**Files:**
- Modify: `packages/example/src/app.tsx`

**Interfaces:**
- Consumes: `ReactEcharts.preload()`（Task 1）

- [ ] **Step 1: 更新示例**

`app.tsx`：删除 `useCommand` import 与调用，按钮 onClick 改为 `ReactEcharts.preload()`；`<ReactEcharts>` 上的 `name` prop（如有）删除。

- [ ] **Step 2: 验证 dev server 可编译**

Run: `cd packages/example && pnpm build`
Expected: 成功

- [ ] **Step 3: Commit**

```bash
git add packages/example
git commit -m "chore(example): use static preload() API"
```

### Task 3: 文档同步

**Files:**
- Modify: `README.md`、`llms.txt`、`scripts/TEMPLATE.md`

- [ ] **Step 1: 更新文档**

三处统一：
- 删除 `useCommand` 章节/示例，改为 `ReactEcharts.preload(); // preload the echarts script without rendering a chart`
- props 表删除 `name` 行
- 静态属性说明：删除 `events`，`loadEcharts` 改为 `preload`
- 全文 grep 确认无 `useCommand`、`eventBus`、`DEFAULT_NAME`、`ReactEcharts.events` 残留

- [ ] **Step 2: Commit**

```bash
git add README.md llms.txt scripts/TEMPLATE.md
git commit -m "docs: replace useCommand with static preload() API"
```
