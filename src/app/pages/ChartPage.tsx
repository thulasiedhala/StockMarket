import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router';
import { motion } from 'motion/react';
import { createChart, IChartApi, ISeriesApi } from 'lightweight-charts';
import { GlassCard } from '../components/GlassCard';
import { Button } from '../components/ui/button';
import { getMockStocks, generateHistoricalData } from '../services/mockData';
import { TrendingUp, TrendingDown } from 'lucide-react';

type Timeframe = '1D' | '1W' | '1M' | '6M' | '1Y' | 'MAX';

export const ChartPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const symbol = searchParams.get('symbol') || 'AAPL';
  
  const [timeframe, setTimeframe] = useState<Timeframe>('1M');
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const seriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null);

  const stock = getMockStocks(50).find(s => s.symbol === symbol) || getMockStocks(1)[0];
  const isPositive = stock.change >= 0;

  useEffect(() => {
    if (!chartContainerRef.current) return;

    // Create chart
    const chart = createChart(chartContainerRef.current, {
      layout: {
        background: { color: 'transparent' },
        textColor: '#94A3B8',
      },
      grid: {
        vertLines: { color: 'rgba(51, 65, 85, 0.2)' },
        horzLines: { color: 'rgba(51, 65, 85, 0.2)' },
      },
      width: chartContainerRef.current.clientWidth,
      height: 500,
      timeScale: {
        timeVisible: true,
        secondsVisible: false,
        borderColor: 'rgba(51, 65, 85, 0.3)',
      },
      rightPriceScale: {
        borderColor: 'rgba(51, 65, 85, 0.3)',
      },
      crosshair: {
        mode: 1,
        vertLine: {
          color: '#3B82F6',
          width: 1,
          style: 2,
        },
        horzLine: {
          color: '#3B82F6',
          width: 1,
          style: 2,
        },
      },
    });

    const candlestickSeries = chart.addCandlestickSeries({
      upColor: '#10B981',
      downColor: '#EF4444',
      borderUpColor: '#10B981',
      borderDownColor: '#EF4444',
      wickUpColor: '#10B981',
      wickDownColor: '#EF4444',
    });

    chartRef.current = chart;
    seriesRef.current = candlestickSeries;

    // Handle resize
    const handleResize = () => {
      if (chartContainerRef.current && chartRef.current) {
        chartRef.current.applyOptions({
          width: chartContainerRef.current.clientWidth,
        });
      }
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      chart.remove();
    };
  }, []);

  useEffect(() => {
    if (!seriesRef.current) return;

    const days = {
      '1D': 1,
      '1W': 7,
      '1M': 30,
      '6M': 180,
      '1Y': 365,
      'MAX': 1825,
    }[timeframe];

    const data = generateHistoricalData(stock.price, days, 0.02);
    const candlestickData = data.map(d => ({
      time: d.time,
      open: d.open,
      high: d.high,
      low: d.low,
      close: d.close,
    }));

    seriesRef.current.setData(candlestickData as any);

    if (chartRef.current) {
      chartRef.current.timeScale().fitContent();
    }
  }, [timeframe, stock.price]);

  const timeframes: Timeframe[] = ['1D', '1W', '1M', '6M', '1Y', 'MAX'];

  return (
    <div className="min-h-screen pt-24 pb-12 px-6">
      <div className="max-w-[1920px] mx-auto space-y-6">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-start justify-between"
        >
          <div>
            <h1 className="text-4xl mb-1">{stock.symbol}</h1>
            <p className="text-muted-foreground">{stock.name}</p>
          </div>
          <div className="text-right">
            <div className="text-4xl tabular-nums mb-1">${stock.price.toFixed(2)}</div>
            <div className={`flex items-center gap-2 justify-end ${isPositive ? 'text-success' : 'text-destructive'}`}>
              {isPositive ? <TrendingUp className="w-5 h-5" /> : <TrendingDown className="w-5 h-5" />}
              <span className="text-xl">
                {isPositive ? '+' : ''}${stock.change.toFixed(2)} ({isPositive ? '+' : ''}{stock.changePercent.toFixed(2)}%)
              </span>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <GlassCard className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl">Price Chart</h2>
              <div className="flex gap-2">
                {timeframes.map((tf) => (
                  <Button
                    key={tf}
                    variant={timeframe === tf ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setTimeframe(tf)}
                    className={timeframe === tf ? 'shadow-lg shadow-primary/30' : ''}
                  >
                    {tf}
                  </Button>
                ))}
              </div>
            </div>

            <div ref={chartContainerRef} className="rounded-lg overflow-hidden" />
          </GlassCard>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { label: 'Open', value: `$${stock.open.toFixed(2)}` },
            { label: 'High', value: `$${stock.high.toFixed(2)}` },
            { label: 'Low', value: `$${stock.low.toFixed(2)}` },
            { label: 'Volume', value: `${(stock.volume / 1e6).toFixed(2)}M` },
            { label: 'Market Cap', value: `$${(stock.marketCap / 1e9).toFixed(2)}B` },
            { label: 'P/E Ratio', value: (Math.random() * 30 + 10).toFixed(2) },
            { label: '52W High', value: `$${(stock.price * 1.25).toFixed(2)}` },
            { label: '52W Low', value: `$${(stock.price * 0.75).toFixed(2)}` },
          ].map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + index * 0.05 }}
            >
              <GlassCard>
                <p className="text-sm text-muted-foreground mb-1">{stat.label}</p>
                <p className="text-2xl tabular-nums">{stat.value}</p>
              </GlassCard>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};
