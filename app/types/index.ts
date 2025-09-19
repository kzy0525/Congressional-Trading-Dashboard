// Core data types for the Congressional Trading Dashboard

export interface Politician {
  id: string;
  name: string;
  party: 'Democrat' | 'Republican' | 'Independent';
  chamber: 'House' | 'Senate';
  state: string;
  district?: string; // Only for House members
  committees: string[];
  imageUrl?: string;
  bio?: string;
}

export interface Trade {
  id: string;
  politicianId: string;
  politician: Politician;
  ticker: string;
  companyName: string;
  tradeType: 'Buy' | 'Sell';
  tradeSize: number; // Dollar amount
  tradeDate: Date;
  filingDate: Date;
  filingDelay: number; // Days between trade and filing
  priceRange?: {
    min: number;
    max: number;
  };
  description?: string;
  sector?: string;
  committeeAlignment: number; // 0-1 score
  politicianSuccessScore: number; // 0-1 score
  tradeSizeSignal: number; // 0-1 score
  compositeScore: number; // 0-1 weighted score
  aiExplanation: string;
  performance30d?: number; // % return after 30 days
  performance60d?: number; // % return after 60 days
  performance90d?: number; // % return after 90 days
}

export interface ScoringWeights {
  committeeAlignment: number; // 0-1, default 0.4
  politicianSuccessScore: number; // 0-1, default 0.4
  tradeSizeSignal: number; // 0-1, default 0.2
  filingSpeed: number; // 0-1, default 0
  consensusAcrossPoliticians: number; // 0-1, default 0
  newTickerFlag: number; // 0-1, default 0
  sectorMomentum: number; // 0-1, default 0
  portfolioOverlap: number; // 0-1, default 0
  tradeTypePreference: number; // 0-1, default 0
  chamberPartyWeighting: number; // 0-1, default 0
}

export interface UserPreferences {
  id: string;
  userId: string;
  scoringWeights: ScoringWeights;
  sectorFilters: string[];
  chamberFilters: ('House' | 'Senate')[];
  partyFilters: ('Democrat' | 'Republican' | 'Independent')[];
  scoreThreshold: number; // Minimum score to show (0-1)
  dateRange: {
    start: Date;
    end: Date;
  };
  theme: 'dark' | 'light';
  notifications: {
    email: boolean;
    push: boolean;
    highScoreThreshold: number; // Only notify for trades above this score
  };
}

export interface PaperTrade {
  id: string;
  portfolioId: string;
  ticker: string;
  tradeType: 'Buy' | 'Sell';
  quantity: number;
  price: number;
  date: Date;
  commission: number;
  slippage: number;
  originalTradeId?: string; // Reference to original congressional trade
}

export interface PaperPortfolio {
  id: string;
  userId: string;
  name: string;
  initialBalance: number;
  currentBalance: number;
  trades: PaperTrade[];
  createdAt: Date;
  updatedAt: Date;
  performance: {
    totalReturn: number;
    cagr: number;
    sharpeRatio: number;
    maxDrawdown: number;
    winRate: number;
    avgExcessReturn: number;
  };
}

export interface PoliticianPerformance {
  politicianId: string;
  timeHorizon: '6M' | '1Y' | '5Y' | '10Y';
  avgExcessReturn: number;
  winRate: number;
  totalTrades: number;
  bestTrade: Trade;
  worstTrade: Trade;
  sectorBreakdown: Record<string, number>; // Sector -> avg return
  committeeBreakdown: Record<string, number>; // Committee -> avg return
}

export interface DashboardFilters {
  sectors: string[];
  chambers: ('House' | 'Senate')[];
  parties: ('Democrat' | 'Republican' | 'Independent')[];
  dateRange: {
    start: Date;
    end: Date;
  };
  scoreThreshold: number;
  tradeTypes: ('Buy' | 'Sell')[];
}

export interface Alert {
  id: string;
  trade: Trade;
  score: number;
  explanation: string;
  timestamp: Date;
  isRead: boolean;
}

export interface User {
  id: string;
  email: string;
  name: string;
  preferences: UserPreferences;
  portfolios: PaperPortfolio[];
  createdAt: Date;
  lastLoginAt: Date;
}

// API Response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// CSV Upload types
export interface QuiverQuantRow {
  'Politician': string;
  'Ticker': string;
  'Company': string;
  'Transaction': string;
  'Amount': string;
  'Date': string;
  'Filing Date': string;
  'Committee': string;
  'Chamber': string;
  'Party': string;
  'State': string;
  'District': string;
}

// Chart data types
export interface ChartDataPoint {
  date: string;
  value: number;
  label?: string;
}

export interface PerformanceChartData {
  portfolio: ChartDataPoint[];
  benchmark: ChartDataPoint[];
  period: string;
}
