# Kryptopoly Card Generator MVP

Tento balíček obsahuje:
- `web/` — Next.js admin UI pro Vercel
- `server/` — Express server + generátor + renderer pro Railway
- `assets/` — mapy kontinentů a ikony typů

## Co dělá MVP

- načte 48 karet z `server/src/data/cards.json`
- generuje **1 kartu = 1 artwork call**
- AI generuje jen středový obrázek
- finální layout karty skládá renderer deterministicky
- umí:
  - Generate one
  - Generate batch
  - Generate all 48
  - zobrazit hotové PNG

## Proč je to správná architektura

Prompt-only přístup se rozpadá při více kartách najednou. Tady je layout zamknutý v kódu:
- typ = fixní barva
- typ = fixní ikona
- kontinent = fixní mapa
- pořadí batchů = fixní podle datasetu

## Lokální spuštění

### 1. Server

```bash
cd server
cp .env.example .env
npm install
npm run dev
```

Doplň `OPENAI_API_KEY` do `.env`.

### 2. Web

```bash
cd web
cp .env.example .env.local
npm install
npm run dev
```

Do `.env.local` nastav:

```env
NEXT_PUBLIC_SERVER_URL=http://localhost:8080
```

## Nasazení — mechanicky

### A. GitHub

1. Rozbal ZIP.
2. Vytvoř nový repozitář.
3. Nahraj celý obsah tak, aby root obsahoval složky `web`, `server`, `assets`, `README.md`.

### B. Railway — server

1. V Railway klikni **New Project**.
2. Vyber **Deploy from GitHub repo**.
3. Vyber tento repozitář.
4. Jako **Root Directory** nastav `server`.
5. Přidej environment variables:
   - `PORT=8080`
   - `WEB_ORIGIN=https://TVUJ-VERCEL-DOMAIN.vercel.app`
   - `OPENAI_API_KEY=...`
   - `OPENAI_IMAGE_MODEL=gpt-image-1`
6. Deploy.
7. Otevři URL Railway služby a zkontroluj `/health`.

### C. Vercel — web

1. V Vercelu klikni **Add New Project**.
2. Importuj stejný GitHub repozitář.
3. Jako **Root Directory** nastav `web`.
4. Přidej environment variable:
   - `NEXT_PUBLIC_SERVER_URL=https://TVUJ-RAILWAY-SERVER.up.railway.app`
5. Deploy.
6. Otevři Vercel URL.

### D. Propojení

1. Vrať se do Railway.
2. Uprav `WEB_ORIGIN` na finální Vercel URL.
3. Redeploy server.

## První spuštění v produkci

1. Otevři admin UI na Vercelu.
2. Klikni **Generate Batch 1**.
3. Počkej, až se job přepne na `done`.
4. Dole se zobrazí PNG karty.

## Co změnit při další iteraci

### Změna dat karet
Soubor:
- `server/src/data/cards.json`

### Změna prompt logiky
Soubor:
- `server/src/services/prompt.service.ts`

### Změna layoutu karty
Soubor:
- `server/src/lib/renderer.ts`

### Změna ikon a map
Složky:
- `assets/icons/`
- `assets/continents/`

## Důležité omezení MVP

- výstupy se ukládají na lokální storage serveru
- na Railway je pro produkci lepší časem přidat object storage (např. S3 / Cloudflare R2)
- job queue je jednoduchá file/database-like MVP vrstva, ne enterprise queue

## Doporučený další krok

Jakmile MVP poběží, přidej:
- object storage pro PNG
- ZIP export celé sady
- tiskové archy 63x88 mm + bleed
- přegenerování jen jedné karty přímo z UI
