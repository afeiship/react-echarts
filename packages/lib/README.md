# @jswork/react-echarts
> Echarts for react.

React 18/19 函数组件封装，echarts 从 CDN 懒加载（默认 6.1.0），不打包进业务产物。

## install
```shell
pnpm add @jswork/react-echarts echarts
```

## usage
```tsx
import ReactEcharts from '@jswork/react-echarts';
import '@jswork/react-echarts/style.css';

<ReactEcharts
  style={{ width: '100%', height: 400 }}
  option={{ xAxis: { data: ['A', 'B'] }, yAxis: {}, series: [{ type: 'bar', data: [1, 2] }] }}
  onReady={({ chart }) => chart.on('click', console.log)}
/>;
```

完整 API 见仓库根 README。
