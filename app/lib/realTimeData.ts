import { Trade } from '../types';

export interface StockPrice {
  ticker: string;
  price: number;
  change: number;
  changePercent: number;
  volume: number;
  marketCap: number;
  lastUpdated: Date;
}

export interface MarketData {
  prices: Record<string, StockPrice>;
  lastUpdated: Date;
}

export class RealTimeDataService {
  private static instance: RealTimeDataService;
  private prices: Record<string, StockPrice> = {};
  private subscribers: Set<(data: MarketData) => void> = new Set();
  private updateInterval: NodeJS.Timeout | null = null;

  static getInstance(): RealTimeDataService {
    if (!RealTimeDataService.instance) {
      RealTimeDataService.instance = new RealTimeDataService();
    }
    return RealTimeDataService.instance;
  }

  startRealTimeUpdates() {
    if (this.updateInterval) return;

    // Update prices every 30 seconds
    this.updateInterval = setInterval(() => {
      this.updatePrices();
    }, 30000);

    // Initial update
    this.updatePrices();
  }

  stopRealTimeUpdates() {
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
      this.updateInterval = null;
    }
  }

  subscribe(callback: (data: MarketData) => void) {
    this.subscribers.add(callback);
    
    // Send current data immediately
    callback({
      prices: this.prices,
      lastUpdated: new Date(),
    });

    return () => {
      this.subscribers.delete(callback);
    };
  }

  async getStockPrice(ticker: string): Promise<StockPrice | null> {
    try {
      // In a real implementation, this would call a financial API
      // For now, we'll use mock data with some randomness
      const mockPrice = this.generateMockPrice(ticker);
      this.prices[ticker] = mockPrice;
      return mockPrice;
    } catch (error) {
      console.error(`Error fetching price for ${ticker}:`, error);
      return null;
    }
  }

  async getMultipleStockPrices(tickers: string[]): Promise<Record<string, StockPrice>> {
    const prices: Record<string, StockPrice> = {};
    
    // Fetch prices in parallel
    const promises = tickers.map(async (ticker) => {
      const price = await this.getStockPrice(ticker);
      if (price) {
        prices[ticker] = price;
      }
    });

    await Promise.all(promises);
    return prices;
  }

  async updateTradePerformance(trades: Trade[]): Promise<Trade[]> {
    const tickers = Array.from(new Set(trades.map(t => t.ticker)));
    const prices = await this.getMultipleStockPrices(tickers);
    
    return trades.map(trade => {
      const currentPrice = prices[trade.ticker];
      if (!currentPrice) return trade;

      // Calculate performance based on trade date
      const daysSinceTrade = Math.floor(
        (Date.now() - trade.tradeDate.getTime()) / (1000 * 60 * 60 * 24)
      );

      // Mock historical price calculation
      const tradePrice = this.estimateTradePrice(trade, trade.tradeDate);
      const performance = ((currentPrice.price - tradePrice) / tradePrice) * 100;

      return {
        ...trade,
        performance30d: daysSinceTrade >= 30 ? performance : undefined,
        performance60d: daysSinceTrade >= 60 ? performance : undefined,
        performance90d: daysSinceTrade >= 90 ? performance : undefined,
      };
    });
  }

  private async updatePrices() {
    // In a real implementation, this would fetch from a financial API
    // For now, we'll update our mock prices with some volatility
    const tickers = Object.keys(this.prices);
    
    for (const ticker of tickers) {
      this.prices[ticker] = this.generateMockPrice(ticker);
    }

    // Notify subscribers
    this.notifySubscribers();
  }

  private generateMockPrice(ticker: string): StockPrice {
    const basePrices: Record<string, number> = {
      'NVDA': 450,
      'AAPL': 180,
      'TSLA': 250,
      'MSFT': 350,
      'GOOGL': 140,
      'AMZN': 150,
      'META': 300,
      'JPM': 150,
      'BAC': 30,
      'WFC': 45,
      'XOM': 110,
      'CVX': 150,
      'LMT': 450,
      'RTX': 80,
      'NOC': 400,
    };

    const basePrice = basePrices[ticker] || 100;
    const volatility = 0.02; // 2% volatility
    const change = (Math.random() - 0.5) * 2 * volatility * basePrice;
    const newPrice = basePrice + change;
    const changePercent = (change / basePrice) * 100;

    return {
      ticker,
      price: Math.round(newPrice * 100) / 100,
      change: Math.round(change * 100) / 100,
      changePercent: Math.round(changePercent * 100) / 100,
      volume: Math.floor(Math.random() * 10000000) + 1000000,
      marketCap: Math.floor(newPrice * (Math.random() * 1000000000) + 1000000000),
      lastUpdated: new Date(),
    };
  }

  private estimateTradePrice(trade: Trade, date: Date): number {
    // Mock historical price estimation
    // In real implementation, this would fetch historical data
    const basePrices: Record<string, number> = {
      'NVDA': 450,
      'AAPL': 180,
      'TSLA': 250,
      'MSFT': 350,
      'GOOGL': 140,
      'AMZN': 150,
    };

    const basePrice = basePrices[trade.ticker] || 100;
    const daysAgo = Math.floor((Date.now() - date.getTime()) / (1000 * 60 * 60 * 24));
    
    // Simulate some historical price movement
    const historicalAdjustment = (Math.random() - 0.5) * 0.1 * basePrice;
    return basePrice + historicalAdjustment;
  }

  private notifySubscribers() {
    const data: MarketData = {
      prices: { ...this.prices },
      lastUpdated: new Date(),
    };

    this.subscribers.forEach(callback => {
      try {
        callback(data);
      } catch (error) {
        console.error('Error notifying subscriber:', error);
      }
    });
  }
}

// Export singleton instance
export const realTimeDataService = RealTimeDataService.getInstance();
