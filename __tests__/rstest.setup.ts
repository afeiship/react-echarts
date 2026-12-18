import { afterEach, beforeEach, expect } from '@rstest/core';
import * as jestDomMatchers from '@testing-library/jest-dom/matchers';
import { cleanup } from '@testing-library/react';

expect.extend(jestDomMatchers);

// happy-dom does not ship ResizeObserver; the component uses it for auto-resize.
class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}

if (!('ResizeObserver' in globalThis)) {
  globalThis.ResizeObserver = ResizeObserverStub as unknown as typeof ResizeObserver;
}

// happy-dom 禁止加载外部脚本；每个用例前提供最小 echarts stub，
// 避免组件尝试加载 CDN 脚本产生未处理的异常。图表测试会用各自的 mock 覆盖。
beforeEach(() => {
  if (!window.echarts) {
    window.echarts = {
      init: () => ({ setOption() {}, resize() {}, dispose() {}, on() {} }),
    } as never;
  }
});

// rstest 不像 jest 那样自动注入全局 afterEach，@testing-library 的自动清理不会生效
afterEach(() => {
  cleanup();
  delete window.echarts;
});
