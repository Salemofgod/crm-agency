const { Client } = require('pg');
const url = process.env.TARGET_DATABASE_URL;
if (!url) { console.error('TARGET_DATABASE_URL is not set.'); process.exit(1); }
const local = /localhost|127\.0\.0\.1/.test(url);
const c = new Client({ connectionString: url, ssl: local ? false : { rejectUnauthorized: false } });
(async () => {
  await c.connect();
  await c.query('ALTER TABLE users ADD COLUMN IF NOT EXISTS status VARCHAR(50)');
  await c.query('ALTER TABLE users ADD COLUMN IF NOT EXISTS start_date DATE');
  await c.query('ALTER TABLE users ADD COLUMN IF NOT EXISTS end_date DATE');
  await c.query('ALTER TABLE tasks ADD COLUMN IF NOT EXISTS start_date DATE');
  await c.query('ALTER TABLE tasks ADD COLUMN IF NOT EXISTS deadline DATE');
  console.log('Columns OK');
  await c.end();
})().catch(e => { console.error('ERROR:', e.message); process.exit(1); });
