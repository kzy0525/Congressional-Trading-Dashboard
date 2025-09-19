import openai
import os
from typing import Dict, Any
import json

class AIExplainer:
    """AI-powered explanation generator for congressional trades"""
    
    def __init__(self):
        # Initialize OpenAI client (optional)
        api_key = os.getenv('OPENAI_API_KEY')
        if api_key:
            openai.api_key = api_key
            self.client = openai.OpenAI(api_key=api_key)
        else:
            self.client = None
    
    def generate_explanation(self, trade: Dict[str, Any], scores: Dict[str, float]) -> str:
        """Generate AI explanation for a trade"""
        
        # COMMENTED OUT: OpenAI integration disabled
        # Always return template-based explanation for now
        return self._generate_template_explanation(trade, scores)
        
        # # If no OpenAI API key or client, return a template-based explanation
        # if not self.client or not os.getenv('OPENAI_API_KEY'):
        #     return self._generate_template_explanation(trade, scores)
        # 
        # try:
        #     # Prepare context for AI
        #     context = self._prepare_context(trade, scores)
        #     
        #     # Generate explanation using GPT
        #     response = self.client.chat.completions.create(
        #         model="gpt-3.5-turbo",
        #         messages=[
        #             {
        #                 "role": "system",
        #                 "content": """You are an expert financial analyst specializing in congressional trading patterns. 
        #                 Generate clear, concise explanations (2-3 sentences) for congressional stock trades that explain:
        #                 1. What the trade represents
        #                 2. Why it might be significant based on committee alignment and historical performance
        #                 3. The overall signal strength
        # 
        #                 Be objective, educational, and avoid making investment recommendations. Focus on the political and strategic context."""
        #             },
        #             {
        #                 "role": "user",
        #                 "content": f"Analyze this congressional trade: {context}"
        #             }
        #         ],
        #         max_tokens=200,
        #         temperature=0.7
        #     )
        #     
        #     return response.choices[0].message.content.strip()
        #     
        # except Exception as e:
        #     print(f"Error generating AI explanation: {e}")
        #     return self._generate_template_explanation(trade, scores)
    
    def _prepare_context(self, trade: Dict[str, Any], scores: Dict[str, float]) -> str:
        """Prepare context string for AI analysis"""
        context = {
            "politician": trade.get('politician_name', 'Unknown'),
            "ticker": trade.get('ticker', 'Unknown'),
            "company": trade.get('company_name', 'Unknown'),
            "trade_type": trade.get('trade_type', 'Unknown'),
            "amount": f"${trade.get('trade_size', 0):,}",
            "date": trade.get('trade_date', 'Unknown'),
            "filing_delay": trade.get('filing_delay', 0),
            "committees": trade.get('committees', []),
            "chamber": trade.get('chamber', 'Unknown'),
            "party": trade.get('party', 'Unknown'),
            "scores": {
                "committee_alignment": round(scores.get('committee_alignment', 0), 2),
                "politician_success": round(scores.get('politician_success_score', 0), 2),
                "trade_size_signal": round(scores.get('trade_size_signal', 0), 2),
                "composite_score": round(scores.get('composite_score', 0), 2)
            }
        }
        
        return json.dumps(context, indent=2)
    
    def _generate_template_explanation(self, trade: Dict[str, Any], scores: Dict[str, float]) -> str:
        """Generate template-based explanation when AI is not available"""
        politician = trade.get('politician_name', 'The politician')
        ticker = trade.get('ticker', 'this stock')
        amount = trade.get('trade_size', 0)
        trade_type = trade.get('trade_type', 'transaction')
        committees = trade.get('committees', [])
        composite_score = scores.get('composite_score', 0)
        
        # Build explanation based on scores
        explanation_parts = []
        
        # Opening statement
        explanation_parts.append(
            f"{politician} disclosed a ${amount:,} {trade_type.lower()} of {ticker}."
        )
        
        # Committee alignment context
        if committees and scores.get('committee_alignment', 0) > 0.6:
            committee_text = committees[0] if len(committees) == 1 else f"{committees[0]} and {committees[1]}" if len(committees) > 1 else "relevant committees"
            explanation_parts.append(
                f"As a member of the {committee_text} Committee, {politician} may have relevant insights into this sector."
            )
        elif committees:
            explanation_parts.append(
                f"While not directly aligned with their committee assignments, this trade represents a significant position."
            )
        
        # Performance context
        if scores.get('politician_success_score', 0) > 0.7:
            explanation_parts.append(
                f"Given their strong historical trading performance, this could be a noteworthy signal."
            )
        elif scores.get('politician_success_score', 0) > 0.5:
            explanation_parts.append(
                f"Their moderate historical performance suggests this trade warrants attention."
            )
        
        # Score summary
        score_percentage = int(composite_score * 100)
        explanation_parts.append(
            f"This trade has a composite significance score of {score_percentage}% based on committee alignment, historical performance, and trade size."
        )
        
        return " ".join(explanation_parts)
    
    def generate_politician_summary(self, politician_data: Dict[str, Any]) -> str:
        """Generate AI summary for a politician's trading profile"""
        
        # COMMENTED OUT: OpenAI integration disabled
        # Always return template-based summary for now
        return self._generate_template_politician_summary(politician_data)
        
        # if not os.getenv('OPENAI_API_KEY'):
        #     return self._generate_template_politician_summary(politician_data)
        # 
        # try:
        #     context = {
        #         "name": politician_data.get('name', 'Unknown'),
        #         "chamber": politician_data.get('chamber', 'Unknown'),
        #         "party": politician_data.get('party', 'Unknown'),
        #         "committees": politician_data.get('committees', []),
        #         "total_trades": politician_data.get('total_trades', 0),
        #         "avg_excess_return": politician_data.get('avg_excess_return', 0),
        #         "win_rate": politician_data.get('win_rate', 0),
        #         "top_sectors": politician_data.get('top_sectors', []),
        #         "notable_trades": politician_data.get('notable_trades', [])
        #     }
        #     
        #     response = self.client.chat.completions.create(
        #         model="gpt-3.5-turbo",
        #         messages=[
        #             {
        #                 "role": "system",
        #                 "content": """You are a financial analyst specializing in congressional trading patterns. 
        #                 Generate a 2-3 paragraph summary of a politician's trading profile that covers:
        #                 1. Their overall trading approach and sector focus
        #                 2. Notable strengths or patterns in their trading history
        #                 3. Key insights about their committee alignment and trading performance
        #                 
        #                 Be objective and educational, focusing on patterns rather than making investment recommendations."""
        #             },
        #             {
        #                 "role": "user",
        #                 "content": f"Summarize this politician's trading profile: {json.dumps(context, indent=2)}"
        #             }
        #         ],
        #         max_tokens=300,
        #         temperature=0.7
        #     )
        #     
        #     return response.choices[0].message.content.strip()
        #     
        # except Exception as e:
        #     print(f"Error generating politician summary: {e}")
        #     return self._generate_template_politician_summary(politician_data)
    
    def _generate_template_politician_summary(self, politician_data: Dict[str, Any]) -> str:
        """Generate template-based politician summary"""
        name = politician_data.get('name', 'This politician')
        chamber = politician_data.get('chamber', 'Congress')
        party = politician_data.get('party', '')
        committees = politician_data.get('committees', [])
        total_trades = politician_data.get('total_trades', 0)
        avg_excess_return = politician_data.get('avg_excess_return', 0)
        win_rate = politician_data.get('win_rate', 0)
        
        summary = f"{name} ({party}, {chamber}) has made {total_trades} disclosed trades"
        
        if committees:
            summary += f" while serving on the {', '.join(committees)} Committee"
        
        summary += "."
        
        if avg_excess_return > 0:
            summary += f" Their trades have shown an average excess return of {avg_excess_return:.1f}%"
        else:
            summary += f" Their trading performance has been mixed"
        
        if win_rate > 0:
            summary += f" with a {win_rate:.0f}% win rate"
        
        summary += "."
        
        return summary
