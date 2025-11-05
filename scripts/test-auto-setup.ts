#!/usr/bin/env tsx
/**
 * Скрипт для тестування автоматичного створення таблиць
 */

const API_URL = process.env.API_URL || 'http://localhost:3000';

async function testAutoSetup() {
  console.log('🧪 Тестування автоматичного створення таблиць...\n');

  try {
    // 1. Перевірка підключення до Supabase
    console.log('1️⃣ Перевірка підключення до Supabase...');
    const testResponse = await fetch(`${API_URL}/api/test-supabase`);
    const testResult = await testResponse.json();
    
    if (testResult.success) {
      console.log('✅ Підключення до Supabase працює!');
      if (testResult.data.campaigns !== undefined) {
        console.log('✅ Таблиці вже створені!');
        return;
      } else {
        console.log('⚠️  Таблиці не створені, потрібно створити.\n');
      }
    } else {
      console.log('❌ Помилка підключення:', testResult.error);
      return;
    }

    // 2. Спробуємо автоматично створити таблиці
    console.log('2️⃣ Спробуємо автоматично створити таблиці...');
    const setupResponse = await fetch(`${API_URL}/api/setup-database`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    const setupResult = await setupResponse.json();
    
    if (setupResult.success) {
      console.log('✅', setupResult.data.message);
      console.log('\n🎉 Таблиці успішно створені!');
    } else {
      console.log('⚠️  Автоматичне створення не вдалося:');
      console.log('   ', setupResult.data?.message || setupResult.error);
      console.log('\n📝 Інструкція:');
      console.log('   ', setupResult.data?.instruction || 'Перевірте файл supabase-migration.sql');
    }

    // 3. Перевірка після створення
    console.log('\n3️⃣ Перевірка після створення...');
    const finalTestResponse = await fetch(`${API_URL}/api/test-supabase`);
    const finalTestResult = await finalTestResponse.json();
    
    if (finalTestResult.success && finalTestResult.data.campaigns !== undefined) {
      console.log('✅ Таблиці успішно створені та доступні!');
    } else {
      console.log('⚠️  Таблиці ще не доступні. Можливо потрібно виконати SQL вручну.');
    }

  } catch (error) {
    console.error('❌ Помилка:', error instanceof Error ? error.message : error);
    console.log('\n💡 Переконайтеся що:');
    console.log('   1. Сервер запущений: npm run dev');
    console.log('   2. API_URL правильний:', API_URL);
  }
}

testAutoSetup();

