'use client';

import { useState } from 'react';
import { Trade } from '../types';
import Link from 'next/link';
import { 
  TrendingUp, 
  TrendingDown, 
  Calendar, 
  DollarSign, 
  Target, 
  ChevronDown, 
  ChevronUp,
  ExternalLink
} from 'lucide-react';

interface TradeAlertsProps {
  trades: Trade[];
}

export default function TradeAlerts({ trades }: TradeAlertsProps) {
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
  const [sortField, setSortField] = useState<keyof Trade>('compositeScore');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  const toggleExpanded = (tradeId: string) => {
    const newExpanded = new Set(expandedRows);
    if (newExpanded.has(tradeId)) {
      newExpanded.delete(tradeId);
    } else {
      newExpanded.add(tradeId);
    }
    setExpandedRows(newExpanded);
  };

  const handleSort = (field: keyof Trade) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  const sortedTrades = [...trades].sort((a, b) => {
    const aVal = a[sortField];
    const bVal = b[sortField];
    
    if (typeof aVal === 'number' && typeof bVal === 'number') {
      return sortDirection === 'asc' ? aVal - bVal : bVal - aVal;
    }
    
    if (typeof aVal === 'string' && typeof bVal === 'string') {
      return sortDirection === 'asc' 
        ? aVal.localeCompare(bVal) 
        : bVal.localeCompare(aVal);
    }
    
    return 0;
  });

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
        <h2 className="text-xl font-semibold text-white">All Trades</h2>
        <p className="text-gray-400 mt-1">Complete list of congressional trades</p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-dark-750">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                Politician
              </th>
              <th 
                className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider cursor-pointer hover:text-white"
                onClick={() => handleSort('ticker')}
              >
                <div className="flex items-center space-x-1">
                  <span>Ticker</span>
                  {sortField === 'ticker' && (
                    sortDirection === 'asc' ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />
                  )}
                </div>
              </th>
              <th 
                className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider cursor-pointer hover:text-white"
                onClick={() => handleSort('tradeType')}
              >
                <div className="flex items-center space-x-1">
                  <span>Type</span>
                  {sortField === 'tradeType' && (
                    sortDirection === 'asc' ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />
                  )}
                </div>
              </th>
              <th 
                className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider cursor-pointer hover:text-white"
                onClick={() => handleSort('tradeSize')}
              >
                <div className="flex items-center space-x-1">
                  <span>Amount</span>
                  {sortField === 'tradeSize' && (
                    sortDirection === 'asc' ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />
                  )}
                </div>
              </th>
              <th 
                className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider cursor-pointer hover:text-white"
                onClick={() => handleSort('compositeScore')}
              >
                <div className="flex items-center space-x-1">
                  <span>Score</span>
                  {sortField === 'compositeScore' && (
                    sortDirection === 'asc' ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />
                  )}
                </div>
              </th>
              <th 
                className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider cursor-pointer hover:text-white"
                onClick={() => handleSort('tradeDate')}
              >
                <div className="flex items-center space-x-1">
                  <span>Date</span>
                  {sortField === 'tradeDate' && (
                    sortDirection === 'asc' ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />
                  )}
                </div>
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                Performance
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-dark-700">
            {sortedTrades.map((trade) => {
              const isExpanded = expandedRows.has(trade.id);
              
              return (
                <tr key={trade.id} className="hover:bg-dark-750 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <Link 
                      href={`/politician/${trade.politician.id}`}
                      className="hover:text-primary-400 transition-colors"
                    >
                      <div>
                        <div className="text-sm font-medium text-white hover:text-primary-400">
                          {trade.politician.name}
                        </div>
                        <div className="text-sm text-gray-400">
                          {trade.politician.chamber} • {trade.politician.party}
                        </div>
                        <div className="text-xs text-gray-500">
                          {trade.politician.committees.length > 0 ? trade.politician.committees.join(', ') : 'No committee data'}
                        </div>
                      </div>
                    </Link>
                  </td>
                  
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-white">
                        {trade.ticker}
                      </div>
                      <div className="text-sm text-gray-400">
                        {trade.companyName}
                      </div>
                    </div>
                  </td>
                  
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                      trade.tradeType === 'Buy' 
                        ? 'bg-green-500/20 text-green-400' 
                        : 'bg-red-500/20 text-red-400'
                    }`}>
                      {trade.tradeType === 'Buy' ? (
                        <TrendingUp className="h-3 w-3 mr-1" />
                      ) : (
                        <TrendingDown className="h-3 w-3 mr-1" />
                      )}
                      {trade.tradeType}
                    </div>
                  </td>
                  
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-white">
                      ${trade.tradeSize ? trade.tradeSize.toLocaleString() : 'N/A'}
                    </div>
                  </td>
                  
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="text-sm font-medium text-white mr-2">
                        {Math.round(trade.compositeScore * 100)}%
                      </div>
                      <div className="w-16 bg-dark-700 rounded-full h-2">
                        <div 
                          className="bg-primary-500 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${trade.compositeScore * 100}%` }}
                        />
                      </div>
                    </div>
                  </td>
                  
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-300">
                      {trade.tradeDate.toLocaleDateString()}
                    </div>
                    <div className="text-xs text-gray-500">
                      Filed {trade.filingDelay}d later
                    </div>
                  </td>
                  
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex space-x-3">
                      {trade.performance30d !== null && trade.performance30d !== undefined && (
                        <div className="text-center">
                          <div className="text-xs text-gray-400">30d</div>
                          <div className={`text-sm font-medium ${
                            trade.performance30d > 0 ? 'text-green-400' : 'text-red-400'
                          }`}>
                            {trade.performance30d > 0 ? '+' : ''}{trade.performance30d.toFixed(1)}%
                          </div>
                        </div>
                      )}
                      {trade.performance60d !== null && trade.performance60d !== undefined && (
                        <div className="text-center">
                          <div className="text-xs text-gray-400">60d</div>
                          <div className={`text-sm font-medium ${
                            trade.performance60d > 0 ? 'text-green-400' : 'text-red-400'
                          }`}>
                            {trade.performance60d > 0 ? '+' : ''}{trade.performance60d.toFixed(1)}%
                          </div>
                        </div>
                      )}
                      {trade.performance90d !== null && trade.performance90d !== undefined && (
                        <div className="text-center">
                          <div className="text-xs text-gray-400">90d</div>
                          <div className={`text-sm font-medium ${
                            trade.performance90d > 0 ? 'text-green-400' : 'text-red-400'
                          }`}>
                            {trade.performance90d > 0 ? '+' : ''}{trade.performance90d.toFixed(1)}%
                          </div>
                        </div>
                      )}
                    </div>
                  </td>
                  
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => toggleExpanded(trade.id)}
                        className="text-primary-400 hover:text-primary-300 transition-colors"
                      >
                        {isExpanded ? (
                          <ChevronUp className="h-4 w-4" />
                        ) : (
                          <ChevronDown className="h-4 w-4" />
                        )}
                      </button>
                      <button className="text-gray-400 hover:text-white transition-colors">
                        <ExternalLink className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}