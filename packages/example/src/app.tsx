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
