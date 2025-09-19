import pandas as pd
import numpy as np
from datetime import datetime, timedelta
from typing import Dict, List, Any
import uuid

class DataProcessor:
    """Service for processing and cleaning congressional trading data"""
    
    def __init__(self):
        self.politician_cache = {}
    
    def process_quiver_quant_data(self, df: pd.DataFrame) -> List[Dict[str, Any]]:
        """Process Quiver Quant CSV data into standardized format"""
        trades = []
        
        for index, row in df.iterrows():
            try:
                trade = self._process_single_trade(row, index)
                if trade:
                    trades.append(trade)
            except Exception as e:
                print(f"Error processing row {index}: {e}")
                continue
        
        return trades
    
    def _process_single_trade(self, row: pd.Series, index: int) -> Dict[str, Any]:
        """Process a single trade row"""
        # Extract basic trade information
        politician_name = str(row.get('Politician', '')).strip()
        ticker = str(row.get('Ticker', '')).strip().upper()
        company_name = str(row.get('Company', '')).strip()
        transaction = str(row.get('Transaction', '')).strip()
        amount_str = str(row.get('Amount', '0')).strip()
        trade_date_str = str(row.get('Date', '')).strip()
        filing_date_str = str(row.get('Filing Date', '')).strip()
        committee_str = str(row.get('Committee', '')).strip()
        chamber = str(row.get('Chamber', '')).strip()
        party = str(row.get('Party', '')).strip()
        state = str(row.get('State', '')).strip()
        district = str(row.get('District', '')).strip()
        
        # Skip invalid rows
        if not politician_name or not ticker or not amount_str:
            return None
        
        # Parse dates
        try:
            trade_date = pd.to_datetime(trade_date_str).date()
            filing_date = pd.to_datetime(filing_date_str).date()
        except:
            return None
        
        # Calculate filing delay
        filing_delay = (filing_date - trade_date).days
        
        # Parse amount (remove $ and commas)
        amount_clean = amount_str.replace('$', '').replace(',', '').replace(' ', '')
        try:
            trade_size = float(amount_clean)
        except:
            return None
        
        # Determine trade type
        transaction_lower = transaction.lower()
        if 'buy' in transaction_lower or 'purchase' in transaction_lower:
            trade_type = 'Buy'
        elif 'sell' in transaction_lower or 'sale' in transaction_lower:
            trade_type = 'Sell'
        else:
            trade_type = 'Buy'  # Default to buy if unclear
        
        # Parse committees
        committees = []
        if committee_str and committee_str != 'nan':
            committees = [c.strip() for c in committee_str.split(';') if c.strip()]
        
        # Create politician ID
        politician_id = f"{politician_name}-{chamber}-{state}".replace(' ', '-').lower()
        
        # Store politician info in cache
        if politician_id not in self.politician_cache:
            self.politician_cache[politician_id] = {
                'id': politician_id,
                'name': politician_name,
                'chamber': chamber,
                'party': party,
                'state': state,
                'district': district if district and district != 'nan' else None,
                'committees': committees,
            }
        
        # Create trade record
        trade = {
            'id': f"trade-{index}-{uuid.uuid4().hex[:8]}",
            'politician_id': politician_id,
            'politician_name': politician_name,
            'ticker': ticker,
            'company_name': company_name,
            'trade_type': trade_type,
            'trade_size': trade_size,
            'trade_date': trade_date,
            'filing_date': filing_date,
            'filing_delay': filing_delay,
            'committees': committees,
            'chamber': chamber,
            'party': party,
            'state': state,
            'district': district if district and district != 'nan' else None,
        }
        
        return trade
    
    def get_politician_performance(self, politician_id: str) -> Dict[str, Any]:
        """Get performance metrics for a specific politician"""
        # This would typically query a database
        # For now, return mock data
        
        politician = self.politician_cache.get(politician_id, {})
        
        # Mock performance data
        performance = {
            'politician_id': politician_id,
            'name': politician.get('name', 'Unknown'),
            'chamber': politician.get('chamber', 'Unknown'),
            'party': politician.get('party', 'Unknown'),
            'committees': politician.get('committees', []),
            'total_trades': np.random.randint(10, 100),
            'avg_excess_return': np.random.uniform(-5, 15),
            'win_rate': np.random.uniform(0.4, 0.8),
            'best_trade': {
                'ticker': 'NVDA',
                'return': np.random.uniform(20, 50),
                'date': '2023-01-15'
            },
            'worst_trade': {
                'ticker': 'TSLA',
                'return': np.random.uniform(-30, -5),
                'date': '2023-03-20'
            },
            'sector_breakdown': {
                'Technology': np.random.uniform(-5, 20),
                'Healthcare': np.random.uniform(-3, 15),
                'Financial Services': np.random.uniform(-8, 12),
                'Energy': np.random.uniform(-10, 25),
            },
            'committee_breakdown': {
                'Armed Services': np.random.uniform(0, 15),
                'Energy and Commerce': np.random.uniform(-2, 18),
                'Financial Services': np.random.uniform(-5, 12),
            },
            'time_horizons': {
                '6M': np.random.uniform(-8, 20),
                '1Y': np.random.uniform(-12, 25),
                '5Y': np.random.uniform(-15, 30),
                '10Y': np.random.uniform(-20, 35),
            }
        }
        
        return performance
    
    def calculate_performance_metrics(self, trades: List[Dict[str, Any]]) -> Dict[str, Any]:
        """Calculate performance metrics for a set of trades"""
        if not trades:
            return {}
        
        # Mock performance calculation
        # In real implementation, this would fetch actual stock prices and calculate returns
        
        total_trades = len(trades)
        buy_trades = len([t for t in trades if t['trade_type'] == 'Buy'])
        sell_trades = len([t for t in trades if t['trade_type'] == 'Sell'])
        
        # Mock returns
        returns = np.random.normal(0.05, 0.2, total_trades)  # 5% mean, 20% std
        win_rate = len([r for r in returns if r > 0]) / total_trades
        avg_return = np.mean(returns)
        
        return {
            'total_trades': total_trades,
            'buy_trades': buy_trades,
            'sell_trades': sell_trades,
            'win_rate': win_rate,
            'avg_return': avg_return,
            'total_return': np.sum(returns),
            'volatility': np.std(returns),
            'sharpe_ratio': avg_return / np.std(returns) if np.std(returns) > 0 else 0,
        }
    
    def get_sector_classification(self, ticker: str) -> str:
        """Get sector classification for a ticker"""
        # Simple sector mapping (in real implementation, use a comprehensive database)
        sector_mapping = {
            'AAPL': 'Technology',
            'MSFT': 'Technology',
            'GOOGL': 'Technology',
            'AMZN': 'Technology',
            'META': 'Technology',
            'NVDA': 'Technology',
            'TSLA': 'Technology',
            'JNJ': 'Healthcare',
            'PFE': 'Healthcare',
            'UNH': 'Healthcare',
            'JPM': 'Financial Services',
            'BAC': 'Financial Services',
            'WFC': 'Financial Services',
            'XOM': 'Energy',
            'CVX': 'Energy',
            'LMT': 'Defense',
            'RTX': 'Defense',
            'NOC': 'Defense',
        }
        
        return sector_mapping.get(ticker.upper(), 'Other')
    
    def clean_ticker(self, ticker: str) -> str:
        """Clean and standardize ticker symbols"""
        if not ticker:
            return ''
        
        # Remove common suffixes and clean
        ticker = ticker.upper().strip()
        ticker = ticker.replace('.', '')
        ticker = ticker.replace('-', '')
        
        return ticker
