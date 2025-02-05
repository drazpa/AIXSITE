import React, { useEffect, useRef } from 'react';
import { createChart } from 'lightweight-charts';

const mockData = [
  { time: '2024-01-01', value: 0.20 },
  { time: '2024-01-02', value: 0.22 },
  { time: '2024-01-03', value: 0.25 },
  { time: '2024-01-04', value: 0.23 },
  { time: '2024-01-05', value: 0.26 },
];

export function BalanceChart() {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<any>(null);

  useEffect(() => {
    if (chartContainerRef.current) {
      const chart = createChart(chartContainerRef.current, {
        layout: {
          background: { type: 'solid', color: 'transparent' },
          textColor: 'rgba(255, 255, 255, 0.7)',
        },
        grid: {
          vertLines: { color: 'rgba(255, 255, 255, 0.1)' },
          horzLines: { color: 'rgba(255, 255, 255, 0.1)' },
        },
        rightPriceScale: {
          borderVisible: false,
        },
        timeScale: {
          borderVisible: false,
          timeVisible: true,
        },
        crosshair: {
          vertLine: {
            color: 'rgba(255, 255, 255, 0.3)',
            width: 1,
            style: 3,
          },
          horzLine: {
            color: 'rgba(255, 255, 255, 0.3)',
            width: 1,
            style: 3,
          },
        },
        handleScroll: false,
        handleScale: false,
      });

      const areaSeries = chart.addAreaSeries({
        lineColor: 'rgba(255, 255, 255, 0.8)',
        topColor: 'rgba(255, 255, 255, 0.3)',
        bottomColor: 'rgba(255, 255, 255, 0.05)',
        lineWidth: 2,
      });

      areaSeries.setData(mockData);
      chart.timeScale().fitContent();
      chartRef.current = chart;

      return () => {
        chart.remove();
      };
    }
  }, []);

  return <div ref={chartContainerRef} className="w-full h-[200px]" />;
}