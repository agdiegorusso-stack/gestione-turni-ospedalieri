# Cloudflare Deployment Guide

This directory contains all the necessary files and configuration for deploying the Hospital Shift Management System to Cloudflare's edge infrastructure.

## Architecture Overview

The application is deployed using:
- **Cloudflare Workers** - API backend (replaces Express.js)
- **Cloudflare D1** - SQLite database (replaces in-memory storage)  
- **Cloudflare Pages** - Static frontend hosting (React application)

## Deployment Steps

### Prerequisites

1. **Cloudflare Account**: Sign up at https://cloudflare.com/
2. **Wrangler CLI**: Install globally
   ```bash
   npm install -g wrangler
   ```
3. **Authentication**: Login to Cloudflare
   ```bash
   wrangler login
   ```

### Automated Deployment

Run the deployment script from the project root:

```bash
chmod +x cloudflare/deploy.sh
./cloudflare/deploy.sh
```

This script will:
- Create D1 databases (development and production)
- Initialize database schema and seed data
- Build and deploy the Cloudflare Worker
- Build the frontend for Pages deployment

### Manual Deployment Steps

If you prefer manual deployment:

#### 1. Create D1 Databases

```bash
# Development database
wrangler d1 create gestione-turni-db

# Production database  
wrangler d1 create gestione-turni-db-prod
```

Update `wrangler.toml` with the database IDs returned by the above commands.

#### 2. Initialize Databases

```bash
# Development
wrangler d1 execute gestione-turni-db --file=cloudflare/database/schema.sql
wrangler d1 execute gestione-turni-db --file=cloudflare/database/seed.sql

# Production
wrangler d1 execute gestione-turni-db-prod --file=cloudflare/database/schema.sql
wrangler d1 execute gestione-turni-db-prod --file=cloudflare/database/seed.sql
```

#### 3. Deploy Worker

```bash
cd cloudflare/worker
npm install
npm run build

# Deploy to development
wrangler deploy

# Deploy to production
wrangler deploy --env production
```

#### 4. Deploy Frontend to Pages

```bash
# From project root
npm run build

# Copy Pages configuration
cp cloudflare/pages/_redirects dist/
cp cloudflare/pages/_headers dist/
```

Then either:
- **Git Integration**: Push to your Git repository and connect it to Cloudflare Pages
- **Direct Upload**: Upload the `dist` folder via Cloudflare Dashboard

### Pages Configuration

When setting up Cloudflare Pages:

- **Build command**: `npm run build`
- **Build output directory**: `dist`
- **Environment variables**:
  - `VITE_API_BASE_URL` = `https://gestione-turni-ospedalieri.your-subdomain.workers.dev/api`

## Configuration Files

### `wrangler.toml`
Main configuration for the Cloudflare Worker, including:
- D1 database bindings
- Environment configurations
- CORS settings
- Build settings

### `database/schema.sql`
Complete database schema with:
- All necessary tables
- Indexes for performance
- Triggers for automatic timestamps
- Constraints for data integrity

### `database/seed.sql`
Initial data population with:
- All staff members (64 people)
- Team definitions and assignments
- Shift definitions (25+ types)
- Default configurations

### `pages/_redirects`
Cloudflare Pages redirects for:
- API requests routing to Worker
- SPA routing for React application

### `pages/_headers`
Security and performance headers for:
- Content security
- Caching strategies
- Performance optimization

## Environment Variables

### Worker Variables (set in wrangler.toml)
- `CORS_ORIGIN` - Frontend domain for CORS
- `JWT_SECRET` - Secret for token generation
- `BCRYPT_ROUNDS` - Password hashing rounds

### Frontend Variables (set in Pages)
- `VITE_API_BASE_URL` - Worker API endpoint URL

## Database Schema

The D1 database includes these main tables:
- `staff` - Hospital personnel with roles and contracts
- `teams` - Departments and groups  
- `staff_teams` - Many-to-many relationships
- `shift_definitions` - Available shift types
- `scheduled_shifts` - Actual shift assignments
- `absences` - Staff leave and unavailability

## Security Features

- **Password hashing** with bcrypt
- **JWT-based authentication** (simplified for demo)
- **CORS protection** with configurable origins
- **SQL injection prevention** with prepared statements
- **XSS protection** with Content Security Policy headers

## Performance Optimizations

- **Edge deployment** - Global distribution via Cloudflare
- **Database indexes** - Optimized queries
- **Static asset caching** - Long-term browser caching
- **API response caching** - Configurable cache headers

## Monitoring and Maintenance

### Database Management

```bash
# View tables
wrangler d1 execute gestione-turni-db --command="SELECT name FROM sqlite_master WHERE type='table';"

# Query data
wrangler d1 execute gestione-turni-db --command="SELECT COUNT(*) FROM staff;"

# Backup database
wrangler d1 export gestione-turni-db --output=backup.sql
```

### Worker Logs

```bash
# View real-time logs
wrangler tail

# View specific deployment logs
wrangler tail --env production
```

### Analytics

Access analytics through:
- Cloudflare Dashboard > Analytics
- Worker Analytics for API usage
- Pages Analytics for frontend metrics

## Troubleshooting

### Common Issues

1. **Database ID not found**
   - Check `wrangler.toml` has correct database IDs
   - Verify databases exist: `wrangler d1 list`

2. **CORS errors**
   - Update `CORS_ORIGIN` in `wrangler.toml`
   - Redeploy worker after changes

3. **API not found errors**
   - Check `VITE_API_BASE_URL` in Pages environment variables
   - Verify Worker is deployed and accessible

4. **Authentication issues**
   - Clear browser localStorage
   - Check JWT_SECRET is set in Worker environment

### Support

For issues related to:
- **Cloudflare services** - Cloudflare documentation and support
- **Application logic** - Check the Worker logs and database state
- **Frontend issues** - Check browser developer tools and Pages logs

## Migration Notes

This deployment maintains full compatibility with the original Express.js backend:
- All API endpoints preserved
- Same request/response formats
- Identical authentication flow
- Compatible data models

The main differences:
- Persistent data storage (vs in-memory)
- Global edge distribution
- Enhanced security and performance
- 24/7 availability without server management