import React, { useEffect, useRef, useState } from 'react';
import { createChart, IChartApi } from 'lightweight-charts';
import { CalendarRange } from 'lucide-react';

// Mock data generator for portfolio values
const generateMockData = (days: number, startValue: number) => {
  const data = [];
  let currentValue = startValue;
  const now = new Date();
  
  for (let i = days; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    
    // Add some random fluctuation
    const change = (Math.random() - 0.5) * 0.05; // 5% max change
    currentValue = currentValue * (1 + change);
    
    data.push({
      time: date.toISOString().split('T')[0],
      value: currentValue
    });
  }
  return data;
};

const timeFrames = [
  { label: '24H', days: 1 },
  { label: '7D', days: 7 },
  { label: '1M', days: 30 },
  { label: '3M', days: 90 },
  { label: '1Y', days: 365 },
  { label: 'ALL', days: 730 }
];

interface NetworkChartProps {
  portfolioValue: number;
}

export function NetworkChart({ portfolioValue }: NetworkChartProps) {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const [selectedTimeFrame, setSelectedTimeFrame] = useState(timeFrames[1]); // Default to 7D
  const [chartData, setChartData] = useState(() => 
    generateMockData(selectedTimeFrame.days, portfolioValue)
  );

  useEffect(() => {
    // Update chart data when time frame changes
    setChartData(generateMockData(selectedTimeFrame.days, portfolioValue));
  }, [selectedTimeFrame, portfolioValue]);

  useEffect(() => {
    if (chartContainerRef.current) {
      const handleResize = () => {
        const container = chartContainerRef.current;
        if (container && chartRef.current) {
          chartRef.current.applyOptions({ 
            width: container.clientWidth,
            height: container.clientHeight 
          });
          chartRef.current.timeScale().fitContent();
        }
      };

      const chart = createChart(chartContainerRef.current, {
        layout: {
          background: { type: 'solid', color: 'transparent' },
          textColor: 'rgba(255, 255, 255, 0.7)',
          fontSize: 12,
          fontFamily: 'Inter, system-ui, sans-serif',
        },
        grid: {
          vertLines: { color: 'rgba(255, 255, 255, 0.05)' },
          horzLines: { color: 'rgba(255, 255, 255, 0.05)' },
        },
        rightPriceScale: {
          borderVisible: false,
          autoScale: true,
          scaleMargins: {
            top: 0.2,
            bottom: 0.2,
          },
          borderColor: 'rgba(255, 255, 255, 0.1)',
          ticksVisible: false,
        },
        timeScale: {
          borderVisible: false,
          timeVisible: true,
          secondsVisible: false,
          tickMarkFormatter: (time: number) => {
            const date = new Date(time * 1000);
            return date.toLocaleDateString();
          },
          borderColor: 'rgba(255, 255, 255, 0.1)',
        },
        crosshair: {
          vertLine: {
            color: 'rgba(255, 255, 255, 0.3)',
            width: 1,
            style: 3,
            labelBackgroundColor: 'rgba(255, 255, 255, 0.1)',
          },
          horzLine: {
            color: 'rgba(255, 255, 255, 0.3)',
            width: 1,
            style: 3,
            labelBackgroundColor: 'rgba(255, 255, 255, 0.1)',
          },
        },
        handleScale: true,
        handleScroll: true,
      });

      chartRef.current = chart;

      const series = chart.addAreaSeries({
        lineColor: 'rgba(255, 255, 255, 0.8)',
        topColor: 'rgba(255, 255, 255, 0.3)',
        bottomColor: 'rgba(255, 255, 255, 0.05)',
        lineWidth: 2,
        priceFormat: {
          type: 'price',
          precision: 2,
          minMove: 0.01,
        },
      });

      series.setData(chartData);
      chart.timeScale().fitContent();

      const resizeObserver = new ResizeObserver(handleResize);
      resizeObserver.observe(chartContainerRef.current);

      return () => {
        resizeObserver.disconnect();
        chart.remove();
      };
    }
  }, [chartData]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <CalendarRange className="w-5 h-5 text-white/70" />
          <h3 className="text-sm font-medium text-white/70">Time Frame</h3>
        </div>
        <div className="flex items-center space-x-2">
          {timeFrames.map((tf) => (
            <button
              key={tf.label}
              onClick={() => setSelectedTimeFrame(tf)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                selectedTimeFrame.label === tf.label
                  ? 'bg-white/20 text-white'
                  : 'text-white/70 hover:text-white hover:bg-white/10'
              }`}
            >
              {tf.label}
            </button>
          ))}
        </div>
      </div>
      <div className="w-full h-[300px] glass-effect rounded-xl p-4">
        <div ref={chartContainerRef} className="w-full h-full" />
      </div>
    </div>
  );
}