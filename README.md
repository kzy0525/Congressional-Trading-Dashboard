# Congressional Trading Dashboard

A modern web application for analyzing and tracking congressional stock trades with AI-powered insights and paper trading capabilities.

## Features

- **Data Ingestion**: Upload Quiver Quant CSV exports with real-time processing
- **Intelligent Scoring**: User-adjustable scoring model with 10+ factors
- **AI Explanations**: GPT-powered explanations for each trade with context awareness
- **Interactive Dashboard**: Ranked alerts with advanced filtering and sorting
- **Politician Profiles**: Detailed performance metrics and trading history
- **Paper Trading**: Full portfolio simulation with real-time performance tracking
- **User Authentication**: Firebase-powered sign-in with data persistence
- **Real-Time Data**: Live stock prices and market data integration
- **Dark Theme**: Modern UI with purple accents and smooth animations

## Tech Stack

### Frontend
- **Next.js 14** - React framework with App Router
- **TypeScript** - Type safety
- **Tailwind CSS** - Utility-first styling
- **Firebase** - Authentication and data persistence
- **Lucide React** - Icon library
- **Recharts** - Data visualization

### Backend
- **FastAPI** - Python web framework
- **Pandas** - Data processing
- **Scikit-learn** - Machine learning for scoring
- **OpenAI API** - AI explanations
- **NumPy** - Numerical computing
- **Real-time Data** - Live market data integration

## Getting Started

### Prerequisites
- Node.js 18+ 
- Python 3.8+
- Firebase account (for authentication)
- OpenAI API key (optional, for AI explanations)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd Congressional-Trading-Dashboard
   ```

2. **Install frontend dependencies**
   ```bash
   npm install
   ```

3. **Install backend dependencies**
   ```bash
   cd backend
   pip install -r requirements.txt
   ```

4. **Set up environment variables**
   ```bash
   # Create .env.local file in root directory
   cp .env.local.example .env.local
   # Edit .env.local with your Firebase and OpenAI credentials
   
   # Create .env file in backend directory
   echo "OPENAI_API_KEY=your_openai_api_key_here" > backend/.env
   ```

5. **Start the development servers**

   **Backend (Terminal 1):**
   ```bash
   cd backend
   python main.py
   ```

   **Frontend (Terminal 2):**
   ```bash
   npm run dev
   ```

6. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## Usage

### Uploading Data
1. Click "Upload Data" in the header
2. Upload a CSV file exported from Quiver Quant
3. The system will automatically parse and score the trades

### Adjusting Scoring Weights
1. Use the scoring weights panel to customize how trades are scored
2. Adjust sliders for different factors (committee alignment, politician success, etc.)
3. Weights are automatically normalized to sum to 100%

### Filtering Trades
- Use the filters panel to narrow down results
- Filter by sector, chamber, party, date range, and score threshold
- Click on individual trades to see detailed AI explanations

### Paper Trading
- Create simulated portfolios based on congressional trades
- Track performance against benchmarks
- Test different strategies without real money

## Data Format

The application expects CSV files with the following columns:
- Politician
- Ticker
- Company
- Transaction
- Amount
- Date
- Filing Date
- Committee
- Chamber
- Party
- State
- District

## Scoring Model

The composite score is calculated using weighted factors:

### Default Weights
- **Committee Alignment (40%)**: How well the trade aligns with politician's committee assignments
- **Politician Success Score (40%)**: Historical trading performance
- **Trade Size Signal (20%)**: Significance based on dollar amount

### Additional Factors (User-Adjustable)
- Filing Speed
- Consensus Across Politicians
- New Ticker Flag
- Sector Momentum
- Portfolio Overlap
- Trade Type Preference
- Chamber/Party Weighting

## API Endpoints

- `POST /upload-csv` - Upload and process CSV data
- `POST /score-trade` - Score a single trade with custom weights
- `GET /politician/{id}/performance` - Get politician performance metrics
- `GET /health` - Health check

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Disclaimer

This application is for educational and research purposes only. It does not provide financial advice or guarantee investment returns. Always do your own research before making investment decisions.

## Roadmap

### Phase 1 (MVP) - Current
- [x] CSV upload and parsing
- [x] Basic scoring engine
- [x] AI explanations
- [x] Dashboard UI
- [x] Dark theme

### Phase 2 (6 months)
- [ ] User authentication
- [ ] Politician profile pages
- [ ] Paper trading portfolios
- [ ] Advanced filtering
- [ ] Performance analytics

### Phase 3 (12 months)
- [ ] Real-time data integration
- [ ] Mobile app
- [ ] Social features
- [ ] Premium tier
- [ ] Advanced AI features
