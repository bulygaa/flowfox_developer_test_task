# Environment Variables for Vercel Deployment

## 📋 Required Environment Variables

**ВАЖЛИВО:** Всі значення бери з твого локального `.env.local` файлу!

### Змінні, які потрібно додати в Vercel:

1. **`OPENAI_API_KEY`**
   - Візьми значення з `.env.local`: `OPENAI_API_KEY=...`
   - Скопіюй все після `=` (разом з `sk-proj-...`)

2. **`NEXT_PUBLIC_SUPABASE_URL`**
   - Візьми з `.env.local`: `NEXT_PUBLIC_SUPABASE_URL=...`
   - Скопіюй весь URL (починається з `https://`)

3. **`NEXT_PUBLIC_SUPABASE_ANON_KEY`**
   - Візьми з `.env.local`: `NEXT_PUBLIC_SUPABASE_ANON_KEY=...`
   - Скопіюй весь ключ (довгий токен, починається з `eyJ...`)

4. **`DATABASE_URL`** (опціонально, якщо таблиці вже створені - не обов'язково)
   - Візьми з `.env.local`: `DATABASE_URL=...`
   - Скопіюй весь connection string

## 🔧 Як додати в Vercel:

1. Відкрий свій `.env.local` файл локально
2. Скопіюй значення для кожної змінної (частина після `=`)

3. В Vercel Dashboard:
   - Зайди в свій проєкт
   - Settings → Environment Variables
   - Додай кожну змінну:
     - **Key**: `OPENAI_API_KEY` (назва без значення)
     - **Value**: встав значення з `.env.local` (без назви змінної, тільки значення)
     - **Environment**: вибери всі (Production, Preview, Development)
   - Save

4. **Обов'язково зроби Redeploy!**
   - Settings → Deployments
   - Знайди останній deployment
   - Натисни "Redeploy"

## 📝 Приклад:

Якщо в `.env.local` у тебе:
```
OPENAI_API_KEY=sk-proj-abc123xyz
NEXT_PUBLIC_SUPABASE_URL=https://qdpvaokwyhwmprvlewgb.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
DATABASE_URL=postgresql://postgres:password@db.qdpvaokwyhwmprvlewgb.supabase.co:5432/postgres
```

То в Vercel додай:
- Key: `OPENAI_API_KEY`, Value: `sk-proj-abc123xyz`
- Key: `NEXT_PUBLIC_SUPABASE_URL`, Value: `https://qdpvaokwyhwmprvlewgb.supabase.co`
- Key: `NEXT_PUBLIC_SUPABASE_ANON_KEY`, Value: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`
- Key: `DATABASE_URL`, Value: `postgresql://postgres:password@db.qdpvaokwyhwmprvlewgb.supabase.co:5432/postgres`

## ⚠️ Важливо:

1. ✅ **Бери значення з `.env.local`** - там правильні ключі для твого проєкту
2. ✅ **Копіюй тільки значення** (частина після `=`, без назви змінної)
3. ✅ **Redeploy після додавання** - без цього змінні не спрацюють
4. ✅ **Додай до всіх environments** - Production, Preview, Development
5. ❌ **НЕ додавай** `NEXT_PUBLIC_APP_URL` - це тільки для локальної розробки

## 🧪 Перевірка після деплою:

1. Відкрий Vercel URL
2. Перевір, чи завантажується додаток
3. Спробуй створити кампанію
4. Спробуй згенерувати headlines/images
5. Перевір консоль браузера на помилки

## 🔒 Безпека:

- ✅ Vercel шифрує всі змінні
- ✅ `OPENAI_API_KEY` не доступний в браузері (server-side only)
- ✅ `NEXT_PUBLIC_*` змінні доступні в браузері (це нормально для Supabase)
- ✅ `DATABASE_URL` не доступний в браузері (server-side only)
