# StreetSense AI

AI-powered civic issue reporting and management platform.

## Quick Start

### Backend
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

### Frontend
```bash
cd frontend
npm install --legacy-peer-deps
npm run dev
```

App runs at: http://localhost:5173  
API runs at: http://localhost:8000

## Roles
- 👤 Citizen (`user`) → /dashboard
- 🏢 Worker (`admin`) → /admin  
- 👑 Officer (`super_admin`) → /super-admin

## Requirements
- MongoDB running locally on port 27017
- Python 3.9+
- Node.js 18+
