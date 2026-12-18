import { loadScript } from '@jswork/loadkit';
import { SCRIPT_ID, SCRIPT_URL } from './constants';

/**
 * The echarts namespace object injected by the CDN script.
 */
export type EchartsModule = typeof import('echarts');

declare global {
  interface Window {
    echarts?: EchartsModule;
  }
}

/**
 * Load echarts from the CDN once, reusing whatever is already on `window.echarts`.
 * Resolves with the echarts namespace, rejects on SSR or a failed script load.
 */
export const loadEcharts = (inUrl: string = SCRIPT_URL): Promise<EchartsModule> => {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('[react-echarts] echarts can only be loaded in the browser.'));
  }

  if (window.echarts) return Promise.resolve(window.echarts);

  return loadScript(inUrl, { id: SCRIPT_ID }).then(() => {
    const echarts = window.echarts;
    if (!echarts) throw new Error(`[react-echarts] failed to load echarts from: ${inUrl}`);
    return echarts;
  });
};

export default loadEcharts;
