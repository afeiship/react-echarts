/**
 * Shared constants of the component.
 */
export const CLASS_NAME = 'react-echarts';

/**
 * Default identity name used by the event bus.
 */
export const DEFAULT_NAME = '@';

/**
 * Echarts is injected as a `<script>` tag, the id keeps it idempotent.
 */
export const SCRIPT_ID = 'ck__echarts';

/**
 * Echarts distributed script, pinned to the latest stable major (6.x).
 */
export const SCRIPT_URL = 'https://cdnjs.cloudflare.com/ajax/libs/echarts/6.1.0/echarts.min.js';

/**
 * Commands this component listens to.
 */
export const EVENTS = ['loadEcharts'] as const;

export type EchartsEvent = (typeof EVENTS)[number];
