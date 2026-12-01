const { Client } = require('pg');
require('dotenv').config();

const c = new Client({
  host: '127.0.0.1',
  port: 5432,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD
});

const today = new Date();
const addDays = (n) => {
  const d = new Date(today);
  d.setDate(d.getDate() + n);
  return d.toISOString().split('T')[0];
};

c.connect().then(async () => {

  // Récupérer les commerciaux
  const users = await c.query("SELECT id, email FROM users WHERE role = 'commercial' ORDER BY id");
  const commercials = users.rows;
  console.log('Commercials:', commercials.map(u => u.email));

  // Récupérer les clients
  const clients = await c.query('SELECT id, name FROM clients ORDER BY id');
  console.log('Clients:', clients.rows.map(c => c.name));

  // Supprimer les anciennes sделки
  await c.query('DELETE FROM comments');
  await c.query('DELETE FROM sales');
  console.log('Old sales deleted');

  const sales = [
    // THIS WEEK — pending
    { title: 'Website Redesign',        client: 0, amount: 12500, status: 'pending',     date: addDays(-1), owner: 0 },
    { title: 'SEO Campaign Q3',         client: 1, amount: 4800,  status: 'pending',     date: addDays(-2), owner: 1 },
    // THIS WEEK — in_progress
    { title: 'Mobile App Development',  client: 2, amount: 28000, status: 'in_progress', date: addDays(-3), owner: 2 },
    { title: 'Brand Identity Package',  client: 3, amount: 7500,  status: 'in_progress', date: addDays(-4), owner: 0 },
    // THIS WEEK — won
    { title: 'E-commerce Platform',     client: 4, amount: 35000, status: 'won',         date: addDays(-2), owner: 1 },
    { title: 'Social Media Strategy',   client: 5, amount: 3200,  status: 'won',         date: addDays(-5), owner: 2 },
    // THIS MONTH — lost
    { title: 'Corporate Video',         client: 0, amount: 9000,  status: 'lost',        date: addDays(-10), owner: 0 },
    // THIS MONTH — won
    { title: 'Landing Page Design',     client: 1, amount: 2800,  status: 'won',         date: addDays(-12), owner: 1 },
    { title: 'CRM Integration',         client: 2, amount: 15000, status: 'won',         date: addDays(-15), owner: 2 },
  ];

  for (const s of sales) {
    const clientId = clients.rows[s.client % clients.rows.length]?.id;
    const ownerId  = commercials[s.owner % commercials.length]?.id;
    if (!clientId || !ownerId) {
      console.log('SKIP — missing client or owner for:', s.title);
      continue;
    }
    await c.query(
      'INSERT INTO sales (title, client_id, amount, status, deal_date, owner_id, created_by) VALUES ($1,$2,$3,$4,$5,$6,$6)',
      [s.title, clientId, s.amount, s.status, s.date, ownerId]
    );
    console.log('Created:', s.title, '|', s.status, '|', s.date, '| $' + s.amount);
  }

  console.log('\nDone! Sales with recent dates inserted.');
  c.end();
}).catch(e => { console.error('ERROR:', e.message); c.end(); });
