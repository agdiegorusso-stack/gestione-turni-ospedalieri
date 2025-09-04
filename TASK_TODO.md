# Todo: Migrazione frontend -> backend (integrazione reale)

Questo file contiene la checklist consigliata per completare la migrazione dal fallback mock al backend reale, i comandi per testare localmente e le note operative.

## Checklist
  [x] GET /api/staff (senza password)
  [x] GET /api/teams
  [x] GET /api/shift-definitions
  [x] POST /api/login
  [x] POST /api/change-password
  [ ] (Opz.) PUT /api/staff/:id per persistenza modifiche staff
- [x] Allineare i tipi TypeScript tra backend e frontend (es. `Staff`, `ContractType`, `teamIds`)
- [x] Rimuovere fallback `mockStaff` dal frontend (file `constants.ts` e tutte le occorrenze)
- [x] Verificare e completare `services/authService.ts` per chiamate reali (login, change-password)
- [x] Aggiornare `hooks/useShiftData.ts` per fetch realtime (Promise.all) e gestione errori/loading
- [x] Aggiornare UI per gestire errori di rete (messaggi chiari quando backend non raggiungibile)
- [ ] Implementare persistenza nel backend (file o DB) se necessario
- [ ] Migliorare sicurezza (hashing password, JWT/session) — roadmap post-migrazione
- [ ] Aggiungere endpoint per aggiornamenti staff (se si vuole sincronizzare `updateStaffMember` sul server)
- [ ] Scrivere test automatici (unit/integration) per login e change-password
- [ ] Eseguire test end-to-end manuali:
  - Avviare backend:
    - npm install --prefix backend
    - npm run dev --prefix backend
  - Avviare frontend:
    - npm install
    - npm run dev
  - Test funzionali:
    - Login con un staff (es. seleziona "Bevilacqua Monica", password `password123`)
    - Cambia password (vecchia `password123` -> nuova) e verificare effetto
- [ ] Rimuovere file dati mock non più usati (backend/src/data/mockData.ts o frontend constants)
- [ ] Aggiornare README con istruzioni di avvio e note sullo sviluppo
- [ ] Revisionare codice, fare merge e chiudere task

## Comandi rapidi per test locale
- Avviare backend:
  - npm install --prefix backend
  - npm run dev --prefix backend
- Avviare frontend:
  - npm install
  - npm run dev
- Note: su Windows (cmd.exe) usare i comandi come singole righe; `--prefix` esegue il comando nella directory `backend`.

## Note rapide
- Per ora le password sono in chiaro nel mock server: accettabile solo per sviluppo.
- Dopo la rimozione dei mock, il backend dev'essere sempre attivo per permettere login.
- Suggerisco di implementare PUT /api/staff/:id per sincronizzare aggiornamenti dallo stato frontend al server.
