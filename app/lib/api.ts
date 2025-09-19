import { Trade } from '../types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export class ApiService {
  static async fetchQuiverTrades(limit: number = 100): Promise<Trade[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/quiver-trades?limit=${limit}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      
      // The API now returns data in the correct camelCase format
      return data.map((trade: any) => ({
        id: trade.id,
        politicianId: trade.politicianId,
        politician: trade.politician,
        ticker: trade.ticker,
        companyName: trade.companyName,
        tradeType: trade.tradeType as 'Buy' | 'Sell',
        tradeSize: trade.tradeSize,
        tradeDate: new Date(trade.tradeDate),
        filingDate: new Date(trade.filingDate),
        filingDelay: trade.filingDelay,
        committeeAlignment: trade.committeeAlignment,
        politicianSuccessScore: trade.politicianSuccessScore,
        tradeSizeSignal: trade.tradeSizeSignal,
        compositeScore: trade.compositeScore,
        aiExplanation: trade.aiExplanation,
        performance30d: trade.performance30d,
        performance60d: trade.performance60d,
        performance90d: trade.performance90d,
      }));
    } catch (error) {
      console.error('Error fetching Quiver Quant trades:', error);
      throw error;
    }
  }

  static async uploadCSV(file: File): Promise<Trade[]> {
    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch(`${API_BASE_URL}/upload-csv`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      // The API now returns data in the correct camelCase format
      return data.map((trade: any) => ({
        id: trade.id,
        politicianId: trade.politicianId,
        politician: trade.politician,
        ticker: trade.ticker,
        companyName: trade.companyName,
        tradeType: trade.tradeType as 'Buy' | 'Sell',
        tradeSize: trade.tradeSize,
        tradeDate: new Date(trade.tradeDate),
        filingDate: new Date(trade.filingDate),
        filingDelay: trade.filingDelay,
        committeeAlignment: trade.committeeAlignment,
        politicianSuccessScore: trade.politicianSuccessScore,
        tradeSizeSignal: trade.tradeSizeSignal,
        compositeScore: trade.compositeScore,
        aiExplanation: trade.aiExplanation,
        performance30d: trade.performance30d,
        performance60d: trade.performance60d,
        performance90d: trade.performance90d,
      }));
    } catch (error) {
      console.error('Error uploading CSV:', error);
      throw error;
    }
  }

  static async fetchPoliticianProfile(politicianId: string): Promise<any> {
    try {
      const response = await fetch(`${API_BASE_URL}/politician/${politicianId}/profile`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      
      // Convert the API response to our format
      return {
        politician: data.politician ? {
          id: data.politician.id,
          name: data.politician.name,
          party: data.politician.party as 'Democrat' | 'Republican' | 'Independent',
          chamber: data.politician.chamber as 'House' | 'Senate',
          state: data.politician.state,
          district: data.politician.district,
          committees: data.politician.committees || [],
        } : null,
        trades: data.trades ? data.trades.map((trade: any) => ({
          id: trade.id,
          politicianId: trade.politician_id,
          politician: {
            id: trade.politician_id,
            name: trade.politician_name,
            party: trade.party as 'Democrat' | 'Republican' | 'Independent',
            chamber: trade.chamber as 'House' | 'Senate',
            state: trade.state,
            district: trade.district,
            committees: trade.committees || [],
          },
          ticker: trade.ticker,
          companyName: trade.company_name,
          tradeType: trade.trade_type as 'Buy' | 'Sell',
          tradeSize: trade.trade_size,
          tradeDate: new Date(trade.trade_date),
          filingDate: new Date(trade.filing_date),
          filingDelay: trade.filing_delay,
          committeeAlignment: trade.committee_alignment,
          politicianSuccessScore: trade.politician_success_score,
          tradeSizeSignal: trade.trade_size_signal,
          compositeScore: trade.composite_score,
          aiExplanation: trade.ai_explanation,
          performance30d: trade.performance_30d,
          performance60d: trade.performance_60d,
          performance90d: trade.performance_90d,
        })) : [],
        holdings: data.holdings || []
      };
    } catch (error) {
      console.error('Error fetching politician profile:', error);
      throw error;
    }
  }
}
