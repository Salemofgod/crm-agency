const { Client } = require('pg');
require('dotenv').config();

const c = new Client({
  host: '127.0.0.1',
  port: 5432,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD
});

c.connect().then(async () => {
  console.log('Connected\n');

  // 1. Créer les équipes
  await c.query('DELETE FROM teams');
  const t1 = (await c.query("INSERT INTO teams (name) VALUES ('Development') RETURNING id")).rows[0].id;
  const t2 = (await c.query("INSERT INTO teams (name) VALUES ('Design') RETURNING id")).rows[0].id;
  const t3 = (await c.query("INSERT INTO teams (name) VALUES ('Sales') RETURNING id")).rows[0].id;
  console.log('Teams created:', { Development: t1, Design: t2, Sales: t3 });

  // 2. Récupérer tous les utilisateurs
  const users = await c.query('SELECT id, name, email, role FROM users ORDER BY id');
  console.log('\nUsers found:');
  users.rows.forEach(u => console.log(' ', u.id, u.email, u.role));

  const managers    = users.rows.filter(u => u.role === 'manager');
  const commercials  = users.rows.filter(u => u.role === 'commercial');
  const viewers      = users.rows.filter(u => u.role === 'viewer');

  if (managers.length === 0 || commercials.length === 0) {
    console.error('\nERREUR: il faut au moins 1 manager et 1 commercial. Lance seed_users.js avant.');
    c.end();
    return;
  }

  // 3. Assigner chaque manager à une équipe différente
  const teamIds = [t1, t2, t3];
  managers.forEach((m, i) => {
    m.team_id = teamIds[i % teamIds.length];
  });

  // 4. Répartir commerciaux et viewers dans les mêmes équipes que les managers (round-robin)
  commercials.forEach((u, i) => {
    u.team_id = teamIds[i % teamIds.length];
  });
  viewers.forEach((u, i) => {
    u.team_id = teamIds[i % teamIds.length];
  });

  console.log('\nAssigning team_id to users...');
  for (const m of managers)     { await c.query('UPDATE users SET team_id=$1 WHERE id=$2', [m.team_id, m.id]); console.log(' Manager', m.email, '-> team', m.team_id); }
  for (const u of commercials)  { await c.query('UPDATE users SET team_id=$1 WHERE id=$2', [u.team_id, u.id]); console.log(' Commercial', u.email, '-> team', u.team_id); }
  for (const u of viewers)      { await c.query('UPDATE users SET team_id=$1 WHERE id=$2', [u.team_id, u.id]); console.log(' Viewer', u.email, '-> team', u.team_id); }

  // 5. Récupérer tous les clients et sales existants
  const clients = await c.query('SELECT id, name FROM clients ORDER BY id');
  const sales   = await c.query('SELECT id, title FROM sales ORDER BY id');
  const tasks   = await c.query('SELECT id, title FROM tasks ORDER BY id');

  console.log('\nClients found:', clients.rows.length);
  console.log('Sales found:', sales.rows.length);
  console.log('Tasks found:', tasks.rows.length);

  // 6. Répartir les clients entre commerciaux uniquement (round-robin)
  console.log('\nAssigning clients to commercials...');
  for (let i = 0; i < clients.rows.length; i++) {
    const owner = commercials[i % commercials.length];
    await c.query('UPDATE clients SET owner_id=$1, created_by=$1 WHERE id=$2', [owner.id, clients.rows[i].id]);
    console.log(' Client', clients.rows[i].name, '-> owner', owner.email);
  }

  // 7. Répartir les sales selon le client (le owner du client gère ses sales)
  console.log('\nAssigning sales based on client owner...');
  const clientOwners = {};
  const clientsWithOwner = await c.query('SELECT id, owner_id FROM clients');
  clientsWithOwner.rows.forEach(c2 => { clientOwners[c2.id] = c2.owner_id; });

  for (const s of sales.rows) {
    const saleData = await c.query('SELECT client_id FROM sales WHERE id=$1', [s.id]);
    const clientId = saleData.rows[0].client_id;
    const owner = clientOwners[clientId];
    if (owner) {
      await c.query('UPDATE sales SET owner_id=$1, created_by=$1 WHERE id=$2', [owner, s.id]);
      console.log(' Sale', s.title, '-> owner', owner);
    }
  }

  // 8. Répartir les tasks selon le client (assigned_to = owner du client, created_by = un manager)
  console.log('\nAssigning tasks based on client owner...');
  for (const t of tasks.rows) {
    const taskData = await c.query('SELECT client_id FROM tasks WHERE id=$1', [t.id]);
    const clientId = taskData.rows[0].client_id;
    const owner = clientId ? clientOwners[clientId] : commercials[0].id;
    const manager = managers[0].id;
    if (owner) {
      await c.query('UPDATE tasks SET assigned_to=$1, created_by=$2 WHERE id=$3', [owner, manager, t.id]);
      console.log(' Task', t.title, '-> assigned to', owner);
    }
  }

  // 9. Vérification finale
  console.log('\n=== VERIFICATION ===');
  const finalUsers = await c.query(`
    SELECT u.id, u.name, u.email, u.role, t.name as team_name
    FROM users u LEFT JOIN teams t ON u.team_id = t.id
    ORDER BY u.role, u.id
  `);
  finalUsers.rows.forEach(u => console.log(u.role.padEnd(12), u.email.padEnd(25), '| team:', u.team_name || 'none'));

  console.log('\nDone! Run again anytime to re-shuffle assignments.');
  c.end();

}).catch(e => { console.error('ERROR:', e.message); c.end(); });
