# 🏥 Guida Sviluppo e Deploy - Sistema Gestione Turni Ospedalieri

## 🌐 **URLs Sistema Online**

- **🎯 App Principale:** https://7b60f0d7.gestione-turni-ospedalieri.pages.dev
- **🔌 API Backend:** https://gestione-turni-ospedalieri.agdiegorusso.workers.dev/api
- **💾 Database:** Cloudflare D1 (sempre persistente)

## 🛠️ **Setup Sviluppo Locale**

### **Opzione 1: Frontend Locale + Backend Online (Raccomandato)**

```bash
# Configura per usare API online
echo "VITE_API_BASE_URL=https://gestione-turni-ospedalieri.agdiegorusso.workers.dev/api" > .env

# Avvia sviluppo locale del frontend
npm run dev
```

**Vantaggi:**
- ✅ Dati persistenti sempre disponibili
- ✅ Non devi gestire database locale
- ✅ Sviluppo rapido del frontend
- ✅ Testa contro API di produzione

**Il frontend sarà su:** `http://localhost:5173`

---

### **Opzione 2: Tutto Locale per Sviluppo Completo**

```bash
# 1. Avvia backend locale (terminale 1)
cd cloudflare
wrangler dev

# 2. Configura frontend per API locale (terminale 2)
echo "VITE_API_BASE_URL=http://localhost:8787/api" > .env

# 3. Avvia frontend locale
npm run dev
```

**Vantaggi:**
- ✅ Puoi modificare anche il backend
- ✅ Debug completo di tutto il sistema
- ✅ Test con database locale (non intacca produzione)

---

## 🚀 **Workflow Sviluppo → Deploy**

### **Step 1: Sviluppa e Testa Localmente**

```bash
# Avvia sviluppo
npm run dev

# Il frontend sarà disponibile su:
# http://localhost:5173
```

### **Step 2: Testa le Modifiche**
- Apri `http://localhost:5173`
- Testa funzionalità modificate
- Controlla console browser per errori
- Verifica API calls nella tab Network

### **Step 3: Build e Deploy**

#### **Deploy Solo Frontend (modifiche UI/UX):**
```bash
# Build per produzione
npm run build

# Deploy a Cloudflare Pages
wrangler pages deploy dist --project-name=gestione-turni-ospedalieri
```

#### **Deploy Backend (modifiche API/Database):**
```bash
# Vai nella cartella cloudflare
cd cloudflare

# Deploy Worker aggiornato
wrangler deploy --env=""
```

#### **Aggiornamenti Database:**
```bash
# Solo se hai modifiche al database schema/dati
cd cloudflare

# Per database remoto (ATTENZIONE: modifica produzione!)
wrangler d1 execute gestione-turni-ospedalieri-db --remote --file database/schema.sql
wrangler d1 execute gestione-turni-ospedalieri-db --remote --file database/seed.sql
```

---

## 🔧 **Comandi Utili per Sviluppo**

### **Frontend:**
```bash
npm run dev          # Sviluppo locale
npm run build        # Build produzione
npm run preview      # Anteprima build locale
```

### **Backend/Database:**
```bash
# Sviluppo Worker locale
wrangler dev

# Gestione database locale
wrangler d1 execute gestione-turni-ospedalieri-db --file database/schema.sql

# Gestione database remoto (PRODUZIONE)
wrangler d1 execute gestione-turni-ospedalieri-db --remote --file database/schema.sql

# Visualizza lista database
wrangler d1 list
```

### **Deploy:**
```bash
# Deploy frontend
wrangler pages deploy dist --project-name=gestione-turni-ospedalieri

# Deploy backend
cd cloudflare && wrangler deploy --env=""
```

---

## 🐛 **Debug e Troubleshooting**

### **Errori Comuni e Soluzioni:**

#### **1. CORS Errors**
```bash
# Verifica CORS_ORIGIN in cloudflare/wrangler.toml
# Deve corrispondere al dominio del frontend deployato
```

#### **2. API Non Risponde**
```bash
# Testa API direttamente
curl https://gestione-turni-ospedalieri.agdiegorusso.workers.dev/api/health

# Controlla logs Worker
wrangler tail
```

#### **3. Frontend Non Carica**
```bash
# Verifica .env file
cat .env

# Controlla build
npm run build
npm run preview
```

### **Monitoring e Logs:**

```bash
# Logs Worker in tempo reale
wrangler tail

# Logs database
wrangler d1 execute gestione-turni-ospedalieri-db --remote --command="SELECT * FROM staff LIMIT 5"
```

---

## 📝 **Modifiche Tipiche e Dove Farle**

### **Frontend (UI/UX):**
- **Componenti React:** `/components/`
- **Pagine:** `App.tsx`, `/components/`
- **Stili:** File `.tsx` (Tailwind CSS)
- **Logica business:** `/hooks/`, `/services/`

### **Backend (API/Logica):**
- **API Routes:** `cloudflare/worker/src/index.ts`
- **Database queries:** `cloudflare/worker/src/services/database.ts`
- **Autenticazione:** `cloudflare/worker/src/services/auth.ts`

### **Database:**
- **Schema:** `cloudflare/database/schema.sql`
- **Dati iniziali:** `cloudflare/database/seed.sql`

---

## 🎯 **Esempio Workflow Completo**

```bash
# 1. Sviluppo locale
npm run dev

# 2. Fai modifiche ai file
# (modifica componenti, stili, ecc.)

# 3. Testa in locale
# Apri http://localhost:5173

# 4. Build per produzione
npm run build

# 5. Deploy
wrangler pages deploy dist --project-name=gestione-turni-ospedalieri

# 6. Testa online
# Apri https://7b60f0d7.gestione-turni-ospedalieri.pages.dev
```

---

## ⚡ **Tips per Sviluppo Veloce**

1. **Hot Reload:** `npm run dev` ricarica automaticamente le modifiche
2. **Console Browser:** F12 → Console per vedere errori JavaScript
3. **Network Tab:** F12 → Network per debug API calls
4. **Wrangler Logs:** `wrangler tail` per vedere logs backend in tempo reale

---

## 🆘 **Problemi Comuni da Risolvere**

Se noti questi problemi nell'app, possiamo risolverli insieme:

- [ ] **Login non funziona**
- [ ] **Turni non si salvano**
- [ ] **Errori CORS**
- [ ] **Interfaccia non responsive**
- [ ] **Dati non persistenti**
- [ ] **Performance lente**

**💬 Dimmi quali problemi hai notato e li risolviamo step by step!**