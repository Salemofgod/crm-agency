import { useEffect, useState } from 'react';
import api from '../api/api';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { themes } from '../theme';

const Archives = () => {
  const { dark } = useTheme();
  const { t: tr } = useLanguage();
  const t = themes[dark ? 'dark' : 'light'];

  const [contracts, setContracts] = useState([]);
  const [clients,   setClients]   = useState([]);
  const [sales,     setSales]     = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [filterYear, setFilterYear] = useState('all');

  const [form, setForm] = useState({ sale_id: '', client_id: '', year: new Date().getFullYear(), folder: '', file_name: '', file_url: '', notes: '' });

  const fetchAll = async () => {
    try {
      const [cRes, clRes, sRes] = await Promise.all([
        api.get('/contracts'),
        api.get('/clients'),
        api.get('/sales'),
      ]);
      setContracts(cRes.data);
      setClients(clRes.data);
      setSales(sRes.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchAll(); }, []);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setForm({ ...form, file_name: file.name, file_url: reader.result });
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/contracts', form);
      setForm({ sale_id: '', client_id: '', year: new Date().getFullYear(), folder: '', file_name: '', file_url: '', notes: '' });
      fetchAll();
    } catch (err) { alert(err.response?.data?.message || 'Error uploading contract.'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm(tr('deleteContractConfirm') || 'Delete this contract?')) return;
    try { await api.delete('/contracts/' + id); fetchAll(); }
    catch (err) { alert(err.response?.data?.message || 'Error.'); }
  };

  const years = [...new Set(contracts.map(c => c.year))].filter(Boolean).sort((a,b) => b-a);
  const filtered = filterYear === 'all' ? contracts : contracts.filter(c => String(c.year) === String(filterYear));

  if (loading) return <p style={{ color: t.textMuted, padding: '20px' }}>{tr('loading')}</p>;

  const inp = { padding: '8px 12px', background: t.inputBg, border: '0.5px solid ' + t.border, borderRadius: '8px', fontSize: '13px', color: t.textPrimary, outline: 'none', width: '100%' };

  return (
    <div>
      <h2 style={{ fontSize: '20px', fontWeight: '500', color: t.textPrimary, marginBottom: '4px' }}>{tr('archives')}</h2>
      <p style={{ fontSize: '13px', color: t.textMuted, marginBottom: '20px' }}>{contracts.length} {tr('archives').toLowerCase()}</p>

      <div style={{ background: t.surface, border: '0.5px solid ' + t.border, borderRadius: '10px', padding: '20px', marginBottom: '20px' }}>
        <h3 style={{ fontSize: '14px', fontWeight: '500', color: t.textPrimary, marginBottom: '14px' }}>{tr('uploadContract')}</h3>
        <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '11px', color: t.textMuted, textTransform: 'uppercase' }}>{tr('archiveFile')} *</label>
            <input type="file" onChange={handleFileChange} required style={inp} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '11px', color: t.textMuted, textTransform: 'uppercase' }}>{tr('archiveYear')}</label>
            <input type="number" value={form.year} onChange={e => setForm({...form, year: parseInt(e.target.value) || new Date().getFullYear()})} style={inp} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '11px', color: t.textMuted, textTransform: 'uppercase' }}>{tr('archiveFolder')}</label>
            <input value={form.folder} onChange={e => setForm({...form, folder: e.target.value})} style={inp} placeholder="Ex: SAMI SARL" />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '11px', color: t.textMuted, textTransform: 'uppercase' }}>{tr('client')}</label>
            <select value={form.client_id} onChange={e => setForm({...form, client_id: e.target.value})} style={inp}>
              <option value="">—</option>
              {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '11px', color: t.textMuted, textTransform: 'uppercase' }}>{tr('project')}</label>
            <select value={form.sale_id} onChange={e => setForm({...form, sale_id: e.target.value})} style={inp}>
              <option value="">—</option>
              {sales.map(s => <option key={s.id} value={s.id}>{s.title}</option>)}
            </select>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '11px', color: t.textMuted, textTransform: 'uppercase' }}>{tr('archiveNotes')}</label>
            <input value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} style={inp} />
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <button type="submit" style={{ padding: '9px 18px', background: '#6366f1', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '13px', fontWeight: '500', cursor: 'pointer' }}>{tr('uploadContract')}</button>
          </div>
        </form>
      </div>

      <div style={{ display: 'flex', gap: '8px', marginBottom: '14px' }}>
        <button onClick={() => setFilterYear('all')} style={{ padding: '5px 12px', borderRadius: '20px', fontSize: '12px', cursor: 'pointer', background: filterYear === 'all' ? '#6366f1' : t.surface, color: filterYear === 'all' ? '#fff' : t.textSecond, border: filterYear === 'all' ? 'none' : '0.5px solid ' + t.border }}>All</button>
        {years.map(y => (
          <button key={y} onClick={() => setFilterYear(y)} style={{ padding: '5px 12px', borderRadius: '20px', fontSize: '12px', cursor: 'pointer', background: filterYear === y ? '#6366f1' : t.surface, color: filterYear === y ? '#fff' : t.textSecond, border: filterYear === y ? 'none' : '0.5px solid ' + t.border }}>{y}</button>
        ))}
      </div>

      {filtered.length === 0 && <p style={{ fontSize: '13px', color: t.textMuted }}>{tr('noContracts')}</p>}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '12px' }}>
        {filtered.map(c => (
          <div key={c.id} style={{ background: t.surface, border: '0.5px solid ' + t.border, borderRadius: '10px', padding: '14px' }}>
            <div style={{ fontSize: '13px', fontWeight: '500', color: t.textPrimary, marginBottom: '4px' }}>{c.file_name}</div>
            <div style={{ fontSize: '11px', color: t.textMuted, marginBottom: '6px' }}>{c.year} {c.folder ? '— ' + c.folder : ''}</div>
            {c.client && <div style={{ fontSize: '11px', color: '#6366f1', marginBottom: '4px' }}>{c.client.name}</div>}
            {c.sale && <div style={{ fontSize: '11px', color: t.textMuted, marginBottom: '4px', fontStyle: 'italic' }}>{c.sale.title}</div>}
            {c.notes && <div style={{ fontSize: '11px', color: t.textSecond, marginBottom: '8px' }}>{c.notes}</div>}
            <div style={{ display: 'flex', gap: '8px' }}>
              <a href={c.file_url} download={c.file_name} style={{ fontSize: '11px', color: '#34d399', textDecoration: 'none', fontWeight: '500' }}>Download</a>
              <button onClick={() => handleDelete(c.id)} style={{ fontSize: '11px', color: '#f87171', background: 'none', border: 'none', cursor: 'pointer', fontWeight: '500' }}>{tr('delete')}</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Archives;