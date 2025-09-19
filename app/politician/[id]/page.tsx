'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { Politician, Trade, PoliticianPerformance } from '../../types';
import Header from '../../components/Header';
import { ApiService } from '../../lib/api';
import { 
  TrendingUp, 
  TrendingDown, 
  Calendar, 
  Target, 
  BarChart3, 
  Copy,
  ArrowLeft
} from 'lucide-react';
import Link from 'next/link';

export default function PoliticianProfile() {
  const params = useParams();
  const politicianId = params.id as string;
  
  const [politician, setPolitician] = useState<Politician | null>(null);
  const [trades, setTrades] = useState<Trade[]>([]);
  const [holdings, setHoldings] = useState<any[]>([]);
  const [performance, setPerformance] = useState<PoliticianPerformance | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadPoliticianData = async () => {
      try {
        setLoading(true);
        const data = await ApiService.fetchPoliticianProfile(politicianId);
        
        if (data.politician) {
          setPolitician(data.politician);
        }
        setTrades(data.trades);
        setHoldings(data.holdings);
        
        // Generate mock performance data for now
        const mockPerformance: PoliticianPerformance = {
          politicianId: politicianId,
          timeHorizon: '1Y',
          avgExcessReturn: 0.12,
          winRate: 0.65,
          totalTrades: data.trades.length,
          bestTrade: data.trades[0] || {} as Trade,
          worstTrade: data.trades[1] || {} as Trade,
          sectorBreakdown: {},
          committeeBreakdown: {},
        };
        setPerformance(mockPerformance);
      } catch (error) {
        console.error('Error loading politician data:', error);
        // Fallback to mock data
        const mockPolitician: Politician = {
          id: politicianId,
          name: 'Unknown Politician',
          party: 'Independent',
          chamber: 'House',
          state: 'Unknown',
          district: 'Unknown',
          committees: [],
          bio: 'Politician information not available.',
        };
        
        setPolitician(mockPolitician);
        setTrades([]);
        setHoldings([]);
        setPerformance(null);
      } finally {
        setLoading(false);
      }
    };

    loadPoliticianData();
  }, [politicianId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-dark-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-500 mx-auto"></div>
          <p className="mt-4 text-gray-400">Loading politician profile...</p>
        </div>
      </div>
    );
  }

  if (!politician) {
    return (
      <div className="min-h-screen bg-dark-900 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white mb-4">Politician Not Found</h1>
          <Link href="/" className="text-primary-400 hover:text-primary-300">
            Return to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dark-900">
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        {/* Back Button */}
        <div className="mb-6">
          <Link 
            href="/" 
            className="inline-flex items-center space-x-2 text-gray-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Dashboard</span>
          </Link>
        </div>

        {/* Politician Header */}
        <div className="bg-dark-800 rounded-lg border border-dark-700 p-8 mb-8">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">
                {politician.name}
              </h1>
              <div className="flex items-center space-x-4 text-gray-400 mb-4">
                <span>{politician.chamber}</span>
                <span>•</span>
                <span>{politician.party}</span>
                <span>•</span>
                <span>{politician.state}</span>
                {politician.district && (
                  <>
                    <span>•</span>
                    <span>District {politician.district}</span>
                  </>
                )}
              </div>
              <div className="flex flex-wrap gap-2 mb-4">
                {politician.committees.map((committee, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-primary-500/20 text-primary-400 rounded-full text-sm"
                  >
                    {committee}
                  </span>
                ))}
              </div>
              {politician.bio && (
                <p className="text-gray-300 max-w-2xl">{politician.bio}</p>
              )}
            </div>
            <button className="flex items-center space-x-2 bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg transition-colors">
              <Copy className="h-4 w-4" />
              <span>Copy Portfolio</span>
            </button>
          </div>
        </div>

        {/* Performance Metrics */}
        {performance && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="bg-dark-800 rounded-lg border border-dark-700 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-400 mb-1">
                    Avg Excess Return
                  </p>
                  <p className="text-2xl font-bold text-green-400">
                    +{performance.avgExcessReturn.toFixed(1)}%
                  </p>
                </div>
                <TrendingUp className="h-8 w-8 text-green-400" />
              </div>
            </div>

            <div className="bg-dark-800 rounded-lg border border-dark-700 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-400 mb-1">
                    Win Rate
                  </p>
                  <p className="text-2xl font-bold text-white">
                    {Math.round(performance.winRate * 100)}%
                  </p>
                </div>
                <Target className="h-8 w-8 text-primary-400" />
              </div>
            </div>

            <div className="bg-dark-800 rounded-lg border border-dark-700 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-400 mb-1">
                    Total Trades
                  </p>
                  <p className="text-2xl font-bold text-white">
                    {performance.totalTrades}
                  </p>
                </div>
                <BarChart3 className="h-8 w-8 text-blue-400" />
              </div>
            </div>

            <div className="bg-dark-800 rounded-lg border border-dark-700 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-400 mb-1">
                    Best Trade
                  </p>
                  <p className="text-lg font-bold text-green-400">
                    {performance.bestTrade.ticker} +{performance.bestTrade.performance90d?.toFixed(1)}%
                  </p>
                </div>
                <TrendingUp className="h-8 w-8 text-green-400" />
              </div>
            </div>
          </div>
        )}

        {/* Sector Performance */}
        {performance && (
          <div className="bg-dark-800 rounded-lg border border-dark-700 p-6 mb-8">
            <h2 className="text-xl font-semibold text-white mb-4">Sector Performance</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {Object.entries(performance.sectorBreakdown).map(([sector, return_pct]) => (
                <div key={sector} className="text-center">
                  <p className="text-sm text-gray-400 mb-1">{sector}</p>
                  <p className={`text-lg font-semibold ${
                    return_pct > 0 ? 'text-green-400' : 'text-red-400'
                  }`}>
                    {return_pct > 0 ? '+' : ''}{return_pct.toFixed(1)}%
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Current Holdings */}
        {holdings.length > 0 && (
          <div className="bg-dark-800 rounded-lg border border-dark-700 mb-8">
            <div className="p-6 border-b border-dark-700">
              <h2 className="text-xl font-semibold text-white">Current Holdings</h2>
              <p className="text-gray-400 mt-1">ETF holdings from latest disclosure</p>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-dark-750">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      Ticker
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      Company
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      Sector
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      Shares
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      Value
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      Market Cap
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-dark-700">
                  {holdings.map((holding, index) => (
                    <tr key={index} className="hover:bg-dark-750">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-white">
                          {holding.ticker}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-300">
                          {holding.company_name}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-300">
                          {holding.sector}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-white">
                          {holding.shares?.toLocaleString() || 'N/A'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-white">
                          ${holding.value?.toLocaleString() || 'N/A'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-300">
                          ${holding.market_cap?.toLocaleString() || 'N/A'}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Recent Trades */}
        <div className="bg-dark-800 rounded-lg border border-dark-700">
          <div className="p-6 border-b border-dark-700">
            <h2 className="text-xl font-semibold text-white">Recent Trades</h2>
            <p className="text-gray-400 mt-1">Latest congressional trade disclosures</p>
          </div>
          
          <div className="divide-y divide-dark-700">
            {trades.map((trade) => (
              <div key={trade.id} className="p-6 hover:bg-dark-750 transition-colors">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-3">
                      <h3 className="text-lg font-semibold text-white">
                        {trade.ticker || 'Unknown Ticker'}
                      </h3>
                      <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                        trade.tradeType === 'Buy' 
                          ? 'bg-green-500/20 text-green-400' 
                          : 'bg-red-500/20 text-red-400'
                      }`}>
                        {trade.tradeType || 'Unknown'}
                      </div>
                      <div className="px-2 py-1 rounded-full text-xs font-medium bg-primary-500/20 text-primary-400">
                        {trade.compositeScore ? Math.round(trade.compositeScore * 100) : 0}% Score
                      </div>
                    </div>

                    <div className="flex items-center space-x-6 text-sm text-gray-400 mb-3">
                      <div className="flex items-center space-x-1">
                        <Calendar className="h-4 w-4" />
                        <span>{trade.tradeDate ? trade.tradeDate.toLocaleDateString() : 'N/A'}</span>
                      </div>
                      <div className="text-white font-medium">
                        ${trade.tradeSize ? trade.tradeSize.toLocaleString() : 'N/A'}
                      </div>
                    </div>

                    <div className="bg-dark-700 rounded-lg p-4">
                      <p className="text-sm text-gray-300 leading-relaxed">
                        {trade.aiExplanation || 'No explanation available'}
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
      </main>
    </div>
  );
}
