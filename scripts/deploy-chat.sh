#!/bin/bash
set -e

ENVIRONMENT=${1:-dev}

echo "🚀 Deploying AI Chat to $ENVIRONMENT environment..."

# Build backend
echo "📦 Building backend..."
cd implementation/backend
npm run build
cd ../..

# Build infrastructure
echo "📦 Building infrastructure..."
cd implementation/infrastructure
npm run build

# Deploy CDK stack
echo "☁️  Deploying CDK stack..."
cdk deploy --context environment=$ENVIRONMENT --require-approval never

echo "✅ Deployment complete!"
echo ""
echo "Next steps:"
echo "1. Copy the API URL from the CDK outputs above"
echo "2. Set REACT_APP_API_URL in implementation/frontend/.env.local"
echo "3. Run 'npm run dev' in implementation/frontend to start the dev server"
