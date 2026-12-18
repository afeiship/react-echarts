/**
 * 外壳行为与图表生命周期测试。
 * 用假的 `window.echarts` 绕开真实 canvas 渲染，验证：
 * - className / data-component / 原生 props / ref 透传
 * - spinner 在加载中显示、就绪后隐藏
 * - init / setOption / onReady / dispose 是否按预期调用
 * - 深度相等的新 option 不会触发 setOption
 * - 静态 preload() 预加载 echarts 脚本
 *
 * 注意：Rstest 运行时提供全局 `rs`（fn / mocked / clearAllMocks），不要从包里 import。
 */
import { afterEach, describe, expect, it } from '@rstest/core';
import { render, screen, waitFor } from '@testing-library/react';
import { createRef } from 'react';
import ReactEcharts, { VERSION } from '../src';

const createFakeChart = () => ({
  setOption: rs.fn(),
  resize: rs.fn(),
  dispose: rs.fn(),
  on: rs.fn(),
});

const mockEcharts = () => {
  const chart = createFakeChart();
  const echarts = { init: rs.fn((_dom: HTMLElement) => chart), registerTheme: rs.fn() };
  window.echarts = echarts as never;
  return { chart, echarts };
};

const optionOf = (data: number[]) => ({
  xAxis: { data: ['A', 'B'] },
  series: [{ type: 'bar' as const, data }],
});

describe('ReactEcharts (shell)', () => {
  afterEach(() => {
    delete window.echarts;
    rs.clearAllMocks();
  });

  it('should render with default className', async () => {
    const { container } = render(<ReactEcharts />);
    expect(container.firstChild).toHaveClass('react-echarts');
    expect(container.firstChild).toHaveAttribute('data-component', 'react-echarts');
    await waitFor(() => expect(container.querySelector('.react-echarts__spinner')).toBeNull());
  });

  it('should merge custom className', async () => {
    const { container } = render(<ReactEcharts className="custom-class" />);
    expect(container.firstChild).toHaveClass('react-echarts', 'custom-class');
    await waitFor(() => expect(container.querySelector('.react-echarts__spinner')).toBeNull());
  });

  it('should pass through rest props', async () => {
    render(<ReactEcharts id="custom-id" data-role="test" />);
    expect(document.getElementById('custom-id')).toHaveAttribute('data-role', 'test');
    await waitFor(() => expect(document.querySelector('.react-echarts__spinner')).toBeNull());
  });

  it('should not allow overriding data-component', async () => {
    const { container } = render(<ReactEcharts data-component="custom" />);
    expect(container.firstChild).toHaveAttribute('data-component', 'react-echarts');
    await waitFor(() => expect(container.querySelector('.react-echarts__spinner')).toBeNull());
  });

  it('should forward ref to the root element', async () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(<ReactEcharts ref={ref} />);
    expect(ref.current).toBeInstanceOf(HTMLDivElement);
    expect(ref.current).toHaveAttribute('data-component', 'react-echarts');
    await waitFor(() => expect(container.querySelector('.react-echarts__spinner')).toBeNull());
  });

  it('should render the loading spinner before echarts resolves', () => {
    // mockEcharts 让 loadEcharts 同步命中 window.echarts，
    // 但 setReady 在 microtask 后才 flush，首次渲染断言时 spinner 仍在。
    mockEcharts();
    const { container } = render(<ReactEcharts />);
    expect(container.querySelector('.react-echarts__spinner')).toBeInTheDocument();
  });

  it('should render children', async () => {
    render(<ReactEcharts>chart placeholder</ReactEcharts>);
    expect(screen.getByText('chart placeholder')).toBeInTheDocument();
    await waitFor(() => expect(document.querySelector('.react-echarts__spinner')).toBeNull());
  });

  it('should expose the package version', () => {
    expect(VERSION).toBeTruthy();
  });
});

describe('ReactEcharts (chart)', () => {
  afterEach(() => {
    delete window.echarts;
    rs.clearAllMocks();
  });

  it('should init the chart, apply option and call onReady', async () => {
    const { chart, echarts } = mockEcharts();
    const onReady = rs.fn();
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
    const mountNode = rs.mocked(echarts.init).mock.calls[0][0] as HTMLDivElement;
    const root = container.firstChild as HTMLDivElement;

    expect(mountNode).not.toBe(root);
    expect(mountNode.parentElement).toBe(root);
    expect(mountNode).toHaveClass('react-echarts__container');
  });

  it('should keep React children outside the echarts container', async () => {
    mockEcharts();
    const { container } = render(<ReactEcharts>fallback</ReactEcharts>);
    const mountNode = container.querySelector('.react-echarts__container');

    expect(mountNode).toBeEmptyDOMElement();
    await waitFor(() => expect(container.querySelector('.react-echarts__spinner')).toBeNull());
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
    const { chart, echarts } = mockEcharts();
    const { unmount } = render(<ReactEcharts />);

    await waitFor(() => expect(echarts.init).toHaveBeenCalled());
    expect(chart.dispose).not.toHaveBeenCalled();
    unmount();
    expect(chart.dispose).toHaveBeenCalledTimes(1);
  });

  it('should preload echarts via static preload()', async () => {
    const { echarts } = mockEcharts();

    const loaded = await ReactEcharts.preload();

    expect(loaded.init).toBe(echarts.init);
  });

  it('should resolve the same namespace when preload() runs after the chart is ready', async () => {
    const { echarts } = mockEcharts();

    render(<ReactEcharts />);
    await waitFor(() => expect(echarts.init).toHaveBeenCalled());
    const preloadResult = await ReactEcharts.preload();

    expect(preloadResult.init).toBe(echarts.init);
    expect(echarts.init).toHaveBeenCalledTimes(1);
  });
});
