'use client';

import { useState, useEffect } from 'react';
import { realTimeDataService, MarketData, StockPrice } from '../lib/realTimeData';
import { TrendingUp, TrendingDown, RefreshCw, Wifi, WifiOff } from 'lucide-react';

interface RealTimeDataProps {
  tickers: string[];
}

export default function RealTimeData({ tickers }: RealTimeDataProps) {
  const [marketData, setMarketData] = useState<MarketData | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);

  useEffect(() => {
    // Start real-time updates
    realTimeDataService.startRealTimeUpdates();
    setIsConnected(true);

    // Subscribe to updates
    const unsubscribe = realTimeDataService.subscribe((data) => {
      setMarketData(data);
      setLastUpdate(data.lastUpdated);
    });

    return () => {
      unsubscribe();
      realTimeDataService.stopRealTimeUpdates();
      setIsConnected(false);
    };
  }, []);

  const refreshData = async () => {
    // Force refresh of all ticker prices
    await realTimeDataService.getMultipleStockPrices(tickers);
  };

  const getPriceChangeColor = (change: number) => {
    if (change > 0) return 'text-green-400';
    if (change < 0) return 'text-red-400';
    return 'text-gray-400';
  };

  const getPriceChangeIcon = (change: number) => {
    if (change > 0) return <TrendingUp className="h-3 w-3" />;
    if (change < 0) return <TrendingDown className="h-3 w-3" />;
    return null;
  };

  if (!marketData) {
    return (
      <div className="bg-dark-800 rounded-lg border border-dark-700 p-6">
        <div className="flex items-center justify-center space-x-2 text-gray-400">
          <RefreshCw className="h-4 w-4 animate-spin" />
          <span>Loading market data...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-dark-800 rounded-lg border border-dark-700 p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <h3 className="text-lg font-semibold text-white">Real-Time Market Data</h3>
          <div className="flex items-center space-x-1">
            {isConnected ? (
              <Wifi className="h-4 w-4 text-green-400" />
            ) : (
              <WifiOff className="h-4 w-4 text-red-400" />
            )}
            <span className="text-xs text-gray-400">
              {isConnected ? 'Live' : 'Offline'}
            </span>
          </div>
        </div>
        <button
          onClick={refreshData}
          className="p-2 text-gray-400 hover:text-white transition-colors"
        >
          <RefreshCw className="h-4 w-4" />
        </button>
      </div>

      {lastUpdate && (
        <div className="text-xs text-gray-500 mb-4">
          Last updated: {lastUpdate.toLocaleTimeString()}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {tickers.map((ticker) => {
          const price = marketData.prices[ticker];
          if (!price) return null;

          return (
            <div key={ticker} className="bg-dark-700 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-semibold text-white">{ticker}</h4>
                <div className={`flex items-center space-x-1 ${getPriceChangeColor(price.change)}`}>
                  {getPriceChangeIcon(price.change)}
                  <span className="text-sm font-medium">
                    {price.changePercent > 0 ? '+' : ''}{price.changePercent.toFixed(2)}%
                  </span>
                </div>
              </div>
              
              <div className="text-2xl font-bold text-white mb-1">
                ${price.price.toFixed(2)}
              </div>
              
              <div className="text-sm text-gray-400">
                <div className="flex justify-between">
                  <span>Change:</span>
                  <span className={getPriceChangeColor(price.change)}>
                    {price.change > 0 ? '+' : ''}${price.change.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Volume:</span>
                  <span>{price.volume.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Market Cap:</span>
                  <span>${(price.marketCap / 1000000000).toFixed(1)}B</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {tickers.length === 0 && (
        <div className="text-center text-gray-400 py-8">
          <TrendingUp className="h-12 w-12 mx-auto mb-4 text-gray-500" />
          <p>No tickers to display</p>
          <p className="text-sm">Upload trade data to see real-time prices</p>
        </div>
      )}
    </div>
  );
}
