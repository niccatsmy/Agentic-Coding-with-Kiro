#!/bin/bash
set -e

ENVIRONMENT=${1:-dev}
PROFILE=${2:-default}

echo "🚀 Deploying to $ENVIRONMENT environment..."

# Build backend
echo "📦 Building backend..."
npm run build:backend

# Deploy infrastructure
echo "☁️  Deploying infrastructure..."
cd implementation/infrastructure
cdk deploy --profile $PROFILE --require-approval never

echo "✅ Deployment complete!"
