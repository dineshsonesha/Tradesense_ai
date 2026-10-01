# TradeSense — AI & Technical Market Analyzer

An enterprise-grade, real-time cryptocurrency technical analysis terminal and quantitative signal scoring engine.

Built with **React**, **Tailwind CSS**, **TradingView Lightweight Charts**, **Node.js**, **Express.js**, **MongoDB / Mongoose**, and the **Binance API**.

---

## 🏛️ System Architecture

```
                         ┌──────────────────┐
                         │   Binance API    │
                         │ Market Data API  │
                         └────────┬─────────┘
                                  │
                            REST / WebSocket
                                  │
                                  ▼
┌──────────────┐        ┌──────────────────────┐
│              │        │      Node.js         │
│    React     │◄──────►│      Express         │
│   Frontend   │ REST   │                      │
│ (Lightweight │ WebSock│ ┌──────────────────┐ │
│   Charts)    │        │ │ Market Data      │ │
└──────┬───────┘        │ │ Service          │ │
       │                │ └────────┬─────────┘ │
       │                │          ▼            │
       │                │ ┌──────────────────┐ │
       │                │ │ Analysis Engine  │ │
       │                │ │ RSI / MACD / MA  │ │
       │                │ │ Volume / Trends  │ │
       │                │ └────────┬─────────┘ │
       │                │          ▼            │
       │                │ ┌──────────────────┐ │
       │                │ │ Signal Generator │ │
       │                │ │ 5-Factor Score   │ │
       │                │ │ BUY / SELL / WAIT│ │
       │                │ └────────┬─────────┘ │
       │                └──────────┼───────────┘
       │                           │
       │                           ▼
       │                   ┌───────────────┐
       └──────────────────►│   MongoDB     │
                           │ Users         │
                           │ Watchlists    │
                           │ Alerts        │
                           │ Signals       │
                           │ Settings      │
                           └───────────────┘
```

> **Design Principle**: Real-time candle ticks flow through Node.js in-memory buffers to WebSocket clients, preventing MongoDB bloat. MongoDB persists users, watchlists, alerts, signal snapshots, and settings.

---

## 🚀 Key Features

1. **Live TradingView Lightweight Candlestick Chart**
   - High-performance canvas-rendered candlestick series.
   - Dynamic MA(20) [Cyan] and MA(50) [Amber] overlays with instant toggle controls.
   - Volume histogram sub-pane.
   - Interactive crosshair with real-time OHLC tooltip.
   - Auto-resizing via `ResizeObserver`.

2. **Quantitative Technical Analysis Engine**
   - **Moving Averages**: MA20, MA50, MA200, EMA20, EMA50.
   - **RSI (14)**: Wilder's smoothed momentum with visual overbought (>=70) / oversold (<=30) meter.
   - **MACD (12, 26, 9)**: Fast/Slow EMA difference, 9-period signal line, histogram, and bullish/bearish crossover detection.
   - **Volume Analysis**: 20-period volume moving average ratio and expansion/contraction status.

3. **5-Factor Rule-Based Scoring Engine**
   - Condition 1: **Moving Average** (`Price >= MA50` -> +1)
   - Condition 2: **RSI Momentum** (`52 <= RSI <= 72` -> +1)
   - Condition 3: **MACD Histogram** (`Histogram > 0` or Bullish Crossover -> +1)
   - Condition 4: **Volume Expansion** (`Volume Ratio >= 1.05` -> +1)
   - Condition 5: **Trend Alignment** (`MA20 > MA50` or Strong Bullish -> +1)
   - Verdict:
     - **Score >= 4**: 🟢 **BUY SIGNAL** (Trend is Bullish)
     - **Score <= 1**: 🔴 **SELL SIGNAL** (Trend is Bearish)
     - **Score 2–3**: 🟡 **WAIT SIGNAL** (Consolidation / Neutral)

4. **Multi-Module Terminal**
   - **Dashboard**: Live ticker, interactive chart, indicator cards, signal breakdown, snapshot recorder.
   - **Watchlist**: Personal crypto pair tracking stored in MongoDB with live prices.
   - **Alerts**: Price above/below and indicator-triggered notifications.
   - **Signal History**: Persistent database log of generated scores and indicator snapshots.
   - **Settings**: Terminal defaults (timeframe, asset), risk tolerance, Telegram & Email alert channels.
   - **JWT Authentication**: User registration with auto-seeded watchlist and session persistence.

---

## 📦 Project Structure

```
Al_Market_Anaylzer/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js                 # MongoDB connection
│   │   ├── controllers/
│   │   │   ├── authController.js     # Register, Login, Profile
│   │   │   ├── marketController.js   # Tickers, Candlesticks, Market Config
│   │   │   ├── signalController.js   # Signal generation, History, Snapshots
│   │   │   ├── watchlistController.js# User Watchlist CRUD with live prices
│   │   │   ├── alertController.js    # Alert management & notification logs
│   │   │   └── settingController.js  # User preferences & channels
│   │   ├── middleware/
│   │   │   └── authMiddleware.js     # JWT verification
│   │   ├── models/
│   │   │   ├── User.js               # User accounts with bcrypt hashing
│   │   │   ├── Watchlist.js          # User favorite trading pairs
│   │   │   ├── Alert.js              # Price & indicator alert rules
│   │   │   ├── Signal.js             # Historical signal snapshots
│   │   │   └── Setting.js            # User dashboard & alert settings
│   │   ├── routes/                   # Express API routers
│   │   ├── services/
│   │   │   ├── binanceService.js     # Binance REST & in-memory caching
│   │   │   ├── indicatorService.js   # Technical calculations wrapper
│   │   │   ├── signalService.js      # 5-factor scoring engine
│   │   │   └── notificationService.js# Alert evaluation & dispatch
│   │   ├── utils/
│   │   │   └── calculations.js       # Mathematical TA formulas
│   │   ├── websocket/
│   │   │   └── marketSocket.js       # Socket.io real-time broadcast engine
│   │   └── server.js                 # Express server & WebSocket initialization
│   ├── .env
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx            # Top navigation & live ticker bar
│   │   │   ├── AssetSelector.jsx     # Dropdown crypto asset switcher
│   │   │   ├── TimeframeSelector.jsx # 1m, 5m, 15m, 1h, 4h, 1d tabs
│   │   │   ├── PriceCard.jsx         # Current price, 24h change, signal preview
│   │   │   ├── TradingChart.jsx      # TradingView Lightweight Charts
│   │   │   ├── IndicatorCard.jsx     # MA, RSI, MACD, Volume cards
│   │   │   ├── SignalCard.jsx        # BUY/SELL/WAIT score & checklist
│   │   │   ├── NotificationModal.jsx # Dropdown alerts notification drawer
│   │   │   └── AuthModal.jsx         # Login & Register modal with demo autofill
│   │   ├── context/
│   │   │   ├── AuthContext.jsx       # User authentication state
│   │   │   └── MarketContext.jsx     # Active pair, candles, live stream
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Watchlist.jsx
│   │   │   ├── Alerts.jsx
│   │   │   ├── History.jsx
│   │   │   └── Settings.jsx
│   │   ├── services/
│   │   │   ├── api.js                # Axios REST client with JWT interceptor
│   │   │   └── websocket.js          # Socket.io real-time client
│   │   ├── App.jsx
│   │   ├── index.css                 # Tailwind + trading terminal aesthetic
│   │   └── main.jsx
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── package.json
└── README.md
```

---

## 🛠️ Quick Start

### 1. Prerequisites
- **Node.js**: v18+ (tested on Node v24)
- **MongoDB**: Running locally at `mongodb://127.0.0.1:27017` or MongoDB Atlas URI

### 2. Start the Backend Server
```bash
cd backend
npm install
npm start
```
*Server starts at `http://localhost:5000` with WebSocket support.*

### 3. Start the Frontend Application
```bash
cd frontend
npm install
npm run dev
```
*Open `http://localhost:5173` in your browser.*

---

## 📡 REST API Reference

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Backend and engine health check |
| `POST` | `/api/auth/register` | Register new user account |
| `POST` | `/api/auth/login` | Login and obtain JWT token |
| `GET` | `/api/auth/me` | Fetch authenticated user profile |
| `GET` | `/api/market/tickers` | 24-hour statistics for supported assets |
| `GET` | `/api/market/:symbol/candles` | Candlesticks + Indicators + Active Signal |
| `GET` | `/api/signals/:symbol` | Real-time 5-factor signal evaluation |
| `POST` | `/api/signals/save` | Record a signal snapshot to MongoDB |
| `GET` | `/api/signals/history/:symbol` | Fetch historical signals from MongoDB |
| `GET` | `/api/watchlist` | Fetch authenticated user's watchlist |
| `POST` | `/api/watchlist` | Add pair to user's watchlist |
| `DELETE`| `/api/watchlist/:id` | Remove pair from watchlist |
| `GET` | `/api/alerts` | Get user configured price/indicator alerts |
| `POST` | `/api/alerts` | Create new alert threshold |
| `PUT` | `/api/alerts/:id` | Toggle active status or edit alert |
| `DELETE`| `/api/alerts/:id` | Delete alert |
| `GET` | `/api/settings` | Get user terminal defaults & notification settings |
| `PUT` | `/api/settings` | Update user settings |
#   T r a d e s e n s e _ a i  
 