#!/bin/bash
set -e

echo "🔍 Running validation checks..."

echo "📝 Checking code formatting..."
npm run format:check

echo "🔎 Running linter..."
npm run lint

echo "📘 Type checking..."
npm run typecheck

echo "🧪 Running tests..."
npm run test:coverage

echo "🏗️  Building all packages..."
npm run build

echo "✅ All validation checks passed!"
