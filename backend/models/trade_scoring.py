import numpy as np
from typing import Dict, Any, Optional
from datetime import datetime, timedelta
import pandas as pd

class TradeScoringEngine:
    """Engine for scoring congressional trades based on multiple factors"""
    
    def __init__(self):
        self.default_weights = {
            'committee_alignment': 0.4,
            'politician_success_score': 0.4,
            'trade_size_signal': 0.2,
            'filing_speed': 0.0,
            'consensus_across_politicians': 0.0,
            'new_ticker_flag': 0.0,
            'sector_momentum': 0.0,
            'portfolio_overlap': 0.0,
            'trade_type_preference': 0.0,
            'chamber_party_weighting': 0.0,
        }
    
    def calculate_composite_score(self, trade: Dict[str, Any], weights: Optional[Dict[str, float]] = None) -> Dict[str, float]:
        """Calculate composite score for a trade"""
        if weights is None:
            weights = self.default_weights
        
        # Normalize weights to sum to 1.0
        total_weight = sum(weights.values())
        if total_weight > 0:
            weights = {k: v / total_weight for k, v in weights.items()}
        
        scores = {}
        
        # Committee Alignment (0-1)
        scores['committee_alignment'] = self._calculate_committee_alignment(trade)
        
        # Politician Success Score (0-1)
        scores['politician_success_score'] = self._calculate_politician_success_score(trade)
        
        # Trade Size Signal (0-1)
        scores['trade_size_signal'] = self._calculate_trade_size_signal(trade)
        
        # Filing Speed (0-1, higher is better - faster filing)
        scores['filing_speed'] = self._calculate_filing_speed(trade)
        
        # Consensus Across Politicians (0-1)
        scores['consensus_across_politicians'] = self._calculate_consensus_score(trade)
        
        # New Ticker Flag (0-1)
        scores['new_ticker_flag'] = self._calculate_new_ticker_flag(trade)
        
        # Sector Momentum (0-1)
        scores['sector_momentum'] = self._calculate_sector_momentum(trade)
        
        # Portfolio Overlap (0-1)
        scores['portfolio_overlap'] = self._calculate_portfolio_overlap(trade)
        
        # Trade Type Preference (0-1)
        scores['trade_type_preference'] = self._calculate_trade_type_preference(trade)
        
        # Chamber/Party Weighting (0-1)
        scores['chamber_party_weighting'] = self._calculate_chamber_party_weighting(trade)
        
        # Calculate weighted composite score
        composite_score = sum(scores[factor] * weights[factor] for factor in scores)
        
        return {
            **scores,
            'composite_score': composite_score
        }
    
    def _calculate_committee_alignment(self, trade: Dict[str, Any]) -> float:
        """Calculate committee alignment score based on ticker relevance to committees"""
        committees = trade.get('committees', [])
        ticker = trade.get('ticker', '').upper()
        
        if not committees:
            return 0.5  # Neutral score if no committee info
        
        # Define committee-ticker alignment rules
        alignment_rules = {
            'Technology': ['AAPL', 'MSFT', 'GOOGL', 'AMZN', 'META', 'NVDA', 'TSLA'],
            'Healthcare': ['JNJ', 'PFE', 'UNH', 'ABBV', 'MRK', 'TMO', 'ABT'],
            'Financial Services': ['JPM', 'BAC', 'WFC', 'GS', 'MS', 'C', 'AXP'],
            'Energy': ['XOM', 'CVX', 'COP', 'EOG', 'SLB', 'KMI', 'PSX'],
            'Defense': ['LMT', 'RTX', 'NOC', 'GD', 'BA', 'HWM', 'LHX'],
        }
        
        committee_sectors = {
            'Armed Services': 'Defense',
            'Energy and Commerce': 'Energy',
            'Financial Services': 'Financial Services',
            'Health': 'Healthcare',
            'Science': 'Technology',
            'Intelligence': 'Technology',
            'Appropriations': 'General',  # General oversight
        }
        
        max_alignment = 0.0
        for committee in committees:
            sector = committee_sectors.get(committee, 'General')
            if sector in alignment_rules:
                if ticker in alignment_rules[sector]:
                    max_alignment = max(max_alignment, 1.0)
                else:
                    # Partial alignment for related companies
                    max_alignment = max(max_alignment, 0.3)
            else:
                # General committee gets moderate alignment
                max_alignment = max(max_alignment, 0.5)
        
        return max_alignment
    
    def _calculate_politician_success_score(self, trade: Dict[str, Any]) -> float:
        """Calculate politician's historical success score"""
        # This would typically query a database of historical performance
        # For now, return a mock score based on politician characteristics
        
        politician_name = trade.get('politician_name', '').lower()
        chamber = trade.get('chamber', '')
        party = trade.get('party', '')
        
        # Mock scoring based on name patterns (in real implementation, use actual performance data)
        base_score = 0.5
        
        # Adjust based on chamber (Senators typically have more influence)
        if chamber == 'Senate':
            base_score += 0.1
        
        # Adjust based on party (this is just for demo - real implementation would use actual data)
        if party == 'Democrat':
            base_score += 0.05
        elif party == 'Republican':
            base_score += 0.03
        
        # Add some randomness to simulate different performance levels
        performance_variance = np.random.normal(0, 0.15)
        score = max(0.0, min(1.0, base_score + performance_variance))
        
        return score
    
    def _calculate_trade_size_signal(self, trade: Dict[str, Any]) -> float:
        """Calculate trade size signal strength"""
        trade_size = trade.get('trade_size', 0)
        
        # Normalize trade size (log scale)
        if trade_size <= 0:
            return 0.0
        
        # Use log scale to normalize large trades
        log_size = np.log10(trade_size)
        
        # Map to 0-1 scale
        # $1K = 0.1, $10K = 0.2, $100K = 0.3, $1M = 0.4, $10M = 0.5, etc.
        normalized_score = min(1.0, (log_size - 3) / 4)  # 3 = $1K, 7 = $10M
        
        return max(0.0, normalized_score)
    
    def _calculate_filing_speed(self, trade: Dict[str, Any]) -> float:
        """Calculate filing speed score (faster is better)"""
        filing_delay = trade.get('filing_delay', 0)
        
        if filing_delay <= 0:
            return 1.0  # Perfect score for immediate filing
        
        # Score decreases with delay
        # 1 day = 0.9, 7 days = 0.7, 30 days = 0.3, 45+ days = 0.1
        if filing_delay <= 1:
            return 0.9
        elif filing_delay <= 7:
            return 0.8
        elif filing_delay <= 30:
            return 0.5
        else:
            return 0.2
    
    def _calculate_consensus_score(self, trade: Dict[str, Any]) -> float:
        """Calculate consensus score across politicians"""
        # This would typically analyze how many other politicians traded the same ticker
        # For now, return a mock score
        return np.random.uniform(0.3, 0.8)
    
    def _calculate_new_ticker_flag(self, trade: Dict[str, Any]) -> float:
        """Calculate new ticker flag score"""
        # This would check if this is a new ticker for the politician
        # For now, return a mock score
        return np.random.choice([0.0, 1.0], p=[0.7, 0.3])  # 30% chance of being new
    
    def _calculate_sector_momentum(self, trade: Dict[str, Any]) -> float:
        """Calculate sector momentum score"""
        # This would analyze recent sector performance
        # For now, return a mock score
        return np.random.uniform(0.2, 0.9)
    
    def _calculate_portfolio_overlap(self, trade: Dict[str, Any]) -> float:
        """Calculate portfolio overlap score"""
        # This would check overlap with user's portfolio
        # For now, return a mock score
        return np.random.uniform(0.0, 0.5)
    
    def _calculate_trade_type_preference(self, trade: Dict[str, Any]) -> float:
        """Calculate trade type preference score"""
        # This would check user's preference for buy vs sell
        # For now, return a mock score
        trade_type = trade.get('trade_type', '')
        if trade_type.lower() == 'buy':
            return 0.7  # Slight preference for buys
        else:
            return 0.5
    
    def _calculate_chamber_party_weighting(self, trade: Dict[str, Any]) -> float:
        """Calculate chamber/party weighting score"""
        chamber = trade.get('chamber', '')
        party = trade.get('party', '')
        
        # Mock scoring based on chamber and party
        base_score = 0.5
        
        if chamber == 'Senate':
            base_score += 0.1
        
        if party in ['Democrat', 'Republican']:
            base_score += 0.05
        
        return min(1.0, base_score)
