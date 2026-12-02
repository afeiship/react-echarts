# react-echarts
> Echarts for react.

[![version][version-image]][version-url]
[![license][license-image]][license-url]
[![download][download-image]][download-url]

## installation
```shell
pnpm add @jswork/react-echarts echarts
```

`echarts` 只用于类型推导，运行时的 echarts 由组件从 CDN 注入，不会被打进业务包。

## usage
1. import css
  ```css
  @import "@jswork/react-echarts/style.css";
  ```
2. import js
  ```js
  import { useEffect, useState } from 'react';
  import ReactEcharts, { useCommand } from '@jswork/react-echarts';
  import '@jswork/react-echarts/style.css';
  import type { EChartsOption, EChartsType } from 'echarts';

  // computed at runtime: Vite 8 no longer replaces `define` in dev, so no build-time constant here
  const buildTime = new Date().toLocaleString();

  const baseOption: EChartsOption = {
    title: { text: 'ECharts 6.1.0 入门示例' },
    tooltip: {},
    legend: { data: ['销量'] },
    xAxis: { data: ['衬衫', '羊毛衫', '雪纺衫', '裤子', '高跟鞋', '袜子'] },
    yAxis: {},
    series: [{ name: '销量', type: 'bar', data: [5, 20, 36, 10, 10, 20] }],
  };

  const nextOption: EChartsOption = {
    ...baseOption,
    title: { text: 'ECharts 6.1.0 - 数据已更新' },
    series: [{ name: '销量', type: 'bar', data: [1, 10, 56, 12, 16, 10] }],
  };

  function App() {
    const [chart, setChart] = useState<EChartsType>();
    const [opt, setOpt] = useState<EChartsOption>(baseOption);
    const { loadEcharts } = useCommand();

    useEffect(() => {
      window['ins'] = chart;
    }, [chart]);

    return (
      <div className="mx-auto mt-8 w-full max-w-6xl space-y-4 px-4">
        <div className="badge badge-warning absolute right-0 top-0 m-4">Build Time: {buildTime}</div>

        <ReactEcharts
          className="rounded-md border border-solid border-gray-300 p-5"
          style={{ width: '100%', height: 500 }}
          option={opt}
          onReady={({ chart }) => setChart(chart)}
        />

        <ReactEcharts
          className="rounded-md border border-solid border-gray-300 p-5"
          style={{ width: '100%', height: 300 }}
          option={opt}
          theme="dark"
        />

        <div className="flex gap-2">
          <button className="btn btn-primary" onClick={() => setOpt(nextOption)}>
            SetNewOption
          </button>
          <button className="btn" onClick={() => loadEcharts()}>
            Preload Echarts
          </button>
        </div>
      </div>
    );
  }

  export default App;
  ```

## props

| prop | type | default | description |
| --- | --- | --- | --- |
| `name` | `string` | `'@'` | 事件总线身份名，配合 `useCommand(name)` 寻址 |
| `option` | `EChartsOption` | `{}` | echarts 配置，深度相等时不会重复 `setOption` |
| `initOptions` | `EChartsInitOpts` | `undefined` | 传给 `echarts.init` 的第三参，如 `{ renderer: 'svg' }` |
| `theme` | `string \| object \| null` | `null` | 传给 `echarts.init` 的主题名或主题对象 |
| `scriptURL` | `string` | `…/echarts/6.1.0/echarts.min.js` | echarts 脚本地址 |
| `onReady` | `({ chart, echarts }) => void` | `undefined` | 实例就绪回调，`chart` 为 `EChartsType` |
| `className` | `string` | `''` | 追加类名，与基础类 `react-echarts` 合并 |
| `ref` | `Ref<HTMLDivElement>` | `undefined` | 指向根节点 |

其余 `div` 原生属性全部透传；根节点固定带 `data-component="react-echarts"`，不可被 props 覆盖。

## hooks

```tsx
import { useCommand } from '@jswork/react-echarts';

const { loadEcharts } = useCommand(); // 或 useCommand('my-chart') 指定 name
loadEcharts(); // 通过事件总线让对应实例预加载 echarts 脚本
```

也支持直接预加载，不依赖任何实例：

```tsx
import ReactEcharts from '@jswork/react-echarts';

ReactEcharts.loadEcharts();
ReactEcharts.version; // 当前版本号
ReactEcharts.event; // 共享的 EventMitt 实例
ReactEcharts.events; // ['loadEcharts']
```

## notes
- 容器必须有尺寸（如 `style={{ width: '100%', height: 400 }}`）。
- 尺寸变化由 `ResizeObserver` 自动 `resize()`，卸载时 `dispose()`。
- 图表挂载在内部专用容器 `.react-echarts__container`（`width/height: 100%`）上，`children` 与 spinner 作为它的兄弟节点渲染 —— zrender 初始化/销毁会清空容器子节点，React 不能往里塞东西。
- 脚本只在浏览器侧加载，SSR 下不会触发。
- CJS 消费者需取 `.default`：`require('@jswork/react-echarts').default`（双格式产物形状一致，没有 `module.exports` 改写魔法）。

## preview
- https://afeiship.github.io/react-echarts/

## license
Code released under [the MIT license](https://github.com/afeiship/react-echarts/blob/master/LICENSE.txt).

[version-image]: https://img.shields.io/npm/v/@jswork/react-echarts
[version-url]: https://npmjs.org/package/@jswork/react-echarts

[license-image]: https://img.shields.io/npm/l/@jswork/react-echarts
[license-url]: https://github.com/afeiship/react-echarts/blob/master/LICENSE.txt

[download-image]: https://img.shields.io/npm/dm/@jswork/react-echarts
[download-url]: https://www.npmjs.com/package/@jswork/react-echarts
