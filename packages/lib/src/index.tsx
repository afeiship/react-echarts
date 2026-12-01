import cx from 'classnames';
import fde from 'fast-deep-equal';
import { forwardRef, useCallback, useEffect, useRef, useState } from 'react';
import type { EChartsInitOpts, EChartsOption, EChartsType } from 'echarts';
import { CLASS_NAME, DEFAULT_NAME, EVENTS, SCRIPT_URL } from './constants';
import { eventBus } from './event-bus';
import { loadEcharts, type EchartsModule } from './load-echarts';
import { useCommand } from './use-command';

// @ts-ignore
import SpinnerSVG from './spinner-1s-200px.svg';

export type OnReadyCallback = (params: { chart: EChartsType; echarts: EchartsModule }) => void;

export type ReactEchartsProps = React.ComponentPropsWithRef<'div'> & {
  /**
   * The identity name, used by `useCommand` to address this instance.
   * @default '@'
   */
  name?: string;
  /**
   * The echarts option object.
   * @default {}
   */
  option?: EChartsOption;
  /**
   * Echarts init options, e.g. `{ renderer: 'svg', devicePixelRatio: 2 }`.
   * @default {}
   */
  initOptions?: EChartsInitOpts;
  /**
   * The registered theme name, or an inline theme object.
   * @default null
   */
  theme?: string | object | null;
  /**
   * Main echarts script URL.
   * @default 'https://cdnjs.cloudflare.com/ajax/libs/echarts/6.1.0/echarts.min.js'
   */
  scriptURL?: string;
  /**
   * Called once the chart instance is ready.
   */
  onReady?: OnReadyCallback;
};

const ReactEchartsRender = forwardRef<HTMLDivElement, ReactEchartsProps>((props, ref) => {
  const {
    name = DEFAULT_NAME,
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
  const chartRef = useRef<EChartsType | null>(null);
  // the latest props, so the async init effect never reads a stale closure
  const latestRef = useRef({ option, initOptions, theme, onReady });
  latestRef.current = { option, initOptions, theme, onReady };
  // `option` is compared deeply: an equal-but-new object must not touch the chart
  const appliedOptionRef = useRef<EChartsOption | undefined>(undefined);

  const setRoot = useCallback(
    (node: HTMLDivElement | null) => {
      rootRef.current = node;
      if (typeof ref === 'function') ref(node);
      else if (ref) ref.current = node;
    },
    [ref]
  );

  // init / dispose
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;

    let disposed = false;
    let chart: EChartsType | null = null;
    const observer = new ResizeObserver(() => chart?.resize());
    observer.observe(el);

    loadEcharts(scriptURL)
      .then((echarts) => {
        if (disposed) return;
        const { option: opt, initOptions: opts, theme: th, onReady: cb } = latestRef.current;
        chart = echarts.init(el, th, opts);
        chart.setOption(opt);
        appliedOptionRef.current = opt;
        chartRef.current = chart;
        setReady(true);
        cb?.({ chart, echarts });
      })
      .catch((error) => {
        console.error('[react-echarts] failed to initialize echarts:', error);
      });

    return () => {
      disposed = true;
      observer.disconnect();
      chart?.dispose();
      chart = null;
      chartRef.current = null;
      appliedOptionRef.current = undefined;
      setReady(false);
    };
  }, [scriptURL]);

  // option updates
  useEffect(() => {
    const chart = chartRef.current;
    if (!chart) return;
    if (fde(option, appliedOptionRef.current)) return;
    appliedOptionRef.current = option;
    chart.setOption(option);
  }, [option]);

  // event bus commands
  useEffect(() => {
    const listener = eventBus.on(`${name}:loadEcharts`, () => {
      loadEcharts(scriptURL).catch((error) => {
        console.error('[react-echarts] failed to load echarts:', error);
      });
    });
    return () => listener.destroy();
  }, [name, scriptURL]);

  return (
    <div {...rest} ref={setRoot} data-component={CLASS_NAME} className={cx(CLASS_NAME, className)}>
      {!ready && (
        <figure className={`${CLASS_NAME}__spinner`}>
          <img src={SpinnerSVG} alt="loading" role="presentation" aria-hidden="true" />
        </figure>
      )}
      {children}
    </div>
  );
});

ReactEchartsRender.displayName = CLASS_NAME;

const ReactEcharts = Object.assign(ReactEchartsRender, {
  version: __VERSION__,
  events: EVENTS,
  event: eventBus,
  /**
   * Preload the echarts script without rendering a chart.
   */
  loadEcharts: (inUrl: string = SCRIPT_URL) => loadEcharts(inUrl),
});

export { useCommand };
export type { EChartsInitOpts, EChartsOption, EChartsType };
export default ReactEcharts;
