// Применяет файлы из db/migrations/ по порядку, каждый — в транзакции.
// Применённые запоминаются в таблице schema_migrations.
// С флагом --seed после миграций заливает db/seed.sql (если меню ещё пустое).
import { readFile, readdir } from 'node:fs/promises';
import { Pool } from '@neondatabase/serverless';

// UNPOOLED — прямое подключение, для миграций надёжнее
const pool = new Pool({ connectionString: process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL });
const client = await pool.connect();

async function inTransaction(sqlText) {
  await client.query('begin');
  try {
    await client.query(sqlText);
    await client.query('commit');
  } catch (e) {
    await client.query('rollback');
    throw e;
  }
}

try {
  await client.query(`create table if not exists schema_migrations (
    name text primary key,
    applied_at timestamptz not null default now()
  )`);
  const { rows } = await client.query('select name from schema_migrations');
  const applied = new Set(rows.map((r) => r.name));

  const files = (await readdir('db/migrations')).filter((f) => f.endsWith('.sql')).sort();
  let count = 0;
  for (const file of files) {
    if (applied.has(file)) continue;
    const text = await readFile(`db/migrations/${file}`, 'utf8');
    await inTransaction(`${text};\ninsert into schema_migrations (name) values ('${file.replaceAll("'", "''")}')`);
    console.log(`применена ${file}`);
    count++;
  }
  if (count === 0) console.log('Миграции актуальны');

  if (process.argv.includes('--seed')) {
    const { rows: [{ n }] } = await client.query('select count(*)::int as n from categories');
    if (n > 0) {
      console.log('В меню уже есть данные — тестовые данные не добавлены');
    } else {
      await inTransaction(await readFile('db/seed.sql', 'utf8'));
      console.log('тестовые данные добавлены');
    }
  }
} catch (e) {
  console.error('Ошибка миграции:', e.message);
  process.exitCode = 1;
} finally {
  client.release();
  await pool.end();
}
