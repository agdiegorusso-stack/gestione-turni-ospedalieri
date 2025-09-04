# 🏥 Sistema Gestione Turni Ospedalieri

Sistema completo per la gestione dei turni del personale ospedaliero con frontend React e backend Node.js/Express.

## 📋 Requisiti

- **Node.js** 16+ 
- **npm** o **yarn**
- **TypeScript** (installato automaticamente)

## 🚀 Avvio Rapido

### 1. Backend (API Server)

```bash
# Navigare nella cartella backend
cd backend

# Installare dipendenze (solo la prima volta)
npm install

# Avviare in modalità sviluppo (auto-reload)
npm run dev

# Oppure compilare e avviare in produzione
npm run build
npm start
```

**Il backend sarà disponibile su:** http://localhost:3001

### 2. Frontend (React App)

```bash
# Dalla cartella principale del progetto
# Installare dipendenze (solo la prima volta)
npm install

# Avviare il frontend in modalità sviluppo
npm run dev

# Compilare per produzione
npm run build
```

**Il frontend sarà disponibile su:** http://localhost:3000

## 🔧 Comandi Utili

### Backend Commands

```bash
cd backend

# Sviluppo con auto-reload
npm run dev

# Compilazione TypeScript
npm run build

# Avvio produzione (dopo build)
npm start

# Controllare errori TypeScript
npx tsc --noEmit

# Test API con curl
curl http://localhost:3001/api/staff
curl http://localhost:3001/health
```

### Frontend Commands

```bash
# Sviluppo
npm run dev

# Build produzione
npm run build

# Preview build
npm run preview

# Lint codice
npm run lint

# Type check
npx tsc --noEmit
```

## 🌐 API Endpoints

**Base URL:** http://localhost:3001/api

### Autenticazione
- `POST /login` - Login utente
- `POST /change-password` - Cambia password

### Staff
- `GET /staff` - Lista tutto lo staff
- `PUT /staff/:id` - Aggiorna membro staff

### Teams
- `GET /teams` - Lista team
- `POST /teams` - Crea team
- `PUT /teams/:id` - Aggiorna team  
- `DELETE /teams/:id` - Elimina team

### Turni Programmati
- `GET /scheduled-shifts` - Lista turni programmati
- `POST /scheduled-shifts` - Crea turno
- `PUT /scheduled-shifts/:id` - Aggiorna turno
- `DELETE /scheduled-shifts/:id` - Elimina turno

### Definizioni Turni
- `GET /shift-definitions` - Lista definizioni turni
- `POST /shift-definitions` - Crea definizione
- `PUT /shift-definitions/:code` - Aggiorna definizione
- `DELETE /shift-definitions/:code` - Elimina definizione

### Assenze
- `GET /absences` - Lista assenze
- `POST /absences` - Crea assenza

### Gestione Programmazione
- `POST /schedule/import` - Importa programmazione
- `POST /schedule/overwrite` - Sovrascrivi programmazione
- `GET /schedule/export` - Esporta programmazione

## 🔒 Credenziali di Test

Usa queste credenziali per testare il login:

| ID Staff | Password | Nome | Ruolo |
|----------|----------|------|-------|
| 1 | password123 | Bevilacqua Monica | Caposala |
| 2 | password123 | Vaccaro Pietro | Caposala |
| 4 | password123 | Bobo Alessandro | Infermiere |

## 🧪 Test API con curl

### Login
```bash
curl -X POST http://localhost:3001/api/login \
  -H "Content-Type: application/json" \
  -d '{"staffId": "1", "password": "password123"}'
```

### Crea turno programmato
```bash
curl -X POST http://localhost:3001/api/scheduled-shifts \
  -H "Content-Type: application/json" \
  -d '{"staffId": "1", "date": "2025-09-04", "shiftCode": "Md"}'
```

### Aggiorna staff
```bash
curl -X PUT http://localhost:3001/api/staff/1 \
  -H "Content-Type: application/json" \
  -d '{"email": "nuovo@email.it", "phone": "3331234567"}'
```

## 📁 Struttura Progetto

```
gestione-turni-ospedalieri/
├── backend/                 # Server API Node.js
│   ├── src/
│   │   ├── data/           # Mock data
│   │   ├── middleware/     # Express middleware
│   │   ├── routes/         # API routes
│   │   ├── types.ts        # Tipi TypeScript
│   │   └── server.ts       # Server principale
│   ├── package.json
│   └── tsconfig.json
├── components/             # Componenti React
├── hooks/                  # Custom hooks
├── services/              # API services
├── utils/                 # Utilities
├── constants/             # Costanti
├── App.tsx               # App principale
├── index.tsx            # Entry point
├── package.json
└── vite.config.ts
```

## 🛠️ Sviluppo

### 1. Avvio ambiente sviluppo completo

**Terminale 1 (Backend):**
```bash
cd backend
npm run dev
```

**Terminale 2 (Frontend):**  
```bash
npm run dev
```

### 2. Verifica stato servizi

```bash
# Health check backend
curl http://localhost:3001/health

# Verifica frontend
curl http://localhost:3000
```

## 🐛 Troubleshooting

### Backend non si avvia
```bash
# Controllare se porta 3001 è libera
netstat -an | findstr 3001

# Reinstallare dipendenze
cd backend
rm -rf node_modules
npm install
npm run dev
```

### Frontend non si connette al backend
- Verificare che il backend sia attivo su http://localhost:3001
- Controllare CORS settings nel backend
- Verificare configurazione Vite proxy

### Errori TypeScript
```bash
# Backend
cd backend && npx tsc --noEmit

# Frontend  
npx tsc --noEmit
```

## 📈 Monitoraggio

### Log Backend
I log sono visibili nel terminale dove è stato avviato `npm run dev`:
- Request logging automatico
- Error logging dettagliato
- Health check endpoint: http://localhost:3001/health

### Performance
- Rate limiting: 200 richieste per 15 minuti
- Request logging con timestamp
- CORS configurato per sviluppo locale

## 📝 Note

- **Dati Mock**: Il sistema usa dati mock in memoria che si resettano ad ogni riavvio
- **Password**: Tutte le password di test sono `password123`  
- **HTTPS**: Non configurato per sviluppo locale
- **Database**: Non implementato - usa storage in-memory per semplicità

---

## 🔧 Comandi Rapidi di Riferimento

```bash
# Avvio completo sviluppo
cd backend && npm run dev &
npm run dev

# Test API veloce
curl http://localhost:3001/api/staff | head -20

# Check logs backend
tail -f backend/logs/* # se hai configurato file logging

# Build produzione
cd backend && npm run build
npm run build
```

**Buon sviluppo! 🚀**
