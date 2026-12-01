import { DEFAULT_NAME } from './constants';
import { execute } from './event-bus';

/**
 * Talk to a mounted `ReactEcharts` instance through the shared event bus.
 * @param inName - The `name` of the target component, defaults to `'@'`.
 */
export const useCommand = (inName?: string) => {
  const name = inName || DEFAULT_NAME;

  /**
   * Ask the instance to (pre)load the echarts script.
   */
  const loadEcharts = () => execute(name, 'loadEcharts');

  return { loadEcharts };
};

export default useCommand;
