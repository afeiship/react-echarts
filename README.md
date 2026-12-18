# react-echarts

Echarts for react.

React 18/19 函数组件封装的 ECharts 图表容器。echarts 运行时从 CDN 懒加载，不会打进业务包；`echarts` 只用于类型推导。

```jsx
import ReactEcharts from '@jswork/react-echarts';
import '@jswork/react-echarts/style.css';

<ReactEcharts
  style={{ width: '100%', height: 400 }}
  option={{ xAxis: { data: ['A', 'B'] }, yAxis: {}, series: [{ type: 'bar', data: [1, 2] }] }}
  onReady={({ chart }) => chart.on('click', console.log)}
/>;
```

样式是独立产物 `dist/style.css`，从 `exports["./style.css"]` 引入，JS 里不带样式副作用。

## Props

| Prop | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `option` | `EChartsOption` | `{}` | echarts 配置，深度相等时不会重复 `setOption` |
| `initOptions` | `EChartsInitOpts` | `undefined` | 传给 `echarts.init` 的第三参，如 `{ renderer: 'svg' }` |
| `theme` | `string \| object \| null` | `null` | 传给 `echarts.init` 的主题名或主题对象 |
| `scriptURL` | `string` | `…/echarts/6.1.0/echarts.min.js` | echarts 脚本地址 |
| `onReady` | `({ chart, echarts }) => void` | `undefined` | 实例就绪回调 |
| `className` | `string` | `''` | 追加类名，与基础类 `react-echarts` 合并 |
| `ref` | `Ref<HTMLDivElement>` | `undefined` | 指向根节点 |

其余 `div` 原生属性全部透传；根节点固定带 `data-component="react-echarts"`，不可被 props 覆盖。

## Statics

```tsx
import ReactEcharts from '@jswork/react-echarts';

ReactEcharts.preload(); // 不渲染图表的情况下，提前加载 CDN 脚本
ReactEcharts.preload('https://example.com/echarts.min.js'); // 自定义地址
ReactEcharts.version; // 当前版本号
```

## Notes

- 容器必须有尺寸（如 `style={{ width: '100%', height: 400 }}`）。
- 尺寸变化由 `ResizeObserver` 自动 `resize()`，卸载时 `dispose()`。
- 图表挂载在内部专用容器 `.react-echarts__container`（`width/height: 100%`）上；`children` 与 spinner 作为它的兄弟节点渲染 —— zrender 初始化/销毁会清空容器子节点，React 不能往里塞东西。
- 脚本只在浏览器侧加载，SSR 下不会触发。

## 工程

工程侧采用 **rslib** 打包（ESM + d.ts + 独立 css），**Rspress** 出文档和可交互 demo，**Rstest** 跑测试。文档里的 `` ```jsx preview `` 代码块会被实时编译成组件预览 —— 不需要单独的 example 工程，也不用 iframe 套壳。

```bash
pnpm install
pnpm dev         # Rspress 文档站（改 src 即时热更新，端口 4321）
pnpm test        # 跑测试
pnpm build       # 构建库到 dist/
pnpm typecheck   # 类型检查
pnpm docs:build  # 构建静态文档站到 doc_build/
pnpm release     # release-it 发版
```

## 目录

```text
├── src/
│   ├── react-echarts.tsx       组件本体 + props 定义
│   ├── constants.ts / load-echarts.ts / spinner.ts
│   └── style.css               组件样式（独立产物）
├── __sites__/                  文档站（Rspress root）
│   ├── _meta.json              侧边栏顺序
│   ├── index.mdx               首页
│   ├── react-echarts.mdx       组件文档
│   └── public/                 PWA manifest / icon / sw
├── docs/                       AI 协作产出的 markdown，不参与构建
├── __tests__/                  Rstest 用例
├── rslib.config.ts             库构建
└── rspress.config.ts           文档站
```

## 预览

- https://afeiship.github.io/react-echarts/

## License

Code released under [the MIT license](https://github.com/afeiship/react-echarts/blob/main/LICENSE.txt).
