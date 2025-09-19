from fastapi import FastAPI, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import pandas as pd
import numpy as np
from datetime import datetime, timedelta
import uvicorn
import os
import io
from dotenv import load_dotenv

from models.trade_scoring import TradeScoringEngine
from models.ai_explainer import AIExplainer
from services.data_processor import DataProcessor
from services.quiver_api import QuiverQuantAPI

load_dotenv()

app = FastAPI(title="Congressional Trading Dashboard API", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # Next.js dev server
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize services
scoring_engine = TradeScoringEngine()
ai_explainer = AIExplainer()
data_processor = DataProcessor()
quiver_api = QuiverQuantAPI()

# Pydantic models
class ScoringWeights(BaseModel):
    committee_alignment: float = 0.4
    politician_success_score: float = 0.4
    trade_size_signal: float = 0.2
    filing_speed: float = 0.0
    consensus_across_politicians: float = 0.0
    new_ticker_flag: float = 0.0
    sector_momentum: float = 0.0
    portfolio_overlap: float = 0.0
    trade_type_preference: float = 0.0
    chamber_party_weighting: float = 0.0

class TradeRequest(BaseModel):
    politician_name: str
    ticker: str
    company_name: str
    trade_type: str
    trade_size: float
    trade_date: str
    filing_date: str
    committees: List[str]
    chamber: str
    party: str
    state: str
    district: Optional[str] = None

class PoliticianResponse(BaseModel):
    id: str
    name: str
    party: str
    chamber: str
    state: str
    district: Optional[str] = None
    committees: List[str]

class TradeResponse(BaseModel):
    id: str
    politicianId: str
    politician: PoliticianResponse
    ticker: str
    companyName: str
    tradeType: str
    tradeSize: float
    tradeDate: str
    filingDate: str
    filingDelay: int
    committeeAlignment: float
    politicianSuccessScore: float
    tradeSizeSignal: float
    compositeScore: float
    aiExplanation: str
    performance30d: Optional[float] = None
    performance60d: Optional[float] = None
    performance90d: Optional[float] = None

@app.get("/")
async def root():
    return {"message": "Congressional Trading Dashboard API"}

@app.post("/upload-csv", response_model=List[TradeResponse])
async def upload_csv(file: UploadFile = File(...)):
    """Upload and process a Quiver Quant CSV file"""
    if not file.filename.endswith('.csv'):
        raise HTTPException(status_code=400, detail="File must be a CSV")
    
    try:
        # Read CSV content
        content = await file.read()
        df = pd.read_csv(io.StringIO(content.decode('utf-8')))
        
        # Process the data
        trades = data_processor.process_quiver_quant_data(df)
        
        # Score the trades
        scored_trades = []
        for trade in trades:
            score = scoring_engine.calculate_composite_score(trade)
            explanation = ai_explainer.generate_explanation(trade, score)
            
            scored_trade = TradeResponse(
                id=trade['id'],
                politician_id=trade['politician_id'],
                politician_name=trade['politician_name'],
                ticker=trade['ticker'],
                company_name=trade['company_name'],
                trade_type=trade['trade_type'],
                trade_size=trade['trade_size'],
                trade_date=trade['trade_date'].isoformat(),
                filing_date=trade['filing_date'].isoformat(),
                filing_delay=trade['filing_delay'],
                committees=trade['committees'],
                chamber=trade['chamber'],
                party=trade['party'],
                state=trade['state'],
                district=trade.get('district'),
                committee_alignment=score['committee_alignment'],
                politician_success_score=score['politician_success_score'],
                trade_size_signal=score['trade_size_signal'],
                composite_score=score['composite_score'],
                ai_explanation=explanation,
                performance_30d=trade.get('performance_30d'),
                performance_60d=trade.get('performance_60d'),
                performance_90d=trade.get('performance_90d'),
            )
            scored_trades.append(scored_trade)
        
        return scored_trades
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing file: {str(e)}")

@app.post("/score-trade")
async def score_trade(trade: TradeRequest, weights: ScoringWeights):
    """Score a single trade with custom weights"""
    try:
        # Convert to internal format
        trade_data = {
            'politician_name': trade.politician_name,
            'ticker': trade.ticker,
            'company_name': trade.company_name,
            'trade_type': trade.trade_type,
            'trade_size': trade.trade_size,
            'trade_date': datetime.fromisoformat(trade.trade_date),
            'filing_date': datetime.fromisoformat(trade.filing_date),
            'committees': trade.committees,
            'chamber': trade.chamber,
            'party': trade.party,
            'state': trade.state,
            'district': trade.district,
        }
        
        # Calculate scores
        score = scoring_engine.calculate_composite_score(trade_data, weights.dict())
        explanation = ai_explainer.generate_explanation(trade_data, score)
        
        return {
            'scores': score,
            'explanation': explanation
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error scoring trade: {str(e)}")

@app.get("/politician/{politician_id}/performance")
async def get_politician_performance(politician_id: str):
    """Get performance metrics for a specific politician"""
    try:
        performance = data_processor.get_politician_performance(politician_id)
        return performance
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching performance: {str(e)}")

@app.get("/quiver-trades", response_model=List[TradeResponse])
async def get_quiver_trades(limit: int = 100):
    """Fetch recent congressional trades from Quiver Quant API"""
    try:
        # Get raw trades from Quiver Quant
        raw_trades = quiver_api.get_congressional_trades(limit)
        
        if not raw_trades:
            return []
        
        # Score the trades
        scored_trades = []
        for trade in raw_trades:
            try:
                score = scoring_engine.calculate_composite_score(trade)
                explanation = ai_explainer.generate_explanation(trade, score)
                
                # Create politician object
                politician = PoliticianResponse(
                    id=trade['politician_id'],
                    name=trade['politician_name'],
                    party=trade['party'],
                    chamber=trade['chamber'],
                    state=trade['state'],
                    district=trade.get('district'),
                    committees=trade['committees']
                )
                
                scored_trade = TradeResponse(
                    id=trade['id'],
                    politicianId=trade['politician_id'],
                    politician=politician,
                    ticker=trade['ticker'],
                    companyName=trade['company_name'],
                    tradeType=trade['trade_type'],
                    tradeSize=trade['trade_size'],
                    tradeDate=trade['trade_date'].isoformat() if trade['trade_date'] else "",
                    filingDate=trade['filing_date'].isoformat() if trade['filing_date'] else "",
                    filingDelay=trade['filing_delay'],
                    committeeAlignment=score['committee_alignment'],
                    politicianSuccessScore=score['politician_success_score'],
                    tradeSizeSignal=score['trade_size_signal'],
                    compositeScore=score['composite_score'],
                    aiExplanation=explanation,
                    performance30d=trade.get('performance_30d'),
                    performance60d=trade.get('performance_60d'),
                    performance90d=trade.get('performance_90d'),
                )
                scored_trades.append(scored_trade)
            except Exception as e:
                print(f"Error scoring trade {trade.get('id', 'unknown')}: {e}")
                continue
        
        return scored_trades
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching Quiver Quant data: {str(e)}")

@app.get("/etf-holdings")
async def get_etf_holdings(etf_symbol: str = None, ticker: str = None):
    """Fetch ETF holdings data"""
    try:
        etf_holdings = quiver_api.get_etf_holdings(etf_symbol=etf_symbol, ticker=ticker)
        
        # Convert to camelCase format for frontend
        formatted_holdings = []
        for holding in etf_holdings:
            formatted_holding = {
                "etfSymbol": holding.get('etf_symbol', ''),
                "holdingName": holding.get('holding_name', ''),
                "holdingSymbol": holding.get('holding_symbol', ''),
                "percentageOfEtf": holding.get('percentage_of_etf', 0),
                "valueUsd": holding.get('value_usd', 0),
            }
            formatted_holdings.append(formatted_holding)
        
        return formatted_holdings
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching ETF holdings: {str(e)}")

@app.get("/politician/{politician_id}/profile")
async def get_politician_profile(politician_id: str):
    """Get detailed profile and holdings for a specific politician"""
    try:
        # Get politician's recent trades
        trades = quiver_api.get_politician_trades(politician_id, limit=50)
        
        # Get ETF holdings data (general holdings, not politician-specific)
        # This will show general ETF holdings which could be relevant for congressional trading analysis
        holdings = quiver_api.get_etf_holdings()
        
        # Extract politician info from trades if available
        politician_info = None
        if trades:
            first_trade = trades[0]
            politician_info = {
                "id": politician_id,
                "name": first_trade.get('politician_name', 'Unknown'),
                "party": first_trade.get('party', 'Unknown'),
                "chamber": first_trade.get('chamber', 'Unknown'),
                "state": first_trade.get('state', ''),
                "district": first_trade.get('district', ''),
                "committees": first_trade.get('committees', []),
            }
        
        # Convert trades to camelCase format
        formatted_trades = []
        for trade in trades:
            try:
                # Create politician object
                politician = PoliticianResponse(
                    id=trade['politician_id'],
                    name=trade['politician_name'],
                    party=trade['party'],
                    chamber=trade['chamber'],
                    state=trade['state'],
                    district=trade.get('district'),
                    committees=trade['committees']
                )
                
                # Create trade response
                trade_response = TradeResponse(
                    id=trade['id'],
                    politicianId=trade['politician_id'],
                    politician=politician,
                    ticker=trade['ticker'],
                    companyName=trade['company_name'],
                    tradeType=trade['trade_type'],
                    tradeSize=trade['trade_size'],
                    tradeDate=trade['trade_date'].isoformat() if trade['trade_date'] else "",
                    filingDate=trade['filing_date'].isoformat() if trade['filing_date'] else "",
                    filingDelay=trade['filing_delay'],
                    committeeAlignment=0.5,  # Default value
                    politicianSuccessScore=0.5,  # Default value
                    tradeSizeSignal=0.5,  # Default value
                    compositeScore=0.5,  # Default value
                    aiExplanation="Trade analysis not available",
                    performance30d=trade.get('performance_30d'),
                    performance60d=trade.get('performance_60d'),
                    performance90d=trade.get('performance_90d'),
                )
                formatted_trades.append(trade_response)
            except Exception as e:
                print(f"Error formatting trade {trade.get('id', 'unknown')}: {e}")
                continue
        
        return {
            "politician": politician_info,
            "trades": formatted_trades,
            "holdings": holdings
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching politician profile: {str(e)}")

@app.get("/health")
async def health_check():
    return {"status": "healthy", "timestamp": datetime.now().isoformat()}

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
 