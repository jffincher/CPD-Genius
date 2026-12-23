import React, { useEffect, useRef } from 'react';
import { select, arc as d3Arc, interpolate as d3Interpolate, easeCubicInOut } from 'd3';

interface GoalProgressProps {
  current: number;
  target: number;
  unitLabel?: string;
}

const GoalProgress: React.FC<GoalProgressProps> = ({ current, target, unitLabel = 'hours' }) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current) return;

    const width = 196;
    const height = 196;
    const radius = 84;
    const strokeWidth = 11;

    const svg = select(svgRef.current);
    svg.selectAll('*').remove();

    const g = svg
      .attr('width', width)
      .attr('height', height)
      .attr('viewBox', `0 0 ${width} ${height}`)
      .append('g')
      .attr('transform', `translate(${width / 2},${height / 2})`);

    const percentage = target > 0 ? Math.min(100, Math.max(0, (current / target) * 100)) : 0;
    const targetEndAngle = (percentage / 100) * 2 * Math.PI;
    const isComplete = target > 0 && current >= target;

    const arc = d3Arc<{ endAngle: number }>()
      .innerRadius(radius - strokeWidth)
      .outerRadius(radius)
      .startAngle(0)
      .cornerRadius(strokeWidth / 2);

    const trackArc = d3Arc<{ endAngle: number }>()
      .innerRadius(radius - strokeWidth)
      .outerRadius(radius)
      .startAngle(0)
      .endAngle(2 * Math.PI);

    // Subtle track ring
    g.append('path')
      .attr('d', trackArc({ endAngle: 2 * Math.PI }) || '')
      .attr('fill', '#e2e6ec');

    // Progress arc
    const foregroundPath = g
      .append('path')
      .datum({ endAngle: 0 })
      .attr('fill', isComplete ? '#047857' : '#1e3a5f')
      .attr('d', (d) => arc(d) || '');

    const duration = 800;
    const interpolateAngle = d3Interpolate(0, targetEndAngle);
    let frameId = 0;
    let startTime: number | null = null;

    const step = (timestamp: number) => {
      if (startTime === null) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const progress = Math.min(1, elapsed / duration);
      const eased = easeCubicInOut(progress);
      foregroundPath.attr('d', arc({ endAngle: interpolateAngle(eased) }) || '');

      if (progress < 1) {
        frameId = window.requestAnimationFrame(step);
      }
    };

    if (targetEndAngle > 0) {
      frameId = window.requestAnimationFrame(step);
    }

    // Center percentage readout
    g.append('text')
      .attr('text-anchor', 'middle')
      .attr('dy', '0.1em')
      .style('font-family', '"IBM Plex Mono", ui-monospace, monospace')
      .style('font-size', '2rem')
      .style('font-weight', '600')
      .style('fill', '#0f172a')
      .text(`${Math.round(percentage)}%`);

    g.append('text')
      .attr('text-anchor', 'middle')
      .attr('dy', '1.9em')
      .style('font-family', '"Public Sans", system-ui, sans-serif')
      .style('font-size', '0.75rem')
      .style('font-weight', '500')
      .style('fill', '#64748b')
      .text(`of ${target} ${unitLabel}`);

    return () => {
      if (frameId) {
        window.cancelAnimationFrame(frameId);
      }
    };
  }, [current, target, unitLabel]);

  return <svg ref={svgRef} role="img" aria-label={`Annual goal progress: ${current} of ${target} ${unitLabel}`} />;
};

export default GoalProgress;