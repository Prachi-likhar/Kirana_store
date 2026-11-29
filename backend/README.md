# SME Voice Assistant & Business Management Backend

Multi-vertical Node.js 20 LTS + Express + PostgreSQL 16 API powering web and mobile clients for Indian SMEs (Kirana, Pharmacy, Retail, Wholesale, Apparel, Hardware, Services).

## Quick Start Checklist

1. **Configure environment**:
   ```bash
   cp .env.example .env
   ```
2. **Boot PostgreSQL & API**:
   ```bash
   docker compose up -d --build
   ```
   *(Optional local Whisper STT)*: `docker compose --profile whisper up -d`
3. **Run migrations**:
   ```bash
   docker compose exec api npm run migrate
   ```
4. **Seed sample data**:
   ```bash
   npm run seed
   ```
5. **Run tests & lint**:
   ```bash
   npm test
   npm run lint
   ```
6. **Verify health**:
   ```bash
   curl http://localhost:4000/api/v1/health
   ```
