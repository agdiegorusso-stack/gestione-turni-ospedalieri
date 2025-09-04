# 🚀 Cloudflare Quick Start Guide

This guide will get your Hospital Shift Management System running on Cloudflare in under 10 minutes.

## Prerequisites ✅

1. **Cloudflare Account** (free): https://cloudflare.com/
2. **Node.js 18+** installed
3. **Git** installed

## Step 1: Setup Cloudflare 🔧

```bash
# Install Wrangler CLI globally
npm install -g wrangler

# Login to Cloudflare (opens browser)
wrangler login

# Verify login
wrangler whoami
```

## Step 2: Deploy Infrastructure 🏗️

```bash
# Make deployment script executable
chmod +x cloudflare/deploy.sh

# Run automated deployment
./cloudflare/deploy.sh
```

This script will:
- ✅ Create D1 databases (dev & production)
- ✅ Initialize with hospital data (64 staff, teams, shifts)
- ✅ Deploy Cloudflare Worker API
- ✅ Build frontend for Pages deployment

## Step 3: Deploy Frontend 🌐

### Option A: Git Integration (Recommended)

1. Push your code to GitHub/GitLab
2. Go to [Cloudflare Pages](https://dash.cloudflare.com/pages)
3. Click "Create a project" → "Connect to Git"
4. Select your repository
5. Configure build settings:
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
   - **Environment variable**: 
     - `VITE_API_BASE_URL` = `https://gestione-turni-ospedalieri.your-subdomain.workers.dev/api`

### Option B: Direct Upload

1. Build locally: `npm run build`
2. Copy Pages config: 
   ```bash
   cp cloudflare/pages/_redirects dist/
   cp cloudflare/pages/_headers dist/
   ```
3. Go to [Cloudflare Pages](https://dash.cloudflare.com/pages)
4. Click "Upload assets"
5. Upload the `dist` folder

## Step 4: Configure CORS 🔒

1. Get your Pages URL from Cloudflare Dashboard
2. Update `wrangler.toml`:
   ```toml
   [vars]
   CORS_ORIGIN = "https://your-pages-domain.pages.dev"
   ```
3. Redeploy Worker:
   ```bash
   cd cloudflare/worker
   wrangler deploy
   ```

## Step 5: Test Your Application 🧪

1. Visit your Cloudflare Pages URL
2. Login with demo credentials:
   - **Staff ID**: `1` (Monica Bevilacqua - Head Nurse)
   - **Password**: `password123`

## Default Demo Users 👥

| Staff ID | Name | Role | Password |
|----------|------|------|----------|
| 1 | Bevilacqua Monica | Head Nurse | password123 |
| 2 | Vaccaro Pietro | Head Nurse | password123 |
| 60 | Pittiglio Michele | Doctor | password123 |

All users use `password123` for demo purposes.

## Architecture Overview 🏛️

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│ Cloudflare Pages│    │ Cloudflare Worker│    │ Cloudflare D1   │
│                 │    │                  │    │                 │
│ • React Frontend│◄──►│ • REST API       │◄──►│ • SQLite DB     │
│ • Static Hosting│    │ • Authentication │    │ • 64 Staff      │
│ • Global CDN    │    │ • CRUD Operations│    │ • 6 Teams       │
│ • Auto SSL      │    │ • Edge Computing │    │ • 25+ Shifts    │
└─────────────────┘    └──────────────────┘    └─────────────────┘
```

## Features ✨

- **🏥 Complete Hospital Management**: Staff, teams, shifts, absences
- **📅 Shift Planning**: Automatic scheduling with conflict resolution
- **👥 Role-Based Access**: Head nurses, nurses, OSS, doctors
- **📱 Responsive Design**: Works on desktop, tablet, mobile
- **🌍 Global Performance**: Cloudflare edge network
- **🔒 Secure**: Authentication, CORS, data validation
- **💾 Persistent**: Database storage (vs original in-memory)
- **🚀 Serverless**: No server maintenance required

## API Endpoints 📡

Base URL: `https://your-worker.workers.dev/api`

```
POST   /login                    # User authentication
GET    /staff                    # List all staff
GET    /teams                    # List all teams  
GET    /shift-definitions        # List shift types
GET    /scheduled-shifts         # List scheduled shifts
POST   /scheduled-shifts         # Create shift assignment
GET    /absences                 # List absences
POST   /absences                 # Create absence
POST   /schedule/import          # Bulk import shifts
POST   /schedule/overwrite       # Replace schedule data
```

## Local Development 💻

```bash
# Start Cloudflare Worker locally
cd cloudflare/worker
wrangler dev

# In another terminal, start frontend
npm run dev
```

Update `.env.local`:
```
VITE_API_BASE_URL=http://localhost:8787/api
```

## Database Management 🗄️

```bash
# View all tables
wrangler d1 execute gestione-turni-db --command="SELECT name FROM sqlite_master WHERE type='table';"

# Count staff members
wrangler d1 execute gestione-turni-db --command="SELECT COUNT(*) FROM staff;"

# View recent shifts
wrangler d1 execute gestione-turni-db --command="SELECT * FROM scheduled_shifts ORDER BY created_at DESC LIMIT 10;"

# Backup database
wrangler d1 export gestione-turni-db --output=backup-$(date +%Y%m%d).sql
```

## Troubleshooting 🔧

### Common Issues

**❌ "Database not found"**
```bash
# Check database exists
wrangler d1 list
# Verify wrangler.toml has correct database_id
```

**❌ "CORS error"**
```bash
# Update CORS_ORIGIN in wrangler.toml
# Redeploy worker
wrangler deploy
```

**❌ "API not responding"**
```bash
# Check worker logs
wrangler tail
```

**❌ "Authentication failing"**
```bash
# Clear browser localStorage
localStorage.clear()
```

### Get Help

1. Check [Cloudflare Docs](https://developers.cloudflare.com/)
2. View Worker logs: `wrangler tail`
3. Check browser developer tools
4. Review the complete guide: `cloudflare/README.md`

## Production Checklist ✅

Before going live:

- [ ] Update JWT_SECRET in wrangler.toml
- [ ] Set strong CORS_ORIGIN (not *)  
- [ ] Configure custom domain for Pages
- [ ] Set up monitoring/alerts
- [ ] Review security headers
- [ ] Test all user roles
- [ ] Backup database
- [ ] Document admin procedures

## Cost Estimation 💰

**Cloudflare Free Tier Limits:**
- Workers: 100,000 requests/day
- Pages: Unlimited static requests
- D1: 5GB storage, 25M reads/month

**For typical hospital usage:** Likely stays within free tier for small to medium hospitals.

## Next Steps 🎯

1. **Customize**: Update hospital name, staff, teams
2. **Enhance**: Add more shift types, reporting features
3. **Integrate**: Connect with existing hospital systems
4. **Scale**: Add more locations, advanced scheduling
5. **Monitor**: Set up analytics and monitoring

---

**🎉 Congratulations!** Your hospital shift management system is now running on Cloudflare's global edge network with 24/7 availability and automatic scaling.