import { useEffect, useState } from 'react';
import api from '../../api/api';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import { themes } from '../../theme';

const roleStyle = {
  admin:           { background: '#3b0f6e', color: '#a78bfa' },
  general_manager: { background: '#0f3b2e', color: '#34d399' },
  manager:         { background: '#0f3b2e', color: '#34d399' },
  commercial:      { background: '#3b2100', color: '#f59e0b' },
  marketing:       { background: '#3b0f0f', color: '#f87171' },
  legal:           { background: '#1e3a5f', color: '#60a5fa' },
  accountant:      { background: '#1e3a5f', color: '#60a5fa' },
  viewer:          { background: '#1e2130', color: '#8892b0' },
  dg:              { background: '#1e3a5f', color: '#60a5fa' },
  client:          { background: '#064e3b', color: '#34d399' },
  staff:           { background: '#1e3a5f', color: '#60a5fa' },
};

const roleDesc = {
  admin:           'Full access — manages everything including users',
  general_manager: 'Global view, CRUD on clients, sales, tasks, finances',
  manager:         'Department Manager — manages team clients, deals, tasks for its department',
  commercial:      'Manages own clients and deals only',
  marketing:       'Receives clients, names projects, creates deals',
  legal:           'Legal — uploads and archives contracts by folder and year',
  accountant:      'Accounting — verifies 30% deposits, prints contracts, manages revenues',
  viewer:          'Intern — read-only access to team data',
  dg:              'General Director — Global view and KPI',
  client:          'Client — Access to their own projects and data',
  staff:           'Full access except user management',
};

const ROLES = ['admin', 'general_manager', 'manager', 'commercial', 'marketing', 'legal', 'accountant', 'viewer', 'dg', 'client'];

const avatarColors = [
  'linear-gradient(135deg,#6366f1,#8b5cf6)',
  'linear-gradient(135deg,#0f6e56,#1d9e75)',
  'linear-gradient(135deg,#854F0B,#EF9F27)',
  'linear-gradient(135deg,#185FA5,#60a5fa)',
  'linear-gradient(135deg,#A32D2D,#f87171)',
  'linear-gradient(135deg,#3C3489,#7F77DD)',
  'linear-gradient(135deg,#0f4c6e,#0ea5e9)',
];

const statusStyle = {
  won:         { bg:'#064e3b', color:'#34d399' },
  lost:        { bg:'#3b0f0f', color:'#f87171' },
  pending:     { bg:'#3b2100', color:'#f59e0b' },
  in_progress: { bg:'#1e3a5f', color:'#60a5fa' },
  active:      { bg:'#064e3b', color:'#34d399' },
  inactive:    { bg:'#1e2130', color:'#8892b0' },
  prospect:    { bg:'#3b2100', color:'#f59e0b' },
  todo:        { bg:'#3b2100', color:'#f59e0b' },
  done:        { bg:'#064e3b', color:'#34d399' },
};

const initials = name => name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

const EMPTY_NEW_USER = {
  name: '', email: '', password: '', role: 'commercial', team_id: '',
  status: '', start_date: '', end_date: '', client_id: '',
};

const formatRoleLabel = (r) => {
  if (r === 'viewer') return 'Intern';
  if (r === 'dg') return 'General Director';
  if (r === 'general_manager') return 'General Manager';
  if (r === 'manager') return 'Department Manager';
  if (r === 'accountant') return 'Accountant';
  if (r === 'marketing') return 'Marketing';
  if (r === 'legal') return 'Legal';
  return r.charAt(0).toUpperCase() + r.slice(1);
};

const formatRoleBadge = (r) => {
  if (r === 'viewer') return 'Intern';
  if (r === 'dg') return 'DG';
  if (r === 'general_manager') return 'General Manager';
  if (r === 'manager') return 'Department Manager';
  if (r === 'accountant') return 'Accountant';
  if (r === 'marketing') return 'Marketing';
  if (r === 'legal') return 'Legal';
  return r;
};

const Users = () => {
  const { dark } = useTheme();
  const { t: tr } = useLanguage();
  const t = themes[dark ? 'dark' : 'light'];

  const [users,   setUsers]   = useState([]);
  const [teams,   setTeams]   = useState([]);
  const [clients, setClients] = useState([]);
  const [sales,   setSales]   = useState([]);
  const [tasks,   setTasks]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab,     setTab]     = useState('kanban');
  const [editId,  setEditId]  = useState(null);
  const [form,    setForm]    = useState({ name: '', email: '', role: 'commercial', team_id: '' });
  const [newTeam, setNewTeam] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [newUser, setNewUser] = useState(EMPTY_NEW_USER);
  const [selectedUser, setSelectedUser] = useState(null);

  const fetchAll = async () => {
    try {
      const [uRes, tRes, cRes, sRes, tkRes] = await Promise.all([
        api.get('/admin/users'),
        api.get('/admin/users/teams/all'),
        api.get('/clients'),
        api.get('/sales'),
        api.get('/tasks'),
      ]);
      setUsers(uRes.data);
      setTeams(tRes.data);
      setClients(cRes.data);
      setSales(sRes.data);
      setTasks(tkRes.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchAll(); }, []);

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      await api.put('/admin/users/' + editId, form);
      setEditId(null);
      fetchAll();
    } catch (err) { alert(err.response?.data?.message || 'Error.'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this user?')) return;
    try { await api.delete('/admin/users/' + id); fetchAll(); setSelectedUser(null); }
    catch (err) { alert(err.response?.data?.message || 'Error.'); }
  };

  const handleCreateTeam = async (e) => {
    e.preventDefault();
    try { await api.post('/admin/users/teams', { name: newTeam }); setNewTeam(''); fetchAll(); }
    catch (err) { alert(err.response?.data?.message || 'Error.'); }
  };

  const handleDeleteTeam = async (id) => {
    if (!window.confirm('Delete this team?')) return;
    try { await api.delete('/admin/users/teams/' + id); fetchAll(); }
    catch (err) { alert(err.response?.data?.message || 'Error.'); }
  };

  const handleAddUser = async (e) => {
    e.preventDefault();

    if (newUser.role === 'viewer') {
      if (!newUser.start_date || !newUser.end_date) {
        return alert('Start date and end date are required for an intern.');
      }
      const start = new Date(newUser.start_date);
      const end   = new Date(newUser.end_date);
      if (end < start) {
        return alert('The end date must be after the start date.');
      }
      const diffMonths = (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth());
      if (diffMonths > 6) {
        return alert('The internship duration cannot exceed 6 months.');
      }
    }

    if (newUser.role === 'client' && !newUser.client_id) {
      return alert('Please select a client profile to link to this account.');
    }

    try {
      await api.post('/admin/users/create', newUser);
      setShowAdd(false);
      setNewUser(EMPTY_NEW_USER);
      fetchAll();
    } catch (err) { alert(err.response?.data?.message || 'Error creating user.'); }
  };

  const handleRoleChange = (role) => {
    setNewUser({
      ...newUser,
      role,
      status: role === 'viewer' ? 'Internship' : '',
      start_date: role === 'viewer' ? newUser.start_date : '',
      end_date:   role === 'viewer' ? newUser.end_date   : '',
      client_id:  role === 'client' ? newUser.client_id  : '',
    });
  };

  if (loading) return <p style={{ color: t.textMuted, padding: '20px' }}>Loading...</p>;

  const inp = {
    padding: '8px 12px', background: t.inputBg, border: '0.5px solid ' + t.border,
    borderRadius: '8px', fontSize: '13px', color: t.textPrimary, outline: 'none', width: '100%',
  };

  const teamMembers = selectedUser?.role === 'manager'
    ? users.filter(u => String(u.team_id) === String(selectedUser.team_id) && u.id !== selectedUser.id)
    : [];

  const userClients = selectedUser ? clients.filter(c => String(c.owner_id) === String(selectedUser.id)) : [];
  const userSales    = selectedUser ? sales.filter(s => String(s.owner_id) === String(selectedUser.id)) : [];
  const userTasks     = selectedUser ? tasks.filter(tk => String(tk.assigned_to) === String(selectedUser.id)) : [];

  return (
    <div style={{ display: 'flex', gap: '20px' }}>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
          <div>
            <h2 style={{ fontSize: '20px', fontWeight: '500', color: t.textPrimary }}>{tr('users')}</h2>
            <p style={{ fontSize: '13px', color: t.textMuted, marginTop: '2px' }}>{users.length} {tr('users').toLowerCase()} — {teams.length} teams</p>
          </div>
          <button onClick={() => setShowAdd(!showAdd)} style={{ padding: '9px 18px', background: '#6366f1', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '13px', fontWeight: '500', cursor: 'pointer' }}>
            {tr('addUser')}
          </button>
        </div>

        {showAdd && (
          <div style={{ background: t.surface, border: '0.5px solid ' + t.border, borderRadius: '10px', padding: '20px', marginBottom: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
              <span style={{ fontSize: '14px', fontWeight: '500', color: t.textPrimary }}>{tr('newUser')}</span>
              <button onClick={() => setShowAdd(false)} style={{ background: 'transparent', border: '0.5px solid ' + t.border, borderRadius: '6px', padding: '4px 12px', fontSize: '12px', color: t.textSecond, cursor: 'pointer' }}>{tr('cancel')}</button>
            </div>
            <form onSubmit={handleAddUser} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              {[['Full name *','name','text'],['Email *','email','email'],['Password *','password','text']].map(([label,field,type]) => (
                <div key={field} style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '11px', color: t.textMuted, textTransform: 'uppercase', letterSpacing: '.05em' }}>{label}</label>
                  <input value={newUser[field]} onChange={e => setNewUser({...newUser,[field]:e.target.value})} style={inp} type={type} required />
                </div>
              ))}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '11px', color: t.textMuted, textTransform: 'uppercase', letterSpacing: '.05em' }}>Role</label>
                <select value={newUser.role} onChange={e => handleRoleChange(e.target.value)} style={inp}>
                  {ROLES.map(r => <option key={r} value={r}>{formatRoleLabel(r)}</option>)}
                </select>
              </div>

              {newUser.role === 'client' ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '11px', color: t.textMuted, textTransform: 'uppercase', letterSpacing: '.05em' }}>Link to client profile *</label>
                  <select value={newUser.client_id} onChange={e => setNewUser({...newUser, client_id: e.target.value})} style={inp} required>
                    <option value="">Select a client</option>
                    {clients.map(c => <option key={c.id} value={c.id}>{c.name} ({c.company || 'Individual'})</option>)}
                  </select>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '11px', color: t.textMuted, textTransform: 'uppercase', letterSpacing: '.05em' }}>Team</label>
                  <select value={newUser.team_id} onChange={e => setNewUser({...newUser,team_id:e.target.value})} style={inp}>
                    <option value="">No team</option>
                    {teams.map(tm => <option key={tm.id} value={tm.id}>{tm.name}</option>)}
                  </select>
                </div>
              )}

              {newUser.role === 'viewer' && (
                <>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label style={{ fontSize: '11px', color: t.textMuted, textTransform: 'uppercase', letterSpacing: '.05em' }}>Status</label>
                    <input value="Internship" disabled style={{ ...inp, background: t.border, cursor: 'not-allowed', opacity: 0.7 }} />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label style={{ fontSize: '11px', color: t.textMuted, textTransform: 'uppercase', letterSpacing: '.05em' }}>Start date *</label>
                    <input type="date" value={newUser.start_date} onChange={e => setNewUser({...newUser, start_date: e.target.value})} style={inp} required />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label style={{ fontSize: '11px', color: t.textMuted, textTransform: 'uppercase', letterSpacing: '.05em' }}>End date *</label>
                    <input type="date" value={newUser.end_date} onChange={e => setNewUser({...newUser, end_date: e.target.value})} style={inp} required />
                  </div>
                </>
              )}

              <div style={{ gridColumn: '1 / -1' }}>
                <button type="submit" style={{ padding: '9px 20px', background: '#6366f1', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '13px', fontWeight: '500', cursor: 'pointer' }}>Create user</button>
              </div>
            </form>
          </div>
        )}

        <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
          {[['kanban','By role'],['teams','By team']].map(([key,label]) => (
            <button key={key} onClick={() => setTab(key)} style={{
              padding: '7px 16px', borderRadius: '8px', fontSize: '12px', fontWeight: '500', cursor: 'pointer',
              background: tab === key ? '#6366f1' : t.surface,
              color:      tab === key ? '#fff'    : t.textSecond,
              border:     tab === key ? 'none'    : '0.5px solid ' + t.border,
            }}>{label}</button>
          ))}
        </div>

        {tab === 'kanban' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '12px' }}>
            {ROLES.map(role => {
              const roleUsers = users.filter(u => u.role === role);
              return (
                <div key={role} style={{ background: t.surface, border: '0.5px solid ' + t.border, borderRadius: '10px', padding: '14px', minHeight: '200px' }}>
                  <div style={{ marginBottom: '6px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ ...roleStyle[role], fontSize: '11px', padding: '3px 10px', borderRadius: '20px', fontWeight: '500', textTransform: 'capitalize' }}>{formatRoleBadge(role)}</span>
                    <span style={{ fontSize: '11px', color: t.textMuted, background: t.bg, border: '0.5px solid ' + t.border, borderRadius: '20px', padding: '1px 7px' }}>{roleUsers.length}</span>
                  </div>
                  <p style={{ fontSize: '10px', color: t.textMuted, marginBottom: '12px', lineHeight: '1.4' }}>{roleDesc[role]}</p>

                  {roleUsers.map((user, i) => (
                    <div key={user.id} style={{ background: t.bg, border: '0.5px solid ' + (selectedUser?.id === user.id ? '#6366f1' : t.border), borderLeft: '3px solid ' + (roleStyle[role]?.color || '#6366f1'), borderRadius: '8px', padding: '10px', marginBottom: '8px', cursor: 'pointer' }}
                      onClick={() => editId !== user.id && setSelectedUser(user)}>
                      {editId === user.id ? (
                        <form onSubmit={handleUpdate} onClick={e => e.stopPropagation()} style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                          <input value={form.name}    onChange={e => setForm({...form,name:e.target.value})}    style={{ ...inp, fontSize: '12px' }} required placeholder="Name" />
                          <input value={form.email}   onChange={e => setForm({...form,email:e.target.value})}   style={{ ...inp, fontSize: '12px' }} required placeholder="Email" />
                          <select value={form.role}    onChange={e => setForm({...form,role:e.target.value})}    style={{ ...inp, fontSize: '12px' }}>{ROLES.map(r=><option key={r} value={r}>{formatRoleLabel(r)}</option>)}</select>
                          <select value={form.team_id} onChange={e => setForm({...form,team_id:e.target.value})} style={{ ...inp, fontSize: '12px' }}>
                            <option value="">No team</option>
                            {teams.map(tm=><option key={tm.id} value={tm.id}>{tm.name}</option>)}
                          </select>
                          <div style={{ display: 'flex', gap: '6px', marginTop: '4px' }}>
                            <button type="submit" style={{ flex: 1, padding: '5px', background: '#6366f1', color: '#fff', border: 'none', borderRadius: '6px', fontSize: '11px', cursor: 'pointer' }}>{tr('save')}</button>
                            <button type="button" onClick={() => setEditId(null)} style={{ flex: 1, padding: '5px', background: t.surface, border: '0.5px solid ' + t.border, borderRadius: '6px', fontSize: '11px', color: t.textSecond, cursor: 'pointer' }}>{tr('cancel')}</button>
                          </div>
                        </form>
                      ) : (
                        <>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                            <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: avatarColors[i % avatarColors.length], display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', fontWeight: '500', color: '#fff', flexShrink: 0 }}>{initials(user.name)}</div>
                            <div>
                              <div style={{ fontSize: '12px', fontWeight: '500', color: t.textPrimary }}>{user.name}</div>
                              <div style={{ fontSize: '10px', color: t.textMuted }}>{user.team_name || 'No team'}</div>
                            </div>
                          </div>
                          <div style={{ fontSize: '11px', color: t.textMuted, marginBottom: '8px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.email}</div>
                          <div style={{ display: 'flex', gap: '8px' }}>
                            <button onClick={(e) => {
                              e.stopPropagation();
                              setForm({
                                name: user.name,
                                email: user.email,
                                role: user.role,
                                team_id: user.team_id || '',
                                start_date: user.start_date ? user.start_date.split('T')[0] : '',
                                end_date: user.end_date ? user.end_date.split('T')[0] : ''
                              });
                              setEditId(user.id);
                            }} style={{ fontSize: '11px', color: '#818cf8', background: 'none', border: 'none', cursor: 'pointer', fontWeight: '500' }}>{tr('edit')}</button>
                            <button onClick={(e) => { e.stopPropagation(); handleDelete(user.id); }} style={{ fontSize: '11px', color: '#f87171', background: 'none', border: 'none', cursor: 'pointer', fontWeight: '500' }}>{tr('delete')}</button>
                          </div>
                        </>
                      )}
                    </div>
                  ))}
                  {roleUsers.length === 0 && <div style={{ textAlign: 'center', padding: '16px', fontSize: '12px', color: t.textMuted, border: '0.5px dashed ' + t.border, borderRadius: '8px' }}>No users</div>}
                </div>
              );
            })}
          </div>
        )}

        {tab === 'teams' && (
          <div>
            <form onSubmit={handleCreateTeam} style={{ display: 'flex', gap: '10px', marginBottom: '16px' }}>
              <input value={newTeam} onChange={e => setNewTeam(e.target.value)} placeholder="New team name..." style={{ ...inp, maxWidth: '300px' }} required />
              <button type="submit" style={{ padding: '9px 18px', background: '#6366f1', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '13px', fontWeight: '500', cursor: 'pointer' }}>+ Create team</button>
            </form>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '12px' }}>
              {teams.map(team => {
                const members = users.filter(u => String(u.team_id) === String(team.id));
                return (
                  <div key={team.id} style={{ background: t.surface, border: '0.5px solid ' + t.border, borderRadius: '10px', padding: '16px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                      <div>
                        <div style={{ fontSize: '14px', fontWeight: '500', color: t.textPrimary }}>{team.name}</div>
                        <div style={{ fontSize: '12px', color: t.textMuted, marginTop: '2px' }}>{members.length} member{members.length !== 1 ? 's' : ''}</div>
                      </div>
                      <button onClick={() => handleDeleteTeam(team.id)} style={{ background: 'none', border: 'none', fontSize: '12px', color: '#f87171', cursor: 'pointer', fontWeight: '500' }}>{tr('delete')}</button>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      {members.map((u, i) => (
                        <div key={u.id} onClick={() => setSelectedUser(u)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 10px', background: t.bg, borderRadius: '8px', border: '0.5px solid ' + (selectedUser?.id === u.id ? '#6366f1' : t.border), cursor: 'pointer' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: avatarColors[i % avatarColors.length], display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '9px', color: '#fff', fontWeight: '500' }}>{initials(u.name)}</div>
                            <span style={{ fontSize: '12px', color: t.textPrimary }}>{u.name}</span>
                          </div>
                          <span style={{ ...roleStyle[u.role], fontSize: '10px', padding: '2px 8px', borderRadius: '20px', fontWeight: '500' }}>{formatRoleBadge(u.role)}</span>
                        </div>
                      ))}
                      {members.length === 0 && <div style={{ fontSize: '12px', color: t.textMuted, textAlign: 'center', padding: '8px' }}>No members yet</div>}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {selectedUser && (
        <div style={{ width: '320px', flexShrink: 0, background: t.surface, border: '0.5px solid ' + t.border, borderRadius: '12px', padding: '20px', height: 'fit-content', position: 'sticky', top: '20px', maxHeight: 'calc(100vh - 40px)', overflowY: 'auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px', fontWeight: '500', color: '#fff' }}>{initials(selectedUser.name)}</div>
              <div>
                <div style={{ fontSize: '14px', fontWeight: '500', color: t.textPrimary }}>{selectedUser.name}</div>
                <div style={{ fontSize: '11px', color: t.textMuted }}>{selectedUser.email}</div>
              </div>
            </div>
            <button onClick={() => setSelectedUser(null)} style={{ background: 'none', border: 'none', fontSize: '18px', color: t.textMuted, cursor: 'pointer', lineHeight: 1 }}>×</button>
          </div>

          <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', flexWrap: 'wrap' }}>
            <span style={{ ...roleStyle[selectedUser.role], fontSize: '11px', padding: '3px 10px', borderRadius: '20px', fontWeight: '500', textTransform: 'capitalize' }}>{formatRoleBadge(selectedUser.role)}</span>
            {selectedUser.team_name && (
              <span style={{ fontSize: '11px', padding: '3px 10px', borderRadius: '20px', fontWeight: '500', background: t.bg, border: '0.5px solid ' + t.border, color: t.textSecond }}>{selectedUser.team_name}</span>
            )}
          </div>

          {selectedUser.role === 'viewer' && (selectedUser.start_date || selectedUser.end_date) && (
            <div style={{ marginBottom: '16px', padding: '10px 12px', background: t.bg, border: '0.5px solid ' + t.border, borderRadius: '8px' }}>
              <div style={{ fontSize: '11px', fontWeight: '500', color: t.textMuted, textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: '8px' }}>
                Internship Period
              </div>
              <div style={{ fontSize: '12px', color: t.textPrimary }}>
                <div>Start: {selectedUser.start_date ? new Date(selectedUser.start_date).toLocaleDateString('en-GB') : '—'}</div>
                <div>End: {selectedUser.end_date ? new Date(selectedUser.end_date).toLocaleDateString('en-GB') : '—'}</div>
              </div>
            </div>
          )}

          {selectedUser.role === 'manager' && (
            <div>
              <div style={{ fontSize: '11px', fontWeight: '500', color: t.textMuted, textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: '10px' }}>
                Team members ({teamMembers.length})
              </div>
              {teamMembers.length === 0 && <p style={{ fontSize: '12px', color: t.textMuted }}>No other members in this team.</p>}
              {teamMembers.map((m, i) => (
                <div key={m.id} onClick={() => setSelectedUser(m)} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 10px', background: t.bg, borderRadius: '8px', border: '0.5px solid ' + t.border, marginBottom: '6px', cursor: 'pointer' }}>
                  <div style={{ width: '26px', height: '26px', borderRadius: '50%', background: avatarColors[i % avatarColors.length], display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '9px', color: '#fff', fontWeight: '500' }}>{initials(m.name)}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '12px', fontWeight: '500', color: t.textPrimary }}>{m.name}</div>
                    <div style={{ fontSize: '10px', color: t.textMuted }}>{m.email}</div>
                  </div>
                  <span style={{ ...roleStyle[m.role], fontSize: '9px', padding: '2px 7px', borderRadius: '20px', fontWeight: '500' }}>{formatRoleBadge(m.role)}</span>
                </div>
              ))}
            </div>
          )}

          {selectedUser.role === 'commercial' && (
            <>
              <div style={{ marginBottom: '18px' }}>
                <div style={{ fontSize: '11px', fontWeight: '500', color: t.textMuted, textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: '10px' }}>
                  {tr('clients')} ({userClients.length})
                </div>
                {userClients.length === 0 && <p style={{ fontSize: '12px', color: t.textMuted }}>No clients assigned.</p>}
                {userClients.map(c => (
                  <div key={c.id} style={{ padding: '8px 10px', background: t.bg, borderRadius: '8px', border: '0.5px solid ' + t.border, marginBottom: '6px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '12px', fontWeight: '500', color: t.textPrimary }}>{c.name}</span>
                      <span style={{ ...statusStyle[c.status], fontSize: '9px', padding: '2px 7px', borderRadius: '20px', fontWeight: '500' }}>{c.status}</span>
                    </div>
                    <div style={{ fontSize: '10px', color: t.textMuted, marginTop: '2px' }}>{c.company || '—'}</div>
                  </div>
                ))}
              </div>

              <div style={{ marginBottom: '18px' }}>
                <div style={{ fontSize: '11px', fontWeight: '500', color: t.textMuted, textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: '10px' }}>
                  Deals ({userSales.length})
                </div>
                {userSales.length === 0 && <p style={{ fontSize: '12px', color: t.textMuted }}>No deals assigned.</p>}
                {userSales.map(s => (
                  <div key={s.id} style={{ padding: '8px 10px', background: t.bg, borderRadius: '8px', border: '0.5px solid ' + t.border, marginBottom: '6px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '12px', fontWeight: '500', color: t.textPrimary }}>{s.title}</span>
                      <span style={{ ...statusStyle[s.status], fontSize: '9px', padding: '2px 7px', borderRadius: '20px', fontWeight: '500' }}>{s.status.replace('_',' ')}</span>
                    </div>
                    <div style={{ fontSize: '10px', color: '#34d399', marginTop: '2px', fontWeight: '500' }}>${parseFloat(s.amount).toLocaleString()}</div>
                  </div>
                ))}
              </div>

              <div>
                <div style={{ fontSize: '11px', fontWeight: '500', color: t.textMuted, textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: '10px' }}>
                  Tasks ({userTasks.length})
                </div>
                {userTasks.length === 0 && <p style={{ fontSize: '12px', color: t.textMuted }}>No tasks assigned.</p>}
                {userTasks.map(tk => (
                  <div key={tk.id} style={{ padding: '8px 10px', background: t.bg, borderRadius: '8px', border: '0.5px solid ' + t.border, marginBottom: '6px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '12px', fontWeight: '500', color: t.textPrimary }}>{tk.title}</span>
                      <span style={{ ...statusStyle[tk.status], fontSize: '9px', padding: '2px 7px', borderRadius: '20px', fontWeight: '500' }}>{tk.status.replace('_',' ')}</span>
                    </div>
                    {tk.due_date && <div style={{ fontSize: '10px', color: t.textMuted, marginTop: '2px' }}>{new Date(tk.due_date).toLocaleDateString('en-GB')}</div>}
                  </div>
                ))}
              </div>
            </>
          )}

          {selectedUser.role === 'admin' && (
            <p style={{ fontSize: '12px', color: t.textMuted }}>Administrator has full access to all data.</p>
          )}

          {selectedUser.role === 'general_manager' && (
            <p style={{ fontSize: '12px', color: t.textMuted }}>General Manager — Global view and CRUD on clients, sales, tasks, finances.</p>
          )}

          {selectedUser.role === 'dg' && (
            <p style={{ fontSize: '12px', color: t.textMuted }}>General Director — Global view and KPIs.</p>
          )}

          {selectedUser.role === 'client' && (
            <p style={{ fontSize: '12px', color: t.textMuted }}>Client — Access to their own projects and data.</p>
          )}

          {selectedUser.role === 'viewer' && !selectedUser.start_date && !selectedUser.end_date && (
            <p style={{ fontSize: '12px', color: t.textMuted }}>No internship dates provided for this intern.</p>
          )}

          {selectedUser.role === 'accountant' && (
            <p style={{ fontSize: '12px', color: t.textMuted }}>Accountant — verifies 30% deposits, prints contracts, manages revenues.</p>
          )}

          {selectedUser.role === 'marketing' && (
            <p style={{ fontSize: '12px', color: t.textMuted }}>Marketing — receives clients, names projects, creates deals.</p>
          )}

          {selectedUser.role === 'legal' && (
            <p style={{ fontSize: '12px', color: t.textMuted }}>Legal — uploads and archives contracts by folder and year.</p>
          )}
        </div>
      )}
    </div>
  );
};

export default Users;