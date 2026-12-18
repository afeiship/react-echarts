import type { ComponentPropsWithRef } from 'react';
import { forwardRef, useCallback, useEffect, useRef, useState } from 'react';
import type { EChartsInitOpts, EChartsOption, EChartsType } from 'echarts';
import cx from 'classnames';
import fde from 'fast-deep-equal';
import { CLASS_NAME, SCRIPT_URL } from './constants';
import { loadEcharts, type EchartsModule } from './load-echarts';
import { SPINNER_DATA_URL } from './spinner';

// 构建期由 rslib / Rspress 的 source.define 注入（版本来自 package.json）。
declare const __PKG_VERSION__: string;

/**
 * 组件版本号，读取自 package.json。
 */
export const VERSION: string = __PKG_VERSION__;

/**
 * 图表实例就绪后的回调。
 */
export type OnReadyCallback = (params: { chart: EChartsType; echarts: EchartsModule }) => void;

/**
 * ECharts 图表容器组件。
 *
 * echarts 运行时由 CDN 懒加载，不会打进业务包；组件只依赖 `echarts` 的类型。
 */
export type ReactEchartsProps = ComponentPropsWithRef<'div'> & {
  /**
   * 图表配置项。
   * @default {}
   */
  option?: EChartsOption;
  /**
   * 传给 `echarts.init` 的初始化参数，如 `{ renderer: 'svg', devicePixelRatio: 2 }`。
   * @default {}
   */
  initOptions?: EChartsInitOpts;
  /**
   * 已注册的主题名，或内联主题对象。
   * @default null
   */
  theme?: string | object | null;
  /**
   * echarts 主脚本地址。
   * @default 'https://cdnjs.cloudflare.com/ajax/libs/echarts/6.1.0/echarts.min.js'
   */
  scriptURL?: string;
  /**
   * 图表实例就绪时触发一次，拿到 `chart` 与 `echarts` 命名空间。
   * @default undefined
   */
  onReady?: OnReadyCallback;
};

const ReactEchartsRender = forwardRef<HTMLDivElement, ReactEchartsProps>((props, ref) => {
  const {
    className,
    option = {},
    initOptions,
    theme,
    scriptURL = SCRIPT_URL,
    onReady,
    children,
    ...rest
  } = props;

  const [ready, setReady] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  // echarts 独占这个挂载节点：init/dispose 会清空它的 children，React 不能在里面渲染任何内容。
  const containerRef = useRef<HTMLDivElement | null>(null);
  const chartRef = useRef<EChartsType | null>(null);
  // 始终拿到最新的 props，避免异步 init 时闭包读到旧值。
  const latestRef = useRef({ option, initOptions, theme, onReady });
  latestRef.current = { option, initOptions, theme, onReady };
  // option 深度相等时不重复 setOption。
  const appliedOptionRef = useRef<EChartsOption>(option);

  const setRoot = useCallback(
    (node: HTMLDivElement | null) => {
      rootRef.current = node;
      if (typeof ref === 'function') ref(node);
      else if (ref) ref.current = node;
    },
    [ref],
  );

  // 初始化 / 卸载：只在 scriptURL 变化时重新加载。
  useEffect(() => {
    let disposed = false;
    const dom = containerRef.current;

    void loadEcharts(scriptURL).then((echarts) => {
      if (disposed || !dom) return;
      const chart = echarts.init(dom, latestRef.current.theme ?? undefined, latestRef.current.initOptions);
      chartRef.current = chart;
      appliedOptionRef.current = latestRef.current.option;
      chart.setOption(latestRef.current.option);
      setReady(true);
      latestRef.current.onReady?.({ chart, echarts });
    });

    return () => {
      disposed = true;
      chartRef.current?.dispose();
      chartRef.current = null;
      setReady(false);
    };
  }, [scriptURL]);

  // option 变化同步到图表实例；深度相等的新对象直接跳过。
  useEffect(() => {
    const chart = chartRef.current;
    if (!chart || !ready) return;
    if (fde(appliedOptionRef.current, option)) return;
    appliedOptionRef.current = option;
    chart.setOption(option);
  }, [option, ready]);

  // 尺寸变化自动 resize。
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const observer = new ResizeObserver(() => chartRef.current?.resize());
    observer.observe(root);
    return () => observer.disconnect();
  }, []);

  return (
    <div {...rest} ref={setRoot} data-component={CLASS_NAME} className={cx(CLASS_NAME, className)}>
      <div
        ref={containerRef}
        className={`${CLASS_NAME}__container`}
        style={{ width: '100%', height: '100%' }}
      />
      {!ready && (
        <figure className={`${CLASS_NAME}__spinner`}>
          <img src={SPINNER_DATA_URL} alt="loading" role="presentation" aria-hidden="true" />
        </figure>
      )}
      {children}
    </div>
  );
});

ReactEchartsRender.displayName = CLASS_NAME;

const ReactEcharts = Object.assign(ReactEchartsRender, {
  version: VERSION,
  /**
   * 不渲染图表的情况下，提前加载 echarts 脚本。
   */
  preload: (inUrl: string = SCRIPT_URL) => loadEcharts(inUrl),
});

export type { EChartsInitOpts, EChartsOption, EChartsType };
export default ReactEcharts;
