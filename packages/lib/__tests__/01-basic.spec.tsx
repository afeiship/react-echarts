/**
 * 基础渲染测试
 * 验证组件在没有任何 echarts 环境时的外壳行为：
 * - 默认 className / data-component 是否正确应用
 * - 自定义 className 是否能正确合并
 * - rest props 是否透传，且 data-component 不可被覆盖
 * - ref 是否指向真实 DOM 节点
 * - 加载中的 spinner 是否渲染
 */
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { createRef } from 'react';
import ReactEcharts from '../src';

describe('ReactEcharts (shell)', () => {
  it('should render with default className', () => {
    const { container } = render(<ReactEcharts />);
    expect(container.firstChild).toHaveClass('react-echarts');
    expect(container.firstChild).toHaveAttribute('data-component', 'react-echarts');
  });

  it('should merge custom className', () => {
    const { container } = render(<ReactEcharts className="custom-class" />);
    expect(container.firstChild).toHaveClass('react-echarts', 'custom-class');
  });

  it('should pass through rest props', () => {
    render(<ReactEcharts id="custom-id" data-role="test" />);
    expect(document.getElementById('custom-id')).toHaveAttribute('data-role', 'test');
  });

  it('should not allow overriding data-component', () => {
    const { container } = render(<ReactEcharts data-component="custom" />);
    expect(container.firstChild).toHaveAttribute('data-component', 'react-echarts');
  });

  it('should forward ref to the root element', () => {
    const ref = createRef<HTMLDivElement>();
    render(<ReactEcharts ref={ref} />);
    expect(ref.current).toBeInstanceOf(HTMLDivElement);
    expect(ref.current).toHaveAttribute('data-component', 'react-echarts');
  });

  it('should render the loading spinner before echarts is ready', () => {
    const { container } = render(<ReactEcharts />);
    expect(container.querySelector('.react-echarts__spinner')).toBeInTheDocument();
  });

  it('should render children', () => {
    render(<ReactEcharts>chart placeholder</ReactEcharts>);
    expect(screen.getByText('chart placeholder')).toBeInTheDocument();
  });
});
