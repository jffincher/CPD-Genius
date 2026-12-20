import React, { useEffect, useRef } from 'react';
import { select, arc as d3Arc, interpolate as d3Interpolate } from 'd3';

interface GoalProgressProps {
  current: number;
  target: number;
}

const GoalProgress: React.FC<GoalProgressProps> = ({ current, target }) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current) return;

    const width = 200;
    const height = 200;
    const margin = 10;
    const radius = Math.min(width, height) / 2 - margin;

    const svg = select(svgRef.current);
    svg.selectAll("*").remove(); // Clear previous

    const g = svg
      .attr("width", width)
      .attr("height", height)
      .append("g")
      .attr("transform", `translate(${width / 2},${height / 2})`);

    // Background circle
    g.append("circle")
      .attr("r", radius)
      .attr("fill", "#e2e8f0") // slate-200
      .attr("stroke", "none");

    const percentage = Math.min(100, Math.max(0, (current / target) * 100));
    
    // Scale for the arc
    const arc = d3Arc<any>()
      .innerRadius(radius - 15)
      .outerRadius(radius)
      .startAngle(0)
      .cornerRadius(10);

    // Foreground arc (progress)
    const backgroundArc = d3Arc<any>()
      .innerRadius(radius - 15)
      .outerRadius(radius)
      .startAngle(0)
      .endAngle(2 * Math.PI);

    g.append("path")
      .attr("d", backgroundArc as any)
      .attr("fill", "#cbd5e1"); // slate-300

    const foregroundPath = g.append("path")
      .datum({ endAngle: 0 })
      .attr("fill", "#2563eb") // blue-600
      .attr("d", arc as any);

    // Animate
    foregroundPath.transition()
      .duration(1000)
      .attrTween("d", function(d) {
        const interpolate = d3Interpolate(d.endAngle, (percentage / 100) * 2 * Math.PI);
        return function(t) {
          d.endAngle = interpolate(t);
          return arc(d) || "";
        };
      });

    // Text label
    g.append("text")
      .attr("text-anchor", "middle")
      .attr("dy", "-0.5em")
      .attr("class", "text-3xl font-bold fill-slate-700")
      .style("font-size", "2.5rem")
      .style("font-weight", "bold")
      .style("fill", "#334155")
      .text(`${Math.round(percentage)}%`);

    g.append("text")
      .attr("text-anchor", "middle")
      .attr("dy", "1.5em")
      .attr("class", "text-sm fill-slate-500")
      .style("font-size", "0.875rem")
      .style("fill", "#64748b")
      .text("of Annual Goal");

  }, [current, target]);

  return <svg ref={svgRef}></svg>;
};

export default GoalProgress;