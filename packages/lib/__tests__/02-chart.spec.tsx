/**
 * 图表生命周期测试
 * 用假的 `window.echarts` 绕开真实 canvas 渲染，验证：
 * - init / setOption / onReady 是否按预期调用
 * - 深度相等的新 option 不会触发 setOption
 * - option 变化会同步到图表实例
 * - 卸载时 dispose 实例
 * - 静态 preload() 能预加载 echarts 脚本
 */
import { render, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import ReactEcharts from '../src';
import { loadEcharts } from '../src/load-echarts';

// 让 `loadEcharts` 可以被断言，同时保留真实实现（命中 window.echarts 时立即 resolve）
vi.mock('../src/load-echarts', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../src/load-echarts')>();
  const mocked = vi.fn(actual.loadEcharts);
  return { ...actual, loadEcharts: mocked, default: mocked };
});

const createFakeChart = () => ({
  setOption: vi.fn(),
  resize: vi.fn(),
  dispose: vi.fn(),
  on: vi.fn(),
});

const mockEcharts = () => {
  const chart = createFakeChart();
  const echarts = { init: vi.fn((_dom: HTMLElement) => chart), registerTheme: vi.fn() };
  window.echarts = echarts as never;
  return { chart, echarts };
};

const optionOf = (data: number[]) => ({
  xAxis: { data: ['A', 'B'] },
  series: [{ type: 'bar' as const, data }],
});

describe('ReactEcharts (chart)', () => {
  afterEach(() => {
    delete window.echarts;
    vi.clearAllMocks();
  });

  it('should init the chart, apply option and call onReady', async () => {
    const { chart, echarts } = mockEcharts();
    const onReady = vi.fn();
    const opt = optionOf([1, 2]);

    render(<ReactEcharts option={opt} onReady={onReady} />);

    await waitFor(() => expect(onReady).toHaveBeenCalledTimes(1));
    expect(echarts.init).toHaveBeenCalledWith(expect.any(HTMLDivElement), undefined, undefined);
    expect(chart.setOption).toHaveBeenCalledWith(opt);
    expect(onReady).toHaveBeenCalledWith({ chart, echarts });
  });

  it('should pass theme and initOptions to echarts.init', async () => {
    const { echarts } = mockEcharts();

    render(<ReactEcharts theme="dark" initOptions={{ renderer: 'svg' }} />);

    await waitFor(() => expect(echarts.init).toHaveBeenCalled());
    expect(echarts.init).toHaveBeenCalledWith(expect.any(HTMLDivElement), 'dark', {
      renderer: 'svg',
    });
  });

  it('should mount echarts into a dedicated container, not the root', async () => {
    const { echarts } = mockEcharts();
    const { container } = render(<ReactEcharts />);

    await waitFor(() => expect(echarts.init).toHaveBeenCalled());
    const mountNode = vi.mocked(echarts.init).mock.calls[0][0] as HTMLDivElement;
    const root = container.firstChild as HTMLDivElement;

    expect(mountNode).not.toBe(root);
    expect(mountNode.parentElement).toBe(root);
    expect(mountNode).toHaveClass('react-echarts__container');
  });

  it('should keep React children outside the echarts container', () => {
    const { container } = render(<ReactEcharts>fallback</ReactEcharts>);
    const mountNode = container.querySelector('.react-echarts__container');

    expect(mountNode).toBeEmptyDOMElement();
    expect(container.querySelector('.react-echarts__spinner')?.parentElement).toHaveClass(
      'react-echarts'
    );
    expect(container).toHaveTextContent('fallback');
  });

  it('should survive echarts wiping its own container (zrender clears innerHTML)', async () => {
    const chart = createFakeChart();
    window.echarts = {
      init: (dom: HTMLElement) => {
        dom.innerHTML = '';
        return chart;
      },
    } as never;

    const { container } = render(<ReactEcharts>fallback</ReactEcharts>);

    await waitFor(() => expect(container.querySelector('.react-echarts__spinner')).toBeNull());
    expect(container).toHaveTextContent('fallback');
  });

  it('should hide the spinner once ready', async () => {
    mockEcharts();
    const { container } = render(<ReactEcharts />);

    await waitFor(() => expect(container.querySelector('.react-echarts__spinner')).toBeNull());
  });

  it('should skip setOption when option is deeply equal', async () => {
    const { chart } = mockEcharts();
    const { rerender } = render(<ReactEcharts option={optionOf([1, 2])} />);

    await waitFor(() => expect(chart.setOption).toHaveBeenCalledTimes(1));
    rerender(<ReactEcharts option={optionOf([1, 2])} />);

    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(chart.setOption).toHaveBeenCalledTimes(1);
  });

  it('should setOption again when option changes', async () => {
    const { chart } = mockEcharts();
    const { rerender } = render(<ReactEcharts option={optionOf([1, 2])} />);

    await waitFor(() => expect(chart.setOption).toHaveBeenCalledTimes(1));
    const next = optionOf([3, 4]);
    rerender(<ReactEcharts option={next} />);

    await waitFor(() => expect(chart.setOption).toHaveBeenLastCalledWith(next));
  });

  it('should dispose the chart on unmount', async () => {
    const { chart } = mockEcharts();
    const { unmount } = render(<ReactEcharts />);

    await waitFor(() => expect(loadEcharts).toHaveBeenCalled());
    expect(chart.dispose).not.toHaveBeenCalled();
    unmount();
    expect(chart.dispose).toHaveBeenCalledTimes(1);
  });

  it('should preload echarts via static preload()', async () => {
    mockEcharts();

    ReactEcharts.preload();

    await waitFor(() => expect(loadEcharts).toHaveBeenCalled());
    expect(loadEcharts).toHaveBeenCalledWith(
      'https://cdnjs.cloudflare.com/ajax/libs/echarts/6.1.0/echarts.min.js'
    );
  });

  it('should not double-load when preload() runs after the chart is ready', async () => {
    const { echarts } = mockEcharts();

    render(<ReactEcharts />);
    await waitFor(() => expect(echarts.init).toHaveBeenCalled());
    const preloadResult = await ReactEcharts.preload();

    // window.echarts already present: resolves to the same namespace, no second script load
    expect(preloadResult.init).toBe(echarts.init);
    expect(loadEcharts).toHaveBeenCalledTimes(2);
  });
});
