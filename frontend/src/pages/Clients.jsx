import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/api';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { themes } from '../theme';

const statusStyle = {
  active:   { bg: '#064e3b', color: '#34d399', label: 'active'   },
  inactive: { bg: '#1e2130', color: '#8892b0', label: 'inactive' },
  prospect: { bg: '#3b2100', color: '#f59e0b', label: 'prospect' },
};

const avatarColors = [
  'linear-gradient(135deg,#6366f1,#8b5cf6)',
  'linear-gradient(135deg,#0f6e56,#1d9e75)',
  'linear-gradient(135deg,#854F0B,#EF9F27)',
  'linear-gradient(135deg,#185FA5,#60a5fa)',
  'linear-gradient(135deg,#A32D2D,#f87171)',
  'linear-gradient(135deg,#3C3489,#7F77DD)',
];

const initials = name => name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

const Clients = () => {
  const { user } = useAuth();
  const { dark } = useTheme();
  const { t: tr } = useLanguage();
  const t = themes[dark ? 'dark' : 'light'];
  const navigate = useNavigate();

  const isViewer = user?.role === 'viewer';
  const isAdmin  = user?.role === 'admin';
  const isDg     = user?.role === 'dg';

  const [clients,  setClients]  = useState([]);
  const [users,    setUsers]    = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editId,   setEditId]   = useState(null);
  const [search,   setSearch]   = useState('');
  const [filter,   setFilter]   = useState('all');
  const [form, setForm] = useState({
    name:'', email:'', phone:'', company:'', status:'active', notes:'',
    owner_id:'', type:'individual', legal_name:'', siret:'', vat_number:''
  });

  const fetchClients = async () => {
    try {
      const res = await api.get('/clients');
      setClients(res.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const fetchUsers = async () => {
    try {
      const res = await api.get('/admin/users/assignable');
      setUsers(res.data);
    } catch (err) { console.error(err); }
  };

  useEffect(() => {
    fetchClients();
    if (!isViewer && !isDg) fetchUsers();
  }, []);

  const resetForm = () => {
    setForm({
      name:'', email:'', phone:'', company:'', status:'active', notes:'',
      owner_id:'', type:'individual', legal_name:'', siret:'', vat_number:''
    });
    setEditId(null);
    setShowForm(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) { await api.put('/clients/' + editId, form); }
      else        { await api.post('/clients', form); }
      resetForm();
      fetchClients();
    } catch (err) { alert(err.response?.data?.message || 'Error.'); }
  };

  const handleEdit = (c) => {
    setForm({
      name: c.name, email: c.email, phone: c.phone || '', company: c.company || '',
      status: c.status, notes: c.notes || '', owner_id: c.owner_id || '',
      type: c.type || 'individual', legal_name: c.legal_name || '',
      siret: c.siret || '', vat_number: c.vat_number || ''
    });
    setEditId(c.id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this client?')) return;
    try { await api.delete('/clients/' + id); fetchClients(); }
    catch (err) { alert(err.response?.data?.message || 'Error.'); }
  };

  const filtered = clients.filter(c => {
    const matchSearch =
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.company?.toLowerCase().includes(search.toLowerCase()) ||
      c.email.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'all' || c.status === filter;
    return matchSearch && matchFilter;
  });

  const counts = {
    all:      clients.length,
    active:   clients.filter(c => c.status === 'active').length,
    prospect: clients.filter(c => c.status === 'prospect').length,
    inactive: clients.filter(c => c.status === 'inactive').length,
  };

  if (loading) return <p style={{ color: t.textMuted, padding: '20px' }}>{tr('loading')}</p>;

  return (
    <div>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'20px' }}>
        <div>
          <h2 style={{ fontSize:'20px', fontWeight:'500', color: t.textPrimary }}>{tr('clients')}</h2>
          <p style={{ fontSize:'13px', color: t.textMuted, marginTop:'2px' }}>{clients.length} {tr('clients').toLowerCase()}</p>
        </div>
        {!isViewer && !isDg && (
          <button style={{ padding:'9px 18px', background:'#6366f1', color:'#fff', border:'none', borderRadius:'8px', fontSize:'13px', fontWeight:'500', cursor:'pointer' }}
            onClick={() => { resetForm(); setShowForm(true); }}>
            {tr('addClient')}
          </button>
        )}
      </div>

      <div style={{ display:'flex', gap:'8px', marginBottom:'16px', flexWrap:'wrap', alignItems:'center' }}>
        {[['all',tr('allTime')],['active',tr('active')],['prospect',tr('prospect')],['inactive',tr('inactive')]].map(([key,label]) => (
          <button key={key} onClick={() => setFilter(key)} style={{
            padding:'6px 14px', borderRadius:'20px', fontSize:'12px', fontWeight:'500', cursor:'pointer',
            background: filter === key ? '#6366f1' : t.surface,
            color:      filter === key ? '#fff'    : t.textSecond,
            border:     filter === key ? 'none'    : '0.5px solid ' + t.border,
          }}>
            {label} <span style={{ opacity:.7 }}>({counts[key]})</span>
          </button>
        ))}
        <input
          placeholder={tr('search')}
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{ padding:'7px 12px', borderRadius:'8px', fontSize:'12px', outline:'none', background: t.surface, border:'0.5px solid '+t.border, color: t.textPrimary, marginLeft:'auto', width:'200px' }}
        />
      </div>

      {(isViewer || isDg) && (
        <div style={{ padding:'10px 14px', background:'#1e3a5f', border:'0.5px solid #60a5fa', borderRadius:'8px', marginBottom:'16px', fontSize:'12px', color:'#60a5fa' }}>
          {isViewer ? 'You have read-only access. Contact your admin to make changes.' : 'As General Director, you have read-only global access to clients.'}
        </div>
      )}

      {showForm && !isViewer && !isDg && (
        <div style={{ background: t.surface, border:'0.5px solid '+t.border, borderRadius:'10px', padding:'20px', marginBottom:'16px' }}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'16px' }}>
            <span style={{ fontSize:'14px', fontWeight:'500', color: t.textPrimary }}>{editId ? tr('edit') + ' ' + tr('client') : tr('addClient')}</span>
            <button onClick={resetForm} style={{ background:'transparent', border:'0.5px solid '+t.border, borderRadius:'6px', padding:'5px 12px', fontSize:'12px', color: t.textSecond, cursor:'pointer' }}>{tr('cancel')}</button>
          </div>
          <form onSubmit={handleSubmit} style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'14px' }}>
            {[
              [tr('title') + ' *', 'name',    'text',  'Thomas Dupont'   ],
              ['Email *',     'email',   'email', 'thomas@dupont.fr'],
              ['Phone',       'phone',   'text',  '+33 6 ...'       ],
              ['Company',     'company', 'text',  'Dupont & Co'     ],
            ].map(([label, field, type, ph]) => (
              <div key={field} style={{ display:'flex', flexDirection:'column', gap:'6px' }}>
                <label style={{ fontSize:'11px', color: t.textMuted, textTransform:'uppercase', letterSpacing:'.05em' }}>{label}</label>
                <input
                  value={form[field]}
                  onChange={e => setForm({...form, [field]: e.target.value})}
                  style={{ padding:'9px 12px', background: t.inputBg, border:'0.5px solid '+t.border, borderRadius:'8px', fontSize:'13px', color: t.textPrimary, outline:'none' }}
                  type={type}
                  placeholder={ph}
                  required={label.includes('*')}
                />
              </div>
            ))}

            <div style={{ display:'flex', flexDirection:'column', gap:'6px' }}>
              <label style={{ fontSize:'11px', color: t.textMuted, textTransform:'uppercase', letterSpacing:'.05em' }}>{tr('clientType')}</label>
              <select value={form.type} onChange={e => setForm({...form, type: e.target.value})}
                style={{ padding:'9px 12px', background: t.inputBg, border:'0.5px solid '+t.border, borderRadius:'8px', fontSize:'13px', color: t.textPrimary, outline:'none' }}>
                <option value="individual">{tr('individual')}</option>
                <option value="company">{tr('company')}</option>
              </select>
            </div>

            {form.type === 'company' && (
              <>
                <div style={{ display:'flex', flexDirection:'column', gap:'6px' }}>
                  <label style={{ fontSize:'11px', color: t.textMuted, textTransform:'uppercase', letterSpacing:'.05em' }}>{tr('legalName')}</label>
                  <input value={form.legal_name} onChange={e => setForm({...form, legal_name: e.target.value})}
                    style={{ padding:'9px 12px', background: t.inputBg, border:'0.5px solid '+t.border, borderRadius:'8px', fontSize:'13px', color: t.textPrimary, outline:'none' }} placeholder={tr('legalName') + '...'} />
                </div>
                <div style={{ display:'flex', flexDirection:'column', gap:'6px' }}>
                  <label style={{ fontSize:'11px', color: t.textMuted, textTransform:'uppercase', letterSpacing:'.05em' }}>{tr('siret')}</label>
                  <input value={form.siret} onChange={e => setForm({...form, siret: e.target.value})}
                    style={{ padding:'9px 12px', background: t.inputBg, border:'0.5px solid '+t.border, borderRadius:'8px', fontSize:'13px', color: t.textPrimary, outline:'none' }} placeholder={tr('siret') + '...'} />
                </div>
                <div style={{ display:'flex', flexDirection:'column', gap:'6px' }}>
                  <label style={{ fontSize:'11px', color: t.textMuted, textTransform:'uppercase', letterSpacing:'.05em' }}>{tr('vatNumber')}</label>
                  <input value={form.vat_number} onChange={e => setForm({...form, vat_number: e.target.value})}
                    style={{ padding:'9px 12px', background: t.inputBg, border:'0.5px solid '+t.border, borderRadius:'8px', fontSize:'13px', color: t.textPrimary, outline:'none' }} placeholder={tr('vatNumber') + '...'} />
                </div>
              </>
            )}

            <div style={{ display:'flex', flexDirection:'column', gap:'6px' }}>
              <label style={{ fontSize:'11px', color: t.textMuted, textTransform:'uppercase', letterSpacing:'.05em' }}>{tr('status')}</label>
              <select value={form.status} onChange={e => setForm({...form, status: e.target.value})}
                style={{ padding:'9px 12px', background: t.inputBg, border:'0.5px solid '+t.border, borderRadius:'8px', fontSize:'13px', color: t.textPrimary, outline:'none' }}>
                <option value="active">{tr('active')}</option>
                <option value="inactive">{tr('inactive')}</option>
                <option value="prospect">{tr('prospect')}</option>
              </select>
            </div>

            <div style={{ display:'flex', flexDirection:'column', gap:'6px' }}>
              <label style={{ fontSize:'11px', color: t.textMuted, textTransform:'uppercase', letterSpacing:'.05em' }}>{tr('clientOwner')}</label>
              <select value={form.owner_id} onChange={e => setForm({...form, owner_id: e.target.value})}
                style={{ padding:'9px 12px', background: t.inputBg, border:'0.5px solid '+t.border, borderRadius:'8px', fontSize:'13px', color: t.textPrimary, outline:'none' }}>
                <option value="">{tr('selectUser')}</option>
                {users.map(u => <option key={u.id} value={u.id}>{u.name} ({u.role})</option>)}
              </select>
            </div>

            <div style={{ display:'flex', flexDirection:'column', gap:'6px' }}>
              <label style={{ fontSize:'11px', color: t.textMuted, textTransform:'uppercase', letterSpacing:'.05em' }}>{tr('notes')}</label>
              <input value={form.notes} onChange={e => setForm({...form, notes: e.target.value})}
                style={{ padding:'9px 12px', background: t.inputBg, border:'0.5px solid '+t.border, borderRadius:'8px', fontSize:'13px', color: t.textPrimary, outline:'none' }}
                placeholder={tr('notes') + '...'} />
            </div>
            <div style={{ gridColumn:'1 / -1' }}>
              <button type="submit" style={{ padding:'9px 18px', background:'#6366f1', color:'#fff', border:'none', borderRadius:'8px', fontSize:'13px', fontWeight:'500', cursor:'pointer' }}>
                {tr('save')}
              </button>
            </div>
          </form>
        </div>
      )}

      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(280px, 1fr))', gap:'14px' }}>
        {filtered.map((c, i) => {
          const st = statusStyle[c.status] || statusStyle.active;
          return (
            <div
              key={c.id}
              onClick={() => navigate('/clients/' + c.id)}
              style={{ background: t.surface, border:'0.5px solid '+t.border, borderRadius:'12px', padding:'20px', display:'flex', flexDirection:'column', gap:'10px', cursor:'pointer' }}
            >
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
                <div style={{ width:'44px', height:'44px', borderRadius:'12px', background: avatarColors[i % avatarColors.length], display:'flex', alignItems:'center', justifyContent:'center', fontSize:'14px', fontWeight:'500', color:'#fff' }}>
                  {initials(c.name)}
                </div>
                <span style={{ fontSize:'11px', padding:'3px 10px', borderRadius:'20px', fontWeight:'500', background: st.bg, color: st.color }}>
                  {tr(st.label)}
                </span>
              </div>

              <div style={{ fontSize:'15px', fontWeight:'500', color: t.textPrimary }}>{c.name}</div>
              <div style={{ fontSize:'13px', fontWeight:'500', color: '#6366f1' }}>{c.company || '—'}</div>

              {c.type === 'company' && (
                <div style={{ fontSize:'11px', color: t.textMuted, fontStyle:'italic' }}>
                  {c.legal_name} {c.siret ? `— SIRET: ${c.siret}` : ''}
                </div>
              )}

              <div style={{ display:'flex', flexDirection:'column', gap:'6px' }}>
                <div style={{ display:'flex', alignItems:'center', gap:'6px', fontSize:'12px', color: t.textMuted }}>
                  <span style={{ opacity:.5, width:'14px' }}>@</span>{c.email}
                </div>
                {c.phone && (
                  <div style={{ display:'flex', alignItems:'center', gap:'6px', fontSize:'12px', color: t.textMuted }}>
                    <span style={{ opacity:.5, width:'14px' }}>T</span>{c.phone}
                  </div>
                )}
                {c.owner && (
                  <div style={{ display:'flex', alignItems:'center', gap:'6px', fontSize:'12px' }}>
                    <span style={{ opacity:.5, width:'14px', color: t.textMuted }}>U</span>
                    <span style={{ color: t.textMuted }}>Owner: </span>
                    <span style={{ color:'#818cf8', fontWeight:'500' }}>{c.owner.name}</span>
                  </div>
                )}
                {c.notes && (
                  <div style={{ fontSize:'12px', color: t.textMuted, borderTop:'0.5px solid '+t.border, paddingTop:'8px', marginTop:'4px', fontStyle:'italic', lineHeight:'1.5' }}>
                    {c.notes}
                  </div>
                )}
              </div>

              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', paddingTop:'10px', borderTop:'0.5px solid '+t.border, marginTop:'4px' }}>
                <span style={{ fontSize:'11px', color: t.textMuted }}>
                  {new Date(c.created_at).toLocaleDateString('en-GB')}
                </span>
                <div style={{ display:'flex', gap:'10px' }}>
                  {!isViewer && !isDg && (
                    <button onClick={(e) => { e.stopPropagation(); handleEdit(c); }} style={{ background:'none', border:'none', fontSize:'12px', color:'#818cf8', fontWeight:'500', cursor:'pointer' }}>
                      {tr('edit')}
                    </button>
                  )}
                  {isAdmin && (
                    <button onClick={(e) => { e.stopPropagation(); handleDelete(c.id); }} style={{ background:'none', border:'none', fontSize:'12px', color:'#f87171', fontWeight:'500', cursor:'pointer' }}>
                      {tr('delete')}
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div style={{ textAlign:'center', padding:'48px', color: t.textMuted, fontSize:'14px' }}>
          {tr('noClient')}
        </div>
      )}
    </div>
  );
};

export default Clients;