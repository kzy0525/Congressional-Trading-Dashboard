'use client';

import { Trade } from '../types';
import Link from 'next/link';
import { TrendingUp, TrendingDown, Calendar, DollarSign, Target } from 'lucide-react';

interface TopTradesProps {
  trades: Trade[];
}

export default function TopTrades({ trades }: TopTradesProps) {
  if (trades.length === 0) {
    return (
      <div className="bg-dark-800 rounded-lg border border-dark-700 p-8 text-center">
        <Target className="h-12 w-12 text-gray-500 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-gray-400 mb-2">No trades found</h3>
        <p className="text-gray-500">Try adjusting your filters to see more results.</p>
      </div>
    );
  }

  return (
    <div className="bg-dark-800 rounded-lg border border-dark-700">
      <div className="p-6 border-b border-dark-700">
        <h2 className="text-xl font-semibold text-white">Top Trades</h2>
        <p className="text-gray-400 mt-1">Highest scoring congressional trades</p>
      </div>
      
      <div className="divide-y divide-dark-700">
        {trades.map((trade, index) => (
          <div key={trade.id} className="p-6 hover:bg-dark-750 transition-colors">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-3">
                  <div className="flex items-center space-x-2">
                    <span className="text-sm font-medium text-gray-400">
                      #{index + 1}
                    </span>
                    <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                      trade.tradeType === 'Buy' 
                        ? 'bg-green-500/20 text-green-400' 
                        : 'bg-red-500/20 text-red-400'
                    }`}>
                      {trade.tradeType}
                    </div>
                    <div className="px-2 py-1 rounded-full text-xs font-medium bg-primary-500/20 text-primary-400">
                      {Math.round(trade.compositeScore * 100)}% Score
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-4 mb-3">
                  <div>
                    <h3 className="text-lg font-semibold text-white">
                      {trade.ticker}
                    </h3>
                    <p className="text-sm text-gray-400">
                      {trade.companyName}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-semibold text-white">
                      ${trade.tradeSize ? trade.tradeSize.toLocaleString() : 'N/A'}
                    </p>
                    <Link 
                      href={`/politician/${trade.politician.id}`}
                      className="text-sm text-gray-400 hover:text-primary-400 transition-colors"
                    >
                      by {trade.politician.name}
                    </Link>
                  </div>
                </div>

                <div className="flex items-center space-x-6 text-sm text-gray-400 mb-3">
                  <div className="flex items-center space-x-1">
                    <Calendar className="h-4 w-4" />
                    <span>{trade.tradeDate.toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Target className="h-4 w-4" />
                    <span>{trade.politician.committees.length > 0 ? trade.politician.committees.join(', ') : 'No committee data'}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <span className="text-xs px-2 py-1 rounded bg-dark-700">
                      {trade.politician.chamber} • {trade.politician.party}
                    </span>
                  </div>
                </div>

                <div className="bg-dark-700 rounded-lg p-4">
                  <p className="text-sm text-gray-300 leading-relaxed">
                    {trade.aiExplanation}
                  </p>
                </div>

                {/* Performance indicators */}
                {trade.performance30d !== null && trade.performance30d !== undefined && (
                  <div className="flex items-center space-x-4 mt-4">
                    <div className="flex items-center space-x-2">
                      <span className="text-sm text-gray-400">30d:</span>
                      <span className={`text-sm font-medium ${
                        trade.performance30d > 0 ? 'text-green-400' : 'text-red-400'
                      }`}>
                        {trade.performance30d > 0 ? '+' : ''}{trade.performance30d.toFixed(1)}%
                      </span>
                    </div>
                    {trade.performance60d !== null && trade.performance60d !== undefined && (
                      <div className="flex items-center space-x-2">
                        <span className="text-sm text-gray-400">60d:</span>
                        <span className={`text-sm font-medium ${
                          trade.performance60d > 0 ? 'text-green-400' : 'text-red-400'
                        }`}>
                          {trade.performance60d > 0 ? '+' : ''}{trade.performance60d.toFixed(1)}%
                        </span>
                      </div>
                    )}
                    {trade.performance90d !== null && trade.performance90d !== undefined && (
                      <div className="flex items-center space-x-2">
                        <span className="text-sm text-gray-400">90d:</span>
                        <span className={`text-sm font-medium ${
                          trade.performance90d > 0 ? 'text-green-400' : 'text-red-400'
                        }`}>
                          {trade.performance90d > 0 ? '+' : ''}{trade.performance90d.toFixed(1)}%
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
