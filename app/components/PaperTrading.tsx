'use client';

import { useState, useEffect } from 'react';
import { PaperPortfolio, Trade } from '../types';
import { PaperTradingService } from '../lib/paperTrading';
import { Plus, TrendingUp, TrendingDown, DollarSign, BarChart3, Copy, Trash2 } from 'lucide-react';

interface PaperTradingProps {
  trades: Trade[];
  onPortfolioUpdate?: (portfolio: PaperPortfolio) => void;
}

export default function PaperTrading({ trades, onPortfolioUpdate }: PaperTradingProps) {
  const [portfolios, setPortfolios] = useState<PaperPortfolio[]>([]);
  const [selectedPortfolio, setSelectedPortfolio] = useState<PaperPortfolio | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newPortfolioName, setNewPortfolioName] = useState('');
  const [initialBalance, setInitialBalance] = useState(100000);

  useEffect(() => {
    // Load portfolios from localStorage (in real app, this would be from Firebase)
    const savedPortfolios = localStorage.getItem('paperPortfolios');
    if (savedPortfolios) {
      const parsed = JSON.parse(savedPortfolios).map((p: any) => ({
        ...p,
        createdAt: new Date(p.createdAt),
        updatedAt: new Date(p.updatedAt),
        trades: p.trades.map((t: any) => ({
          ...t,
          date: new Date(t.date),
        })),
      }));
      setPortfolios(parsed);
      if (parsed.length > 0) {
        setSelectedPortfolio(parsed[0]);
      }
    }
  }, []);

  const savePortfolios = (newPortfolios: PaperPortfolio[]) => {
    setPortfolios(newPortfolios);
    localStorage.setItem('paperPortfolios', JSON.stringify(newPortfolios));
    onPortfolioUpdate?.(selectedPortfolio || newPortfolios[0]);
  };

  const createPortfolio = () => {
    if (!newPortfolioName.trim()) return;

    const newPortfolio = PaperTradingService.createPortfolio(newPortfolioName, initialBalance);
    const updatedPortfolios = [...portfolios, newPortfolio];
    
    savePortfolios(updatedPortfolios);
    setSelectedPortfolio(newPortfolio);
    setShowCreateModal(false);
    setNewPortfolioName('');
    setInitialBalance(100000);
  };

  const addTradeToPortfolio = (trade: Trade) => {
    if (!selectedPortfolio) return;

    try {
      const updatedPortfolio = PaperTradingService.addTradeToPortfolio(selectedPortfolio, trade);
      const updatedPortfolios = portfolios.map(p => 
        p.id === selectedPortfolio.id ? updatedPortfolio : p
      );
      
      savePortfolios(updatedPortfolios);
      setSelectedPortfolio(updatedPortfolio);
    } catch (error) {
      alert(`Error adding trade: ${error}`);
    }
  };

  const copyPoliticianTrades = (politicianTrades: Trade[]) => {
    if (!selectedPortfolio) return;

    try {
      const updatedPortfolio = PaperTradingService.copyPoliticianTrades(
        selectedPortfolio,
        politicianTrades
      );
      const updatedPortfolios = portfolios.map(p => 
        p.id === selectedPortfolio.id ? updatedPortfolio : p
      );
      
      savePortfolios(updatedPortfolios);
      setSelectedPortfolio(updatedPortfolio);
    } catch (error) {
      alert(`Error copying trades: ${error}`);
    }
  };

  const deletePortfolio = (portfolioId: string) => {
    const updatedPortfolios = portfolios.filter(p => p.id !== portfolioId);
    savePortfolios(updatedPortfolios);
    
    if (selectedPortfolio?.id === portfolioId) {
      setSelectedPortfolio(updatedPortfolios[0] || null);
    }
  };

  const holdings = selectedPortfolio ? PaperTradingService.getPortfolioHoldings(selectedPortfolio) : [];

  return (
    <div className="space-y-6">
      {/* Portfolio Selection */}
      <div className="bg-dark-800 rounded-lg border border-dark-700 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-white">Paper Trading Portfolios</h2>
          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center space-x-2 bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span>Create Portfolio</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {portfolios.map((portfolio) => (
            <div
              key={portfolio.id}
              className={`p-4 rounded-lg border cursor-pointer transition-colors ${
                selectedPortfolio?.id === portfolio.id
                  ? 'border-primary-500 bg-primary-500/10'
                  : 'border-dark-600 hover:border-dark-500'
              }`}
              onClick={() => setSelectedPortfolio(portfolio)}
            >
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-semibold text-white">{portfolio.name}</h3>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    deletePortfolio(portfolio.id);
                  }}
                  className="text-red-400 hover:text-red-300"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <div className="text-sm text-gray-400">
                <div>Balance: ${portfolio.currentBalance.toLocaleString()}</div>
                <div>Trades: {portfolio.trades.length}</div>
                <div className={`font-medium ${
                  portfolio.performance.totalReturn >= 0 ? 'text-green-400' : 'text-red-400'
                }`}>
                  Return: {(portfolio.performance.totalReturn * 100).toFixed(1)}%
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Portfolio Details */}
      {selectedPortfolio && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Performance Metrics */}
          <div className="bg-dark-800 rounded-lg border border-dark-700 p-6">
            <h3 className="text-lg font-semibold text-white mb-4">Performance Metrics</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-white">
                  ${selectedPortfolio.currentBalance.toLocaleString()}
                </div>
                <div className="text-sm text-gray-400">Current Balance</div>
              </div>
              <div className="text-center">
                <div className={`text-2xl font-bold ${
                  selectedPortfolio.performance.totalReturn >= 0 ? 'text-green-400' : 'text-red-400'
                }`}>
                  {(selectedPortfolio.performance.totalReturn * 100).toFixed(1)}%
                </div>
                <div className="text-sm text-gray-400">Total Return</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-semibold text-white">
                  {(selectedPortfolio.performance.cagr * 100).toFixed(1)}%
                </div>
                <div className="text-sm text-gray-400">CAGR</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-semibold text-white">
                  {(selectedPortfolio.performance.winRate * 100).toFixed(0)}%
                </div>
                <div className="text-sm text-gray-400">Win Rate</div>
              </div>
            </div>
          </div>

          {/* Holdings */}
          <div className="bg-dark-800 rounded-lg border border-dark-700 p-6">
            <h3 className="text-lg font-semibold text-white mb-4">Current Holdings</h3>
            {holdings.length > 0 ? (
              <div className="space-y-3">
                {holdings.map((holding) => (
                  <div key={holding.ticker} className="flex items-center justify-between">
                    <div>
                      <div className="font-medium text-white">{holding.ticker}</div>
                      <div className="text-sm text-gray-400">
                        {holding.quantity} shares @ ${holding.avgCost.toFixed(2)}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-medium text-white">
                        ${holding.marketValue.toLocaleString()}
                      </div>
                      <div className={`text-sm ${
                        holding.unrealizedPnl >= 0 ? 'text-green-400' : 'text-red-400'
                      }`}>
                        {holding.unrealizedPnl >= 0 ? '+' : ''}${holding.unrealizedPnl.toFixed(0)} 
                        ({holding.unrealizedPnlPercent.toFixed(1)}%)
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center text-gray-400 py-8">
                <BarChart3 className="h-12 w-12 mx-auto mb-4 text-gray-500" />
                <p>No holdings yet</p>
                <p className="text-sm">Add trades to build your portfolio</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Trade Actions */}
      {selectedPortfolio && (
        <div className="bg-dark-800 rounded-lg border border-dark-700 p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Add Trades</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h4 className="font-medium text-gray-300 mb-2">High-Score Trades</h4>
              <div className="space-y-2">
                {trades
                  .filter(t => t.compositeScore >= 0.7)
                  .slice(0, 3)
                  .map((trade) => (
                    <div key={trade.id} className="flex items-center justify-between p-3 bg-dark-700 rounded-lg">
                      <div>
                        <div className="font-medium text-white">{trade.ticker}</div>
                        <div className="text-sm text-gray-400">
                          {trade.tradeType} • ${trade.tradeSize ? trade.tradeSize.toLocaleString() : 'N/A'}
                        </div>
                      </div>
                      <button
                        onClick={() => addTradeToPortfolio(trade)}
                        className="text-primary-400 hover:text-primary-300"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
              </div>
            </div>
            
            <div>
              <h4 className="font-medium text-gray-300 mb-2">Copy Politician Portfolio</h4>
              <div className="space-y-2">
                {Array.from(new Set(trades.map(t => t.politician.name)))
                  .slice(0, 3)
                  .map((politicianName) => {
                    const politicianTrades = trades.filter(t => t.politician.name === politicianName);
                    return (
                      <div key={politicianName} className="flex items-center justify-between p-3 bg-dark-700 rounded-lg">
                        <div>
                          <div className="font-medium text-white">{politicianName}</div>
                          <div className="text-sm text-gray-400">
                            {politicianTrades.length} trades
                          </div>
                        </div>
                        <button
                          onClick={() => copyPoliticianTrades(politicianTrades)}
                          className="text-primary-400 hover:text-primary-300"
                        >
                          <Copy className="h-4 w-4" />
                        </button>
                      </div>
                    );
                  })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create Portfolio Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-dark-800 rounded-lg border border-dark-700 w-full max-w-md">
            <div className="p-6">
              <h3 className="text-lg font-semibold text-white mb-4">Create New Portfolio</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Portfolio Name
                  </label>
                  <input
                    type="text"
                    value={newPortfolioName}
                    onChange={(e) => setNewPortfolioName(e.target.value)}
                    className="w-full px-3 py-2 bg-dark-700 border border-dark-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500"
                    placeholder="Enter portfolio name"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Initial Balance
                  </label>
                  <input
                    type="number"
                    value={initialBalance}
                    onChange={(e) => setInitialBalance(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-dark-700 border border-dark-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500"
                    min="1000"
                    step="1000"
                  />
                </div>
              </div>
              
              <div className="flex space-x-3 mt-6">
                <button
                  onClick={createPortfolio}
                  className="flex-1 bg-primary-600 hover:bg-primary-700 text-white py-2 px-4 rounded-lg transition-colors"
                >
                  Create Portfolio
                </button>
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 bg-dark-700 hover:bg-dark-600 text-white py-2 px-4 rounded-lg transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
