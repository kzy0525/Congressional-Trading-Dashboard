import { PaperPortfolio, PaperTrade, Trade } from '../types';

export class PaperTradingService {
  static createPortfolio(name: string, initialBalance: number = 100000): PaperPortfolio {
    return {
      id: `portfolio-${Date.now()}`,
      userId: '', // Will be set when saving
      name,
      initialBalance,
      currentBalance: initialBalance,
      trades: [],
      createdAt: new Date(),
      updatedAt: new Date(),
      performance: {
        totalReturn: 0,
        cagr: 0,
        sharpeRatio: 0,
        maxDrawdown: 0,
        winRate: 0,
        avgExcessReturn: 0,
      },
    };
  }

  static addTradeToPortfolio(
    portfolio: PaperPortfolio,
    trade: Trade,
    executionPrice?: number,
    commission: number = 0,
    slippage: number = 0.001
  ): PaperPortfolio {
    const price = executionPrice || this.getExecutionPrice(trade);
    const adjustedPrice = price * (1 + (trade.tradeType === 'Buy' ? slippage : -slippage));
    
    // Calculate quantity based on trade size
    const quantity = Math.floor(trade.tradeSize / adjustedPrice);
    const totalCost = quantity * adjustedPrice + commission;
    
    // Check if we have enough balance for buy trades
    if (trade.tradeType === 'Buy' && totalCost > portfolio.currentBalance) {
      throw new Error('Insufficient balance for this trade');
    }

    const paperTrade: PaperTrade = {
      id: `paper-trade-${Date.now()}`,
      portfolioId: portfolio.id,
      ticker: trade.ticker,
      tradeType: trade.tradeType,
      quantity,
      price: adjustedPrice,
      date: new Date(),
      commission,
      slippage,
      originalTradeId: trade.id,
    };

    const updatedTrades = [...portfolio.trades, paperTrade];
    const updatedBalance = this.calculateNewBalance(portfolio.currentBalance, paperTrade);
    const updatedPerformance = this.calculatePerformance(updatedTrades, portfolio.initialBalance);

    return {
      ...portfolio,
      trades: updatedTrades,
      currentBalance: updatedBalance,
      updatedAt: new Date(),
      performance: updatedPerformance,
    };
  }

  static copyPoliticianTrades(
    portfolio: PaperPortfolio,
    trades: Trade[],
    commission: number = 0,
    slippage: number = 0.001
  ): PaperPortfolio {
    let updatedPortfolio = { ...portfolio };

    for (const trade of trades) {
      try {
        updatedPortfolio = this.addTradeToPortfolio(
          updatedPortfolio,
          trade,
          undefined,
          commission,
          slippage
        );
      } catch (error) {
        console.warn(`Skipping trade ${trade.ticker}: ${error}`);
        // Continue with other trades if one fails
      }
    }

    return updatedPortfolio;
  }

  static calculatePerformance(trades: PaperTrade[], initialBalance: number) {
    if (trades.length === 0) {
      return {
        totalReturn: 0,
        cagr: 0,
        sharpeRatio: 0,
        maxDrawdown: 0,
        winRate: 0,
        avgExcessReturn: 0,
      };
    }

    // Calculate portfolio value over time
    let currentBalance = initialBalance;
    let maxBalance = initialBalance;
    let minBalance = initialBalance;
    const returns: number[] = [];
    const tradeReturns: number[] = [];

    // Group trades by ticker to calculate holdings
    const holdings = new Map<string, { quantity: number; avgCost: number }>();

    for (const trade of trades) {
      const currentHoldings = holdings.get(trade.ticker) || { quantity: 0, avgCost: 0 };

      if (trade.tradeType === 'Buy') {
        const totalCost = trade.quantity * trade.price + trade.commission;
        const newQuantity = currentHoldings.quantity + trade.quantity;
        const newAvgCost = newQuantity > 0 
          ? (currentHoldings.quantity * currentHoldings.avgCost + totalCost) / newQuantity
          : trade.price;

        holdings.set(trade.ticker, { quantity: newQuantity, avgCost: newAvgCost });
        currentBalance -= totalCost;
      } else {
        const sellValue = trade.quantity * trade.price - trade.commission;
        const sellQuantity = Math.min(trade.quantity, currentHoldings.quantity);
        const sellCost = sellQuantity * currentHoldings.avgCost;
        const tradeReturn = (sellValue - sellCost) / sellCost;

        tradeReturns.push(tradeReturn);
        currentBalance += sellValue;

        if (currentHoldings.quantity > trade.quantity) {
          holdings.set(trade.ticker, {
            quantity: currentHoldings.quantity - trade.quantity,
            avgCost: currentHoldings.avgCost,
          });
        } else {
          holdings.delete(trade.ticker);
        }
      }

      // Track portfolio value
      const portfolioValue = currentBalance + this.calculateHoldingsValue(holdings);
      maxBalance = Math.max(maxBalance, portfolioValue);
      minBalance = Math.min(minBalance, portfolioValue);

      if (trades.indexOf(trade) > 0) {
        const prevValue = currentBalance - (trade.quantity * trade.price) + this.calculateHoldingsValue(holdings);
        const periodReturn = (portfolioValue - prevValue) / prevValue;
        returns.push(periodReturn);
      }
    }

    const finalValue = currentBalance + this.calculateHoldingsValue(holdings);
    const totalReturn = (finalValue - initialBalance) / initialBalance;
    
    // Calculate CAGR
    const daysSinceStart = (trades[trades.length - 1].date.getTime() - trades[0].date.getTime()) / (1000 * 60 * 60 * 24);
    const years = daysSinceStart / 365;
    const cagr = years > 0 ? Math.pow(1 + totalReturn, 1 / years) - 1 : 0;

    // Calculate Sharpe ratio (simplified)
    const avgReturn = returns.length > 0 ? returns.reduce((a, b) => a + b, 0) / returns.length : 0;
    const returnStd = returns.length > 1 
      ? Math.sqrt(returns.reduce((sum, r) => sum + Math.pow(r - avgReturn, 2), 0) / (returns.length - 1))
      : 0;
    const sharpeRatio = returnStd > 0 ? avgReturn / returnStd : 0;

    // Calculate max drawdown
    const maxDrawdown = (maxBalance - minBalance) / maxBalance;

    // Calculate win rate
    const winRate = tradeReturns.length > 0 
      ? tradeReturns.filter(r => r > 0).length / tradeReturns.length 
      : 0;

    // Calculate average excess return (simplified)
    const avgExcessReturn = tradeReturns.length > 0 
      ? tradeReturns.reduce((a, b) => a + b, 0) / tradeReturns.length 
      : 0;

    return {
      totalReturn,
      cagr,
      sharpeRatio,
      maxDrawdown,
      winRate,
      avgExcessReturn,
    };
  }

  private static getExecutionPrice(trade: Trade): number {
    // Mock price - in real implementation, fetch from API
    const mockPrices: Record<string, number> = {
      'NVDA': 450,
      'AAPL': 180,
      'TSLA': 250,
      'MSFT': 350,
      'GOOGL': 140,
      'AMZN': 150,
    };
    
    return mockPrices[trade.ticker] || 100;
  }

  private static calculateNewBalance(currentBalance: number, trade: PaperTrade): number {
    const tradeValue = trade.quantity * trade.price + trade.commission;
    
    if (trade.tradeType === 'Buy') {
      return currentBalance - tradeValue;
    } else {
      return currentBalance + tradeValue;
    }
  }

  private static calculateHoldingsValue(holdings: Map<string, { quantity: number; avgCost: number }>): number {
    let totalValue = 0;
    
    for (const [ticker, holding] of Array.from(holdings.entries())) {
      const currentPrice = this.getExecutionPrice({ ticker } as Trade);
      totalValue += holding.quantity * currentPrice;
    }
    
    return totalValue;
  }

  static getPortfolioHoldings(portfolio: PaperPortfolio) {
    const holdings = new Map<string, { quantity: number; avgCost: number; currentPrice: number }>();
    
    for (const trade of portfolio.trades) {
      const current = holdings.get(trade.ticker) || { quantity: 0, avgCost: 0, currentPrice: 0 };
      
      if (trade.tradeType === 'Buy') {
        const newQuantity = current.quantity + trade.quantity;
        const newAvgCost = newQuantity > 0 
          ? (current.quantity * current.avgCost + trade.quantity * trade.price) / newQuantity
          : trade.price;
        
        holdings.set(trade.ticker, {
          quantity: newQuantity,
          avgCost: newAvgCost,
          currentPrice: this.getExecutionPrice({ ticker: trade.ticker } as Trade),
        });
      } else {
        const sellQuantity = Math.min(trade.quantity, current.quantity);
        const remainingQuantity = current.quantity - sellQuantity;
        
        if (remainingQuantity > 0) {
          holdings.set(trade.ticker, {
            quantity: remainingQuantity,
            avgCost: current.avgCost,
            currentPrice: this.getExecutionPrice({ ticker: trade.ticker } as Trade),
          });
        } else {
          holdings.delete(trade.ticker);
        }
      }
    }
    
    return Array.from(holdings.entries()).map(([ticker, holding]) => ({
      ticker,
      quantity: holding.quantity,
      avgCost: holding.avgCost,
      currentPrice: holding.currentPrice,
      marketValue: holding.quantity * holding.currentPrice,
      unrealizedPnl: (holding.currentPrice - holding.avgCost) * holding.quantity,
      unrealizedPnlPercent: ((holding.currentPrice - holding.avgCost) / holding.avgCost) * 100,
    }));
  }
}
