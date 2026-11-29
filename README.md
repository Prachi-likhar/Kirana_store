# Vyapar Voice — Multi-Vertical SME Voice Assistant & Business Manager

A voice-first mobile & web platform for small and medium businesses across all verticals (**Kirana/Grocery**, **Pharmacy**, **General Retail**, **Wholesale**, **Apparel**, **Electronics**, **Hardware**, **Services**) with Hindi/Hinglish + 6 regional Indian languages.

## Packages

| Package | Stack | Path |
| :--- | :--- | :--- |
| **Backend API** | Node.js 20 LTS, Express 4, PostgreSQL 16, Knex, Zod, `@anthropic-ai/sdk`, Sarvam/Whisper STT | [`backend/`](./backend) |
| **Web PWA** | React 18, TypeScript, Vite, Tailwind CSS, TanStack Query, Recharts, `react-i18next` | [`frontend/web/`](./frontend/web) |
| **Android Mobile App** | Expo, React Native, TypeScript, Expo Router, `expo-audio`, `expo-speech`, `expo-secure-store` | [`frontend/app/`](./frontend/app) |

## Quick Start

1. **Backend**:
   ```bash
   cd backend
   cp .env.example .env
   docker compose up -d --build
   npm test
   ```
2. **Web PWA**:
   ```bash
   cd frontend/web
   cp .env.example .env
   npm install && npm run dev
   ```
3. **Android App**:
   ```bash
   cd frontend/app
   cp .env.example .env
   npm install && npx expo start --android
   ```
