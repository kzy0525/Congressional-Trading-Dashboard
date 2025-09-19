'use client';

import { useState, useEffect } from 'react';
import { Trade, DashboardFilters, User } from './types';
import Header from './components/Header';
import Filters from './components/Filters';
import TradeAlerts from './components/TradeAlerts';
import TopTrades from './components/TopTrades';
import StatsCards from './components/StatsCards';
import CSVUpload from './components/CSVUpload';
import AuthModal from './components/AuthModal';
import PaperTrading from './components/PaperTrading';
import RealTimeData from './components/RealTimeData';
import { AuthService } from './lib/auth';
import { realTimeDataService } from './lib/realTimeData';
import { ApiService } from './lib/api';

export default function Dashboard() {
  const [trades, setTrades] = useState<Trade[]>([]);
  const [filteredTrades, setFilteredTrades] = useState<Trade[]>([]);
  const [filters, setFilters] = useState<DashboardFilters>({
    sectors: [],
    chambers: [],
    parties: [],
    dateRange: {
      start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // 30 days ago
      end: new Date(),
    },
    scoreThreshold: 0.5,
    tradeTypes: ['Buy', 'Sell'],
  });
  const [loading, setLoading] = useState(true);
  const [showUpload, setShowUpload] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'trading' | 'data'>('dashboard');

  // Authentication state
  useEffect(() => {
    const unsubscribe = AuthService.onAuthStateChanged(async (firebaseUser) => {
      if (firebaseUser) {
        const userData = await AuthService.getUserData(firebaseUser.uid);
        setUser(userData);
      } else {
        setUser(null);
      }
    });

    return () => unsubscribe();
  }, []);

  // Real-time data updates
  useEffect(() => {
    if (trades.length > 0) {
      const tickers = Array.from(new Set(trades.map(t => t.ticker)));
      realTimeDataService.updateTradePerformance(trades).then(updatedTrades => {
        setTrades(updatedTrades);
      });
    }
  }, [trades.length]);

  // Load real data from Quiver Quant API
  useEffect(() => {
    const loadTrades = async () => {
      try {
        setLoading(true);
        const quiverTrades = await ApiService.fetchQuiverTrades(100);
        
        if (quiverTrades.length > 0) {
          setTrades(quiverTrades);
          setFilteredTrades(quiverTrades);
        } else {
          // Fallback to mock data if API fails
          console.log('No Quiver Quant data available, using mock data');
          const mockTrades: Trade[] = [
            {
              id: '1',
              politicianId: '1',
              politician: {
                id: '1',
                name: 'Nancy Pelosi',
                party: 'Democrat',
                chamber: 'House',
                state: 'CA',
                district: '11',
                committees: ['Appropriations', 'Intelligence'],
              },
              ticker: 'NVDA',
              companyName: 'NVIDIA Corporation',
              tradeType: 'Buy',
              tradeSize: 250000,
              tradeDate: new Date('2024-01-15'),
              filingDate: new Date('2024-01-20'),
              filingDelay: 5,
              committeeAlignment: 0.8,
              politicianSuccessScore: 0.9,
              tradeSizeSignal: 0.7,
              compositeScore: 0.8,
              aiExplanation: 'Rep. Pelosi disclosed a $250K purchase of NVDA. As a member of the Appropriations Committee, Pelosi may have insight into defense AI contracts. Her past trades have outperformed the S&P by 12% on average, making this a potentially significant signal.',
              performance30d: 8.5,
              performance60d: 15.2,
              performance90d: 22.1,
            },
            {
              id: '2',
              politicianId: '2',
              politician: {
                id: '2',
                name: 'Kevin McCarthy',
                party: 'Republican',
                chamber: 'House',
                state: 'CA',
                district: '20',
                committees: ['Financial Services', 'Energy and Commerce'],
              },
              ticker: 'TSLA',
              companyName: 'Tesla, Inc.',
              tradeType: 'Sell',
              tradeSize: 180000,
              tradeDate: new Date('2024-01-10'),
              filingDate: new Date('2024-01-12'),
              filingDelay: 2,
              committeeAlignment: 0.6,
              politicianSuccessScore: 0.7,
              tradeSizeSignal: 0.8,
              compositeScore: 0.7,
              aiExplanation: 'Rep. McCarthy disclosed a $180K sale of TSLA. While not directly aligned with his committees, McCarthy\'s past trades have shown 8% average excess returns, suggesting this could be a strategic portfolio adjustment.',
              performance30d: -3.2,
              performance60d: -8.1,
              performance90d: -12.5,
            },
          ];
          setTrades(mockTrades);
          setFilteredTrades(mockTrades);
        }
      } catch (error) {
        console.error('Error loading trades:', error);
        // Fallback to empty array on error
        setTrades([]);
        setFilteredTrades([]);
      } finally {
        setLoading(false);
      }
    };

    loadTrades();
  }, []);

  // Apply filters
  useEffect(() => {
    let filtered = trades;

    if (filters.sectors.length > 0) {
      filtered = filtered.filter(trade => 
        filters.sectors.includes(trade.sector || '')
      );
    }

    if (filters.chambers.length > 0) {
      filtered = filtered.filter(trade => 
        filters.chambers.includes(trade.politician.chamber)
      );
    }

    if (filters.parties.length > 0) {
      filtered = filtered.filter(trade => 
        filters.parties.includes(trade.politician.party)
      );
    }

    if (filters.tradeTypes.length > 0) {
      filtered = filtered.filter(trade => 
        filters.tradeTypes.includes(trade.tradeType)
      );
    }

    filtered = filtered.filter(trade => 
      trade.compositeScore >= filters.scoreThreshold
    );

    filtered = filtered.filter(trade => 
      trade.tradeDate >= filters.dateRange.start && 
      trade.tradeDate <= filters.dateRange.end
    );

    // Sort by composite score descending
    filtered.sort((a, b) => b.compositeScore - a.compositeScore);

    setFilteredTrades(filtered);
  }, [trades, filters]);

  const handleFiltersChange = (newFilters: Partial<DashboardFilters>) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
  };

  const handleTradesProcessed = async (file: File) => {
    try {
      setLoading(true);
      const processedTrades = await ApiService.uploadCSV(file);
      setTrades(processedTrades);
      setFilteredTrades(processedTrades);
      setShowUpload(false);
    } catch (error) {
      console.error('Error processing CSV:', error);
      alert('Error processing CSV file. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleAuthSuccess = () => {
    setShowAuth(false);
  };

  const handleSignOut = async () => {
    await AuthService.signOut();
    setUser(null);
  };

  const getUniqueTickers = () => {
    return Array.from(new Set(trades.map(t => t.ticker)));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-dark-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-500 mx-auto"></div>
          <p className="mt-4 text-gray-400">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dark-900">
      <Header 
        onUploadClick={() => setShowUpload(!showUpload)}
        user={user}
        onSignIn={() => setShowAuth(true)}
        onSignOut={handleSignOut}
      />
      
      <main className="container mx-auto px-4 py-8">
        {/* Tab Navigation */}
        <div className="flex space-x-1 mb-8">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              activeTab === 'dashboard'
                ? 'bg-primary-600 text-white'
                : 'text-gray-400 hover:text-white hover:bg-dark-800'
            }`}
          >
            Dashboard
          </button>
          <button
            onClick={() => setActiveTab('trading')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              activeTab === 'trading'
                ? 'bg-primary-600 text-white'
                : 'text-gray-400 hover:text-white hover:bg-dark-800'
            }`}
          >
            Paper Trading
          </button>
          <button
            onClick={() => setActiveTab('data')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              activeTab === 'data'
                ? 'bg-primary-600 text-white'
                : 'text-gray-400 hover:text-white hover:bg-dark-800'
            }`}
          >
            Market Data
          </button>
        </div>

        {/* Upload Section */}
        {showUpload && (
          <div className="mb-8">
            <CSVUpload onTradesProcessed={handleTradesProcessed} />
          </div>
        )}

        {/* Dashboard Tab */}
        {activeTab === 'dashboard' && (
          <>
            {/* Stats Cards */}
            <StatsCards trades={filteredTrades} />
            
            {/* Filters */}
            <div className="mt-8">
              <Filters 
                filters={filters} 
                onFiltersChange={handleFiltersChange}
                totalTrades={trades.length}
                filteredTrades={filteredTrades.length}
              />
            </div>

            {/* Top Trades */}
            <div className="mt-8">
              <TopTrades trades={filteredTrades.slice(0, 5)} />
            </div>

            {/* All Trades Table */}
            <div className="mt-8">
              <TradeAlerts trades={filteredTrades} />
            </div>
          </>
        )}

        {/* Paper Trading Tab */}
        {activeTab === 'trading' && (
          <PaperTrading trades={filteredTrades} />
        )}

        {/* Market Data Tab */}
        {activeTab === 'data' && (
          <RealTimeData tickers={getUniqueTickers()} />
        )}
      </main>

      {/* Auth Modal */}
      <AuthModal
        isOpen={showAuth}
        onClose={() => setShowAuth(false)}
        onAuthSuccess={handleAuthSuccess}
      />
    </div>
  );
}
