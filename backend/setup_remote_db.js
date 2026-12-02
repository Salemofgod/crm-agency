const { Client } = require('pg');
const bcrypt = require('bcryptjs');

const url = process.env.REMOTE_DATABASE_URL;
if (!url) { console.error('REMOTE_DATABASE_URL is not set.'); process.exit(1); }

const c = new Client({ connectionString: url, ssl: { rejectUnauthorized: false } });
const day = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toISOString().split('T')[0]; };

(async () => {
  await c.connect();
  console.log('Connected');

  await c.query(`CREATE TABLE IF NOT EXISTS teams (
    id SERIAL PRIMARY KEY, name VARCHAR(100) NOT NULL, created_at TIMESTAMP DEFAULT NOW())`);
  await c.query(`CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY, name VARCHAR(100) NOT NULL, email VARCHAR(150) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'commercial' CHECK (role IN ('admin','manager','commercial','viewer')),
    team_id INT REFERENCES teams(id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT NOW(), updated_at TIMESTAMP DEFAULT NOW())`);
  await c.query(`CREATE TABLE IF NOT EXISTS clients (
    id SERIAL PRIMARY KEY, name VARCHAR(150) NOT NULL, email VARCHAR(150) UNIQUE NOT NULL,
    phone VARCHAR(30), company VARCHAR(150), address VARCHAR(255),
    status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active','inactive','prospect')),
    notes TEXT,
    owner_id INT REFERENCES users(id) ON DELETE SET NULL,
    created_by INT REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT NOW(), updated_at TIMESTAMP DEFAULT NOW())`);
  await c.query(`CREATE TABLE IF NOT EXISTS sales (
    id SERIAL PRIMARY KEY, title VARCHAR(200) NOT NULL,
    client_id INT NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
    amount NUMERIC(12,2) NOT NULL DEFAULT 0,
    status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','won','lost','in_progress')),
    description TEXT, deal_date DATE,
    owner_id INT REFERENCES users(id) ON DELETE SET NULL,
    created_by INT REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT NOW(), updated_at TIMESTAMP DEFAULT NOW())`);
  await c.query(`CREATE TABLE IF NOT EXISTS tasks (
    id SERIAL PRIMARY KEY, title VARCHAR(200) NOT NULL, description TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'todo' CHECK (status IN ('todo','in_progress','done')),
    priority VARCHAR(10) NOT NULL DEFAULT 'medium' CHECK (priority IN ('low','medium','high')),
    due_date DATE,
    client_id INT REFERENCES clients(id) ON DELETE SET NULL,
    sale_id INT REFERENCES sales(id) ON DELETE SET NULL,
    assigned_to INT REFERENCES users(id) ON DELETE SET NULL,
    created_by INT REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT NOW(), updated_at TIMESTAMP DEFAULT NOW())`);
  await c.query(`CREATE TABLE IF NOT EXISTS comments (
    id SERIAL PRIMARY KEY,
    sale_id INT NOT NULL REFERENCES sales(id) ON DELETE CASCADE,
    author_id INT REFERENCES users(id) ON DELETE SET NULL,
    content TEXT NOT NULL, created_at TIMESTAMP DEFAULT NOW())`);
  console.log('Tables OK');

  const existing = Number((await c.query('SELECT COUNT(*) FROM users')).rows[0].count);
  if (existing > 0) { console.log('Users already exist, seed skipped.'); await c.end(); return; }

  const team = {};
  for (const n of ['Development', 'Design', 'Sales']) {
    team[n] = (await c.query('INSERT INTO teams (name) VALUES ($1) RETURNING id', [n])).rows[0].id;
  }

  const users = [
    ['Salem Gnanga',   'salem@agency.com',   'admin123',      'admin',      null],
    ['Sophie Martin',  'sophie@agency.com',  'manager123',    'manager',    'Development'],
    ['Jean Moreau',    'jean@agency.com',    'manager123',    'manager',    'Design'],
    ['Jul Ariel',      'jul@agency.com',     'manager123',    'manager',    'Sales'],
    ['Lucas Bernard',  'lucas@agency.com',   'commercial123', 'commercial', 'Development'],
    ['Youssef Diallo', 'youssef@agency.com', 'commercial123', 'commercial', 'Design'],
    ['Fatou Diallo',   'fatou@agency.com',   'commercial123', 'commercial', 'Sales'],
    ['Amina Toure',    'amina@agency.com',   'viewer123',     'viewer',     'Development'],
    ['Marie Leclerc',  'marie@agency.com',   'viewer123',     'viewer',     'Design'],
    ['Paul Renard',    'paul@agency.com',    'viewer123',     'viewer',     'Sales'],
  ];
  const uid = {};
  for (const [name, email, pwd, role, t] of users) {
    const hash = await bcrypt.hash(pwd, 10);
    uid[email] = (await c.query(
      'INSERT INTO users (name,email,password,role,team_id) VALUES ($1,$2,$3,$4,$5) RETURNING id',
      [name, email, hash, role, t ? team[t] : null])).rows[0].id;
  }
  console.log('Users OK');

  const owners = [uid['lucas@agency.com'], uid['youssef@agency.com'], uid['fatou@agency.com']];
  const clients = [
    ['Thomas Dupont',  'thomas@dupont.fr',  '+33 6 10 11 12 13', 'Dupont & Co',     'active',   'Key client, high priority'],
    ['Aisha Kone',     'aisha@kone.com',    '+225 07 08 09 10',  'KoneTech',        'active',   'Mobile app project in progress'],
    ['Marc Lefevre',   'marc@lefevre.net',  '+33 1 23 45 67 89', 'Lefevre Conseil', 'inactive', 'Contract expired in March'],
    ['Nina Reyes',     'nina@reyes.io',     '+34 600 123 456',   'Reyes Digital',   'prospect', 'Interested in SEO services'],
    ['Jean-Paul Brun', 'jp@brun-sarl.fr',   '+33 4 56 78 90 12', 'Brun SARL',       'active',   'Branding done, loyal client'],
    ['Karim Mansour',  'karim@mansour.dz',  '+213 550 123 456',  'Mansour Group',   'prospect', 'First contact via LinkedIn'],
    ['Chloe Petit',    'chloe@petit.fr',    '+33 6 98 76 54 32', 'Petit Studio',    'active',   'Creative studio, small budget'],
  ];
  const cid = [], cowner = [];
  for (let i = 0; i < clients.length; i++) {
    const o = owners[i % 3];
    const [name, email, phone, company, status, notes] = clients[i];
    cid.push((await c.query(
      'INSERT INTO clients (name,email,phone,company,status,notes,owner_id,created_by) VALUES ($1,$2,$3,$4,$5,$6,$7,$7) RETURNING id',
      [name, email, phone, company, status, notes, o])).rows[0].id);
    cowner.push(o);
  }
  console.log('Clients OK');

  const sales = [
    ['Website Redesign',       0, 12500, 'pending',     -1],
    ['SEO Campaign Q3',        1,  4800, 'pending',     -2],
    ['Mobile App Development', 2, 28000, 'in_progress', -3],
    ['Brand Identity Package', 3,  7500, 'in_progress', -4],
    ['E-commerce Platform',    4, 35000, 'won',         -2],
    ['Social Media Strategy',  5,  3200, 'won',         -5],
    ['Corporate Video',        0,  9000, 'lost',       -10],
    ['Landing Page Design',    1,  2800, 'won',        -12],
    ['CRM Integration',        2, 15000, 'won',        -15],
  ];
  const sid = [];
  for (const [title, ci, amount, status, off] of sales) {
    sid.push((await c.query(
      'INSERT INTO sales (title,client_id,amount,status,deal_date,owner_id,created_by) VALUES ($1,$2,$3,$4,$5,$6,$6) RETURNING id',
      [title, cid[ci], amount, status, day(off), cowner[ci]])).rows[0].id);
  }
  console.log('Sales OK');

  const tasks = [
    ['Call client Thomas Dupont',       'Discuss SEO contract renewal',      'todo',        'high',   -1, 0],
    ['Prepare website redesign quote',  'Full redesign quote',               'todo',        'medium',  1, 1],
    ['Social media audit Mansour Group','Audit of Instagram and LinkedIn',   'todo',        'medium',  2, 5],
    ['Write API documentation',         'Document all REST endpoints',       'todo',        'low',     4, 2],
    ['Send revised proposal',           'Update quote after client feedback','in_progress', 'high',   -2, 0],
    ['Set up staging server',           'Pre-production hosting environment','in_progress', 'medium',  1, 1],
    ['Deliver brand assets',            'Send final files to client',        'done',        'high',   -5, 4],
    ['Landing page copywriting',        'Write text content',                'done',        'low',    -3, 6],
    ['Design homepage mockup',          'Figma mockup for approval',         'done',        'high',   -4, 0],
  ];
  for (const [title, desc, status, prio, off, ci] of tasks) {
    await c.query(
      'INSERT INTO tasks (title,description,status,priority,due_date,client_id,assigned_to,created_by) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)',
      [title, desc, status, prio, day(off), cid[ci], cowner[ci], uid['sophie@agency.com']]);
  }
  console.log('Tasks OK');

  const comments = [
    [0, 'lucas@agency.com',  'Client asked for a revised quote by Friday.'],
    [2, 'fatou@agency.com',  'Kickoff meeting scheduled next week.'],
    [4, 'youssef@agency.com','Contract signed, payment received.'],
  ];
  for (const [si, email, text] of comments) {
    await c.query('INSERT INTO comments (sale_id,author_id,content) VALUES ($1,$2,$3)', [sid[si], uid[email], text]);
  }
  console.log('Comments OK. Done.');
  await c.end();
})().catch(e => { console.error('ERROR:', e.message || e); process.exit(1); });
