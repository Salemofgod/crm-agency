import { useEffect, useState } from 'react';
import api from '../api/api';
import { useTheme } from '../context/ThemeContext';
import { themes } from '../theme';
import { convertCurrency } from '../utils/currency';
import CurrencySelector from '../components/CurrencySelector';

const Expenses = () => {
  const { dark } = useTheme();
  const t = themes[dark ? 'dark' : 'light'];
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [currency, setCurrency] = useState('USD');
  const [form, setForm] = useState({ title: '', amount: '', category: 'other', date: '', notes: '' });

  const fetchExpenses = async () => {
    try {
      const res = await api.get('/expenses');
      setExpenses(res.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchExpenses(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/expenses', form);
      setShowForm(false);
      setForm({ title: '', amount: '', category: 'other', date: '', notes: '' });
      fetchExpenses();
    } catch (err) { alert(err.response?.data?.message || 'Error.'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this expense?')) return;
    try { await api.delete('/expenses/' + id); fetchExpenses(); }
    catch (err) { alert('Error.'); }
  };

  const totalExpenses = expenses.reduce((sum, e) => sum + parseFloat(e.amount || 0), 0);

  if (loading) return <p style={{ color: t.textMuted, padding: '20px' }}>Loading...</p>;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <div>
          <h2 style={{ fontSize: '20px', fontWeight: '500', color: t.textPrimary }}>Expenses</h2>
          <p style={{ fontSize: '13px', color: t.textMuted, marginTop: '2px' }}>{expenses.length} total expenses — {convertCurrency(totalExpenses, currency)}</p>
        </div>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <CurrencySelector selected={currency} onChange={setCurrency} t={t} />
          <button onClick={() => setShowForm(!showForm)} style={{ padding: '9px 18px', background: '#6366f1', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '13px', fontWeight: '500', cursor: 'pointer' }}>+ Add expense</button>
        </div>
      </div>

      {showForm && (
        <div style={{ background: t.surface, border: '0.5px solid ' + t.border, borderRadius: '10px', padding: '20px', marginBottom: '16px' }}>
          <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '11px', color: t.textMuted, textTransform: 'uppercase' }}>Title *</label>
              <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} style={{ padding: '9px 12px', background: t.inputBg, border: '0.5px solid ' + t.border, borderRadius: '8px', fontSize: '13px', color: t.textPrimary }} required />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '11px', color: t.textMuted, textTransform: 'uppercase' }}>Amount ({currency})</label>
              <input value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} style={{ padding: '9px 12px', background: t.inputBg, border: '0.5px solid ' + t.border, borderRadius: '8px', fontSize: '13px', color: t.textPrimary }} type="number" />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '11px', color: t.textMuted, textTransform: 'uppercase' }}>Category</label>
              <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} style={{ padding: '9px 12px', background: t.inputBg, border: '0.5px solid ' + t.border, borderRadius: '8px', fontSize: '13px', color: t.textPrimary }}>
                <option value="rent">Rent</option>
                <option value="salary">Salary</option>
                <option value="software">Software</option>
                <option value="marketing">Marketing</option>
                <option value="travel">Travel</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '11px', color: t.textMuted, textTransform: 'uppercase' }}>Date</label>
              <input value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} style={{ padding: '9px 12px', background: t.inputBg, border: '0.5px solid ' + t.border, borderRadius: '8px', fontSize: '13px', color: t.textPrimary }} type="date" />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', gridColumn: '1 / -1' }}>
              <label style={{ fontSize: '11px', color: t.textMuted, textTransform: 'uppercase' }}>Notes</label>
              <input value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} style={{ padding: '9px 12px', background: t.inputBg, border: '0.5px solid ' + t.border, borderRadius: '8px', fontSize: '13px', color: t.textPrimary }} />
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <button type="submit" style={{ padding: '9px 18px', background: '#6366f1', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '13px', fontWeight: '500', cursor: 'pointer' }}>Save expense</button>
            </div>
          </form>
        </div>
      )}

      <div style={{ display: 'grid', gap: '10px' }}>
        {expenses.map(exp => (
          <div key={exp.id} style={{ background: t.surface, border: '0.5px solid ' + t.border, borderRadius: '10px', padding: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: '14px', fontWeight: '500', color: t.textPrimary }}>{exp.title}</div>
              <div style={{ fontSize: '12px', color: t.textMuted }}>{exp.category} — {new Date(exp.date).toLocaleDateString('en-GB')}</div>
            </div>
            <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
              <div style={{ fontSize: '14px', fontWeight: '500', color: '#f87171' }}>{convertCurrency(exp.amount, currency)}</div>
              <button onClick={() => handleDelete(exp.id)} style={{ background: 'none', border: 'none', fontSize: '12px', color: '#f87171', cursor: 'pointer', fontWeight: '500' }}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Expenses;