import requests
import os
from typing import List, Dict, Any
from datetime import datetime, timedelta
import pandas as pd

class QuiverQuantAPI:
    """Service for fetching data from Quiver Quant API"""
    
    def __init__(self):
        self.api_key = os.getenv('QUIVER_QUANT_API_KEY')
        self.base_url = "https://api.quiverquant.com"
        self.headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json"
        }
    
    def get_congressional_trades(self, limit: int = 100) -> List[Dict[str, Any]]:
        """Fetch recent congressional trades from Quiver Quant"""
        if not self.api_key:
            raise ValueError("Quiver Quant API key not found")
        
        try:
            # Use the correct beta endpoint for live congressional trading data
            url = f"{self.base_url}/beta/live/congresstrading"
            params = {"limit": limit}
            
            response = requests.get(url, headers=self.headers, params=params)
            response.raise_for_status()
            
            data = response.json()
            return self._process_trades_data(data)
            
        except Exception as e:
            print(f"Error fetching congressional trades: {e}")
            return []
    
    def _fetch_trades(self, endpoint: str, limit: int) -> List[Dict[str, Any]]:
        """Fetch trades from a specific endpoint"""
        try:
            url = f"{self.base_url}/v1/{endpoint}"
            params = {"limit": limit}
            
            response = requests.get(url, headers=self.headers, params=params)
            response.raise_for_status()
            
            data = response.json()
            return self._process_trades_data(data)
            
        except requests.exceptions.RequestException as e:
            print(f"Error fetching from {endpoint}: {e}")
            return []
        except Exception as e:
            print(f"Error processing {endpoint} data: {e}")
            return []
    
    def _process_trades_data(self, raw_data: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Process raw Quiver Quant data into our format"""
        processed_trades = []
        
        for trade in raw_data:
            try:
                # Extract basic trade information from Quiver Quant format
                processed_trade = {
                    'id': str(trade.get('BioGuideID', '') + '_' + str(trade.get('TransactionDate', '')) + '_' + str(trade.get('Ticker', ''))),
                    'politician_id': str(trade.get('BioGuideID', '')),
                    'politician_name': trade.get('Representative', ''),
                    'ticker': trade.get('Ticker', ''),
                    'company_name': trade.get('Description', '') or trade.get('Ticker', ''),  # Use description if available
                    'trade_type': 'Buy' if 'Purchase' in trade.get('Transaction', '') else 'Sell',
                    'trade_size': float(trade.get('Amount', '0')),
                    'trade_date': datetime.strptime(trade.get('TransactionDate'), '%Y-%m-%d') if trade.get('TransactionDate') else None,
                    'filing_date': datetime.strptime(trade.get('ReportDate'), '%Y-%m-%d') if trade.get('ReportDate') else None,
                    'filing_delay': (datetime.strptime(trade.get('ReportDate'), '%Y-%m-%d') - datetime.strptime(trade.get('TransactionDate'), '%Y-%m-%d')).days if trade.get('TransactionDate') and trade.get('ReportDate') else 0,
                    'committees': [],  # Not available in this API response
                    'chamber': trade.get('House', ''),
                    'party': trade.get('Party', ''),
                    'state': '',  # Not directly available
                    'district': '',  # Not directly available
                    # Use the performance data from Quiver Quant
                    'performance_30d': trade.get('ExcessReturn'),
                    'performance_60d': None,  # Not available in this API
                    'performance_90d': None,  # Not available in this API
                    'price_change': trade.get('PriceChange'),
                    'spy_change': trade.get('SPYChange'),
                    'range': trade.get('Range', ''),
                    'ticker_type': trade.get('TickerType', ''),
                }
                processed_trades.append(processed_trade)
            except Exception as e:
                print(f"Error processing trade {trade.get('BioGuideID', 'unknown')}: {e}")
                continue
        
        return processed_trades
    
    def get_politician_trades(self, politician_id: str, limit: int = 50) -> List[Dict[str, Any]]:
        """Get trades for a specific politician by ID"""
        if not self.api_key:
            raise ValueError("Quiver Quant API key not found")
        
        try:
            # First get all recent trades and filter by politician ID
            url = f"{self.base_url}/beta/live/congresstrading"
            params = {"limit": 1000}  # Get more trades to filter
            
            response = requests.get(url, headers=self.headers, params=params)
            response.raise_for_status()
            
            data = response.json()
            all_trades = self._process_trades_data(data)
            
            # Filter trades by politician ID
            politician_trades = [trade for trade in all_trades if trade.get('politician_id') == politician_id]
            
            return politician_trades[:limit]
            
        except Exception as e:
            print(f"Error fetching politician trades: {e}")
            return []
    
    def get_stock_trades(self, ticker: str, limit: int = 50) -> List[Dict[str, Any]]:
        """Get all trades for a specific stock ticker"""
        if not self.api_key:
            raise ValueError("Quiver Quant API key not found")
        
        try:
            url = f"{self.base_url}/beta/live/congresstrading"
            params = {
                "ticker": ticker,
                "limit": limit
            }
            
            response = requests.get(url, headers=self.headers, params=params)
            response.raise_for_status()
            
            data = response.json()
            return self._process_trades_data(data)
            
        except Exception as e:
            print(f"Error fetching stock trades: {e}")
            return []
    
    def _fetch_trades_with_filter(self, endpoint: str, filters: Dict[str, str], limit: int) -> List[Dict[str, Any]]:
        """Fetch trades from a specific endpoint with filters"""
        try:
            url = f"{self.base_url}/v1/{endpoint}"
            params = {"limit": limit, **filters}
            
            response = requests.get(url, headers=self.headers, params=params)
            response.raise_for_status()
            
            data = response.json()
            return self._process_trades_data(data)
            
        except requests.exceptions.RequestException as e:
            print(f"Error fetching from {endpoint} with filters {filters}: {e}")
            return []
        except Exception as e:
            print(f"Error processing {endpoint} data: {e}")
            return []
    
    def get_etf_holdings(self, etf_symbol: str = None, ticker: str = None) -> List[Dict[str, Any]]:
        """Get ETF holdings data"""
        if not self.api_key:
            raise ValueError("Quiver Quant API key not found")
        
        try:
            url = f"{self.base_url}/beta/live/etfholdings"
            params = {}
            if etf_symbol:
                params["etf"] = etf_symbol
            if ticker:
                params["ticker"] = ticker
            
            response = requests.get(url, headers=self.headers, params=params)
            response.raise_for_status()
            
            data = response.json()
            return self._process_etf_holdings_data(data)
            
        except requests.exceptions.RequestException as e:
            print(f"Error fetching ETF holdings: {e}")
            return []
    
    def get_insider_trades(self, limit: int = 100, ticker: str = None) -> List[Dict[str, Any]]:
        """Get recent insider trading data"""
        if not self.api_key:
            raise ValueError("Quiver Quant API key not found")
        
        try:
            url = f"{self.base_url}/beta/live/insiders"
            params = {"page_size": limit}
            if ticker:
                params["ticker"] = ticker
            
            response = requests.get(url, headers=self.headers, params=params)
            response.raise_for_status()
            
            data = response.json()
            return self._process_insider_data(data)
            
        except requests.exceptions.RequestException as e:
            print(f"Error fetching insider trades: {e}")
            return []
    
    def _process_insider_data(self, raw_data: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Process raw insider trading data into our format"""
        processed_trades = []
        
        for trade in raw_data:
            try:
                # Parse insider trade data
                processed_trade = {
                    'ticker': trade.get('Ticker', ''),
                    'company_name': trade.get('Ticker', ''),  # We'll need to get company name separately
                    'insider_name': trade.get('Name', ''),
                    'trade_type': 'Buy' if trade.get('AcquiredDisposedCode', '').lower() in ['a', 'acquired'] else 'Sell',
                    'shares': trade.get('Shares', 0),
                    'price_per_share': trade.get('PricePerShare', 0),
                    'total_value': trade.get('Shares', 0) * trade.get('PricePerShare', 0),
                    'trade_date': datetime.strptime(trade.get('Date'), '%Y-%m-%dT%H:%M:%SZ') if trade.get('Date') else None,
                    'filing_date': datetime.strptime(trade.get('fileDate'), '%Y-%m-%dT%H:%M:%SZ') if trade.get('fileDate') else None,
                    'shares_owned_following': trade.get('SharesOwnedFollowing', 0),
                    'officer_title': trade.get('officerTitle', ''),
                    'is_director': trade.get('isDirector', False),
                    'is_officer': trade.get('isOfficer', False),
                    'is_ten_percent_owner': trade.get('isTenPercentOwner', False),
                    'ownership_type': trade.get('directOrIndirectOwnership', ''),
                    'transaction_code': trade.get('TransactionCode', ''),
                }
                processed_trades.append(processed_trade)
            except Exception as e:
                print(f"Error processing insider trade: {e}")
                continue
        
        return processed_trades
    
    def _process_etf_holdings_data(self, raw_data: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Process raw ETF holdings data into our format"""
        processed_holdings = []
        
        for holding in raw_data:
            try:
                processed_holding = {
                    'etf_symbol': holding.get('ETF Symbol', ''),
                    'holding_name': holding.get('Holding Name', ''),
                    'holding_symbol': holding.get('Holding Symbol', ''),
                    'percentage_of_etf': holding.get('% of ETF', 0),
                    'value_usd': holding.get('Value ($)', 0),
                }
                processed_holdings.append(processed_holding)
            except Exception as e:
                print(f"Error processing ETF holding: {e}")
                continue
        
        return processed_holdings
