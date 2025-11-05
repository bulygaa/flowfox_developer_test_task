#!/bin/bash

echo "🔍 Перевірка підключення до Supabase..."
echo ""

# Перевірка .env.local
if [ -f .env.local ]; then
    echo "✅ Файл .env.local існує"
    DB_URL=$(grep DATABASE_URL .env.local | cut -d'=' -f2 | tr -d '"' | tr -d "'")
    
    if echo "$DB_URL" | grep -q "supabase"; then
        echo "✅ DATABASE_URL вказує на Supabase"
        echo "   URL: ${DB_URL:0:50}..."
    else
        echo "⚠️  DATABASE_URL НЕ вказує на Supabase"
        echo "   URL: ${DB_URL:0:50}..."
    fi
else
    echo "❌ Файл .env.local не існує"
fi

echo ""
echo "🔍 Перевірка .env (використовується Prisma)..."
if [ -f .env ]; then
    echo "✅ Файл .env існує"
    DB_URL=$(grep DATABASE_URL .env | cut -d'=' -f2 | tr -d '"' | tr -d "'")
    
    if echo "$DB_URL" | grep -q "supabase"; then
        echo "✅ DATABASE_URL в .env вказує на Supabase"
        echo "   URL: ${DB_URL:0:50}..."
    else
        echo "⚠️  DATABASE_URL в .env НЕ вказує на Supabase"
        echo "   URL: ${DB_URL:0:50}..."
        echo ""
        echo "💡 Потрібно оновити .env файл з Supabase connection string"
    fi
else
    echo "❌ Файл .env не існує"
fi

echo ""
echo "🔍 Тестування підключення через Prisma..."
npx prisma db push --skip-generate 2>&1 | grep -E "(supabase|localhost|Success|Error|sync)" || echo "   Перевірте вивід вище"

echo ""
echo "📊 Перевірка таблиць через psql (якщо доступно)..."
if command -v psql &> /dev/null; then
    if [ -f .env.local ]; then
        DB_URL=$(grep DATABASE_URL .env.local | cut -d'=' -f2 | tr -d '"' | tr -d "'")
        if echo "$DB_URL" | grep -q "supabase"; then
            echo "   Спробуйте підключитися:"
            echo "   psql \"$DB_URL\""
            echo "   \\dt  (для перегляду таблиць)"
        fi
    fi
else
    echo "   psql не встановлено"
fi

echo ""
echo "✅ Перевірка завершена!"

