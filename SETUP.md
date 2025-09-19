# Congressional Trading Dashboard - Setup Guide

This guide will help you set up the Congressional Trading Dashboard with all features including authentication, paper trading, and real-time data.

## Prerequisites

- Node.js 18+ 
- Python 3.8+
- Firebase account (for authentication)
- OpenAI API key (optional, for AI explanations)

## Quick Start

1. **Clone and install dependencies:**
   ```bash
   git clone <repository-url>
   cd Congressional-Trading-Dashboard
   npm install
   cd backend && pip install -r requirements.txt && cd ..
   ```

2. **Run the application:**
   ```bash
   ./start.sh
   ```

3. **Access the app:**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8000

## Detailed Setup

### 1. Firebase Authentication Setup

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project or select existing
3. Go to Project Settings > General > Your apps
4. Add a web app and copy the configuration
5. Create `.env.local` file in the root directory:
   ```env
   NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
   NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
   NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
   ```
6. Enable Authentication:
   - Go to Authentication > Sign-in method
   - Enable Email/Password and Google sign-in
7. Enable Firestore:
   - Go to Firestore Database > Create database
   - Start in test mode

### 2. OpenAI Setup (Optional)

1. Get API key from [OpenAI](https://platform.openai.com/api-keys)
2. Add to `.env.local`:
   ```env
   NEXT_PUBLIC_OPENAI_API_KEY=your_openai_api_key
   ```

### 3. Backend Setup

1. Create `.env` file in `backend/` directory:
   ```env
   OPENAI_API_KEY=your_openai_api_key
   ```

2. Start backend server:
   ```bash
   cd backend
   python main.py
   ```

### 4. Frontend Setup

1. Start frontend server:
   ```bash
   npm run dev
   ```

## Features Overview

### 🔐 Authentication
- Email/password sign-up and sign-in
- Google OAuth integration
- User preferences and portfolio persistence
- Secure data storage with Firebase

### 📊 Paper Trading
- Create multiple paper trading portfolios
- Add trades manually or copy from politicians
- Real-time portfolio performance tracking
- Holdings management and P&L calculation
- Performance metrics (CAGR, Sharpe ratio, win rate)

### 📈 Real-Time Data
- Live stock price updates
- Market data integration
- Performance tracking for congressional trades
- Automatic trade performance calculation

### 🤖 AI Features
- GPT-powered trade explanations
- Intelligent scoring system
- User-customizable scoring weights
- Context-aware analysis

### 🎨 Modern UI
- Dark theme with purple accents
- Responsive design
- Interactive data tables
- Real-time updates
- Smooth animations

## Usage

### Uploading Data
1. Click "Upload Data" in the header
2. Upload a CSV file exported from Quiver Quant
3. The system will automatically parse and score trades

### Paper Trading
1. Go to the "Paper Trading" tab
2. Create a new portfolio with initial balance
3. Add trades manually or copy from politicians
4. Track performance in real-time

### Real-Time Data
1. Go to the "Market Data" tab
2. View live prices for all traded tickers
3. Monitor market changes and performance

### Authentication
1. Click "Sign In" to create an account
2. Use email/password or Google sign-in
3. Your preferences and portfolios will be saved

## Data Format

The application expects CSV files with these columns:
- Politician, Ticker, Company, Transaction, Amount
- Date, Filing Date, Committee, Chamber, Party
- State, District

## Troubleshooting

### Common Issues

1. **Firebase connection errors:**
   - Check your `.env.local` file has correct Firebase config
   - Ensure Firebase project has Authentication and Firestore enabled

2. **Backend not starting:**
   - Check Python version (3.8+ required)
   - Install dependencies: `pip install -r requirements.txt`
   - Check port 8000 is available

3. **Frontend build errors:**
   - Clear Next.js cache: `rm -rf .next`
   - Reinstall dependencies: `rm -rf node_modules && npm install`

4. **Real-time data not updating:**
   - Check browser console for errors
   - Ensure backend is running on port 8000

### Performance Tips

1. **Large datasets:**
   - Use filters to limit displayed trades
   - Consider pagination for very large datasets

2. **Real-time updates:**
   - Real-time data updates every 30 seconds
   - Disable real-time updates if not needed

3. **Paper trading:**
   - Portfolios are stored in localStorage by default
   - For production, implement proper database storage

## Development

### Project Structure
```
├── app/                    # Next.js app directory
│   ├── components/         # React components
│   ├── lib/               # Utility libraries
│   ├── types/             # TypeScript types
│   └── config/            # Configuration files
├── backend/               # Python FastAPI backend
│   ├── models/            # ML models and scoring
│   ├── services/          # Business logic
│   └── main.py            # FastAPI app
└── public/                # Static assets
```

### Adding New Features

1. **New scoring factors:**
   - Add to `ScoringWeights` type
   - Implement in `TradeScoringEngine`
   - Update UI in `ScoringWeights` component

2. **New data sources:**
   - Extend `DataProcessor` class
   - Add new CSV format support
   - Update type definitions

3. **New UI components:**
   - Follow existing component patterns
   - Use Tailwind CSS for styling
   - Maintain dark theme consistency

## Production Deployment

### Frontend (Vercel/Netlify)
1. Connect your GitHub repository
2. Set environment variables
3. Deploy automatically on push

### Backend (Railway/Heroku)
1. Create `Procfile` with: `web: python main.py`
2. Set environment variables
3. Deploy from GitHub

### Database (Firebase/PostgreSQL)
1. Set up production database
2. Update connection strings
3. Run migrations if needed

## Support

For issues and questions:
1. Check this setup guide
2. Review the README.md
3. Check GitHub issues
4. Create a new issue with detailed description

## License

This project is licensed under the MIT License - see the LICENSE file for details.
