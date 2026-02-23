#!/bin/bash
set -e

echo "🧹 Cleaning project..."

# Clean root
rm -rf node_modules dist build coverage cdk.out

# Clean workspaces
npm run clean --workspaces --if-present

echo "📦 Installing dependencies..."
npm install

echo "🏗️  Building all packages..."
npm run build

echo "✅ Setup complete! Run 'npm test' to verify."
