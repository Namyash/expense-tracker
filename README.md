# Finance Transaction SMS Extractor

Automatically captures bank SMS on Android, extracts transaction data (amount, type, bank) using Regex + AI, and displays them in a web dashboard.

## Architecture

```
Android (SMS Listener)
  ↓ POST /api/extract
Backend (Express + SQLite)
  Regex Parser → Validator → Dedup → Store
  LLM Fallback (Groq) if regex fails
  ↓ GET /api/transactions
Frontend (React Dashboard)
```

## Quick Start

### 1. Backend + Frontend (Docker Compose)

```bash
# Clone and setup
cp .env.example .env
# Edit .env and add your GROQ_API_KEY

# Start everything
docker-compose up --build
```

- Backend API: http://localhost:3000
- Frontend dashboard: http://localhost:3001

### 2. Backend (Manual / Development)

```bash
cd backend
cp .env.example .env   # add GROQ_API_KEY
npm install
npm run dev
```

### 3. Frontend (Manual / Development)

```bash
cd frontend
npm install
npm run dev
# → http://localhost:3001
```

### 4. Android App

1. Open `android-app/` in Android Studio
2. Edit `app/build.gradle` → `SERVER_URL` → set to your backend IP:
   ```
   buildConfigField "String", "SERVER_URL", "\"http://YOUR_COMPUTER_IP:3000\""
   ```
3. Build & install on your Android device (API 26+)
4. Grant SMS permission when prompted
5. Receive any bank SMS → it will appear in the dashboard automatically

## API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/extract` | Submit raw SMS for extraction |
| GET | `/api/transactions` | List transactions (paginated, filterable) |
| GET | `/api/transactions/:id` | Get single transaction |
| PATCH | `/api/transactions/:id/status` | Update status (reviewed) |
| GET | `/api/failed-sms` | List quarantined SMS |
| GET | `/health` | Health check |

### POST /api/extract

```json
{
  "raw_sms": "Dear Customer, Rs.5,000 debited from HDFC Bank A/c XX1234...",
  "sender": "HDFCBK",
  "timestamp": "2026-04-05T10:30:00Z"
}
```

Response (201 Created):
```json
{
  "success": true,
  "transactionId": "uuid",
  "extracted": {
    "amount": 500000,
    "amountRupees": 5000.00,
    "transactionType": "debit",
    "bankName": "HDFC",
    "extractionMethod": "regex",
    "confidenceScore": 0.98
  }
}
```

## Supported Banks

HDFC, Axis, SBI, ICICI, Kotak, Yes Bank, IDBI, IndusInd, PNB, Bank of India

## Getting a Groq API Key (Free)

1. Go to https://console.groq.com
2. Sign up (free)
3. Create an API key
4. Add to `.env`: `GROQ_API_KEY=gsk_...`

The LLM fallback is only used when regex fails (~20% of SMS). Groq free tier is sufficient for personal use.

## Project Structure

```
├── backend/
│   ├── src/
│   │   ├── db/          # SQLite schema, DAOs
│   │   ├── routes/      # Express route handlers
│   │   └── services/    # Parser, validator, dedup, pipeline
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── components/  # React UI components
│   │   ├── hooks/       # Data fetching hooks
│   │   └── services/    # API client
│   └── Dockerfile
├── android-app/         # Kotlin Android app
│   └── app/src/main/
│       ├── receiver/    # BroadcastReceiver (SMS detection)
│       ├── service/     # WorkManager upload worker
│       ├── db/          # Room DB (offline queue)
│       └── ui/          # MainActivity
└── docker-compose.yml
```
