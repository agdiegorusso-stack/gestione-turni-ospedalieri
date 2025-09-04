#!/bin/bash
# Cloudflare deployment script for Hospital Shift Management System
# This script handles the complete deployment to Cloudflare infrastructure

set -e

echo "🏥 Hospital Shift Management System - Cloudflare Deployment"
echo "============================================================"

# Configuration
PROJECT_NAME="gestione-turni-ospedalieri"
WORKER_DIR="cloudflare/worker"
DATABASE_DIR="cloudflare/database"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

info() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

success() {
    echo -e "${GREEN}✅ $1${NC}"
}

warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

error() {
    echo -e "${RED}❌ $1${NC}"
}

# Check if wrangler is installed
if ! command -v wrangler &> /dev/null; then
    error "Wrangler CLI not found. Please install it first:"
    echo "npm install -g wrangler"
    exit 1
fi

# Check if user is logged in to Cloudflare
if ! wrangler whoami &> /dev/null; then
    error "Not logged in to Cloudflare. Please login first:"
    echo "wrangler login"
    exit 1
fi

info "Logged in to Cloudflare as: $(wrangler whoami)"

# Step 1: Create D1 databases
echo
info "Creating D1 databases..."

# Check if databases exist
DB_DEV_EXISTS=$(wrangler d1 list | grep -c "${PROJECT_NAME}-db" || true)
DB_PROD_EXISTS=$(wrangler d1 list | grep -c "${PROJECT_NAME}-db-prod" || true)

if [ "$DB_DEV_EXISTS" -eq 0 ]; then
    info "Creating development database..."
    wrangler d1 create ${PROJECT_NAME}-db
    success "Development database created"
else
    success "Development database already exists"
fi

if [ "$DB_PROD_EXISTS" -eq 0 ]; then
    info "Creating production database..."
    wrangler d1 create ${PROJECT_NAME}-db-prod
    success "Production database created"
else
    success "Production database already exists"
fi

# Get database IDs
info "Getting database IDs..."
DB_DEV_ID=$(wrangler d1 list | grep "${PROJECT_NAME}-db" | head -1 | awk '{print $2}')
DB_PROD_ID=$(wrangler d1 list | grep "${PROJECT_NAME}-db-prod" | head -1 | awk '{print $2}')

echo "Development DB ID: $DB_DEV_ID"
echo "Production DB ID: $DB_PROD_ID"

# Update wrangler.toml with database IDs
info "Updating wrangler.toml with database IDs..."
sed -i.bak "s/database_id = \"\" # Will be populated after creating the D1 database/database_id = \"$DB_DEV_ID\"/g" wrangler.toml
sed -i.bak "s/database_id = \"\" # Will be populated after creating the production D1 database/database_id = \"$DB_PROD_ID\"/g" wrangler.toml
rm wrangler.toml.bak

# Step 2: Initialize database schema
echo
info "Initializing database schema..."

info "Setting up development database..."
wrangler d1 execute ${PROJECT_NAME}-db --file=${DATABASE_DIR}/schema.sql
wrangler d1 execute ${PROJECT_NAME}-db --file=${DATABASE_DIR}/seed.sql
success "Development database initialized with schema and seed data"

info "Setting up production database..."
wrangler d1 execute ${PROJECT_NAME}-db-prod --file=${DATABASE_DIR}/schema.sql
wrangler d1 execute ${PROJECT_NAME}-db-prod --file=${DATABASE_DIR}/seed.sql
success "Production database initialized with schema and seed data"

# Step 3: Build and deploy Worker
echo
info "Building and deploying Cloudflare Worker..."

cd $WORKER_DIR

# Install dependencies if not already installed
if [ ! -d "node_modules" ]; then
    info "Installing Worker dependencies..."
    npm install
fi

# Build the Worker
info "Building Worker..."
npm run build

# Deploy to development
info "Deploying to development environment..."
wrangler deploy
WORKER_DEV_URL=$(wrangler whoami | awk '/Account ID:/{print $3}')
success "Worker deployed to development"

# Deploy to production
info "Deploying to production environment..."
wrangler deploy --env production
success "Worker deployed to production"

cd ../..

# Step 4: Build and deploy frontend to Pages
echo
info "Preparing frontend for Cloudflare Pages..."

# Install frontend dependencies if not already installed
if [ ! -d "node_modules" ]; then
    info "Installing frontend dependencies..."
    npm install
fi

# Create production build
info "Building frontend for production..."
npm run build
success "Frontend built successfully"

# Copy Cloudflare Pages configuration
cp cloudflare/pages/_redirects dist/_redirects
cp cloudflare/pages/_headers dist/_headers
success "Cloudflare Pages configuration added"

info "Frontend build complete. Deploy to Cloudflare Pages:"
echo "1. Go to https://dash.cloudflare.com/"
echo "2. Go to Pages > Create a project"
echo "3. Connect your Git repository or upload the 'dist' folder"
echo "4. Set build command: 'npm run build'"
echo "5. Set build output directory: 'dist'"
echo "6. Add environment variable: VITE_API_BASE_URL = https://${PROJECT_NAME}.your-subdomain.workers.dev/api"

echo
success "🎉 Deployment completed successfully!"
echo
echo "Next steps:"
echo "1. Deploy the frontend to Cloudflare Pages (see instructions above)"
echo "2. Update the CORS_ORIGIN in wrangler.toml with your Pages domain"
echo "3. Redeploy the Worker with the updated CORS settings"
echo "4. Test the complete application"
echo
info "Your Cloudflare Worker API is available at:"
echo "Development: https://${PROJECT_NAME}.your-subdomain.workers.dev"
echo "Production: https://${PROJECT_NAME}-prod.your-subdomain.workers.dev"