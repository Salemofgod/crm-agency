import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/api';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { themes } from '../theme';
import { convertCurrency } from '../utils/currency';
import CurrencySelector from '../components/CurrencySelector';

const Dashboard = () => {
  const { user } = useAuth();
  const { dark } = useTheme();
  const { t: tr } = useLanguage();
  const t = themes[dark ? 'dark' : 'light'];
  const navigate = useNavigate();

  const [sales, setSales] = useState([]);
  const [clients, setClients] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pendingClosure, setPendingClosure] = useState([]);
  const [currency, setCurrency] = useState('USD');
  const [hoveredBar, setHoveredBar] = useState(null);

  const fetchData = async () => {
    try {
      const [salesRes, clientsRes, tasksRes] = await Promise.all([
        api.get('/sales'),
        api.get('/clients'),
        api.get('/tasks'),
      ]);
      setSales(salesRes.data);
      setClients(clientsRes.data);
      setTasks(tasksRes.data);

      if (user?.role === 'dg' || user?.role === 'admin') {
        // Ventes à l'étape 6 (Clôture DG) qui ne sont pas perdues/annulées
        const pending = salesRes.data.filter(s =>
          s.current_step === 6 &&
          s.status !== 'lost' &&
          s.status !== 'cancelled'
        );
        setPendingClosure(pending);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [user]);

  const handleValidateClosure = async (sale) => {
    if (user?.role !== 'dg' && user?.role !== 'admin') {
      alert('Only the DG or Admin can validate the closure.');
      return;
    }
    if (!window.confirm(tr('closeStepConfirm'))) return;
    try {
      await api.post('/tasks/close-step', { sale_id: sale.id });
      fetchData();
    } catch (err) {
      console.error('validate closure error:', err.response?.data || err);
      alert(err.response?.data?.message || tr('closeStepError'));
    }
  };

  const toggleTask = async (task) => {
    try {
      const newStatus = task.status === 'done' ? 'todo' : 'done';
      await api.put('/tasks/' + task.id, { ...task, status: newStatus });
      setTasks(tasks.map(t => t.id === task.id ? { ...t, status: newStatus } : t));
    } catch (err) {
      alert('Error updating task status.');
    }
  };

  if (loading) return <p style={{ color: t.textMuted, padding: '20px' }}>{tr('loading')}</p>;

  const totalRevenue = sales.filter(s => s.status === 'won').reduce((sum, s) => sum + parseFloat(s.amount || 0), 0);
  const dealsWon = sales.filter(s => s.status === 'won').length;
  const openTasks = tasks.filter(t => t.status !== 'done').length;

  const today = new Date();
  const last6Months = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
    last6Months.push({
      label: d.toLocaleString('en-US', { month: 'short' }),
      month: d.getMonth(),
      year: d.getFullYear(),
    });
  }

  const monthlyRevenue = last6Months.map(m => {
    const monthSales = sales.filter(s => {
      if (s.status !== 'won' || !s.deal_date) return false;
      const d = new Date(s.deal_date);
      return d.getMonth() === m.month && d.getFullYear() === m.year;
    });
    return monthSales.reduce((sum, s) => sum + parseFloat(s.amount || 0), 0);
  });

  const maxRevenue = Math.max(...monthlyRevenue, 1);

  const priorityColors = {
    low: { bg: '#1e2130', color: '#8892b0' },
    medium: { bg: '#3b2100', color: '#f59e0b' },
    high: { bg: '#3b0f0f', color: '#f87171' },
    done: { bg: '#064e3b', color: '#34d399' },
  };

  const canValidateClosure = user?.role === 'dg' || user?.role === 'admin';

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h2 style={{ fontSize: '20px', fontWeight: '500', color: t.textPrimary }}>{tr('dashboard')}</h2>
          <p style={{ fontSize: '13px', color: t.textMuted, marginTop: '2px' }}>{tr('welcome')}, {user?.name}</p>
        </div>
        <CurrencySelector selected={currency} onChange={setCurrency} t={t} />
      </div>

      {(user?.role === 'dg' || user?.role === 'admin') && pendingClosure.length > 0 && (
        <div style={{ background: '#3b2100', border: '0.5px solid #f59e0b', borderRadius: '10px', padding: '16px', marginBottom: '20px' }}>
          <div style={{ fontSize: '14px', fontWeight: '500', color: '#f59e0b', marginBottom: '12px' }}>{tr('pendingClosure')}</div>
          {pendingClosure.map(sale => {
            const saleTasks = tasks.filter(tk => String(tk.sale_id) === String(sale.id) && (tk.project_step || 1) === 6);
            const remaining = saleTasks.filter(tk => tk.status !== 'done').length;
            const allDone = saleTasks.length === 0 || remaining === 0;
            return (
              <div key={sale.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px', background: t.bg, borderRadius: '8px', marginBottom: '8px' }}>
                <div>
                  <div style={{ fontSize: '13px', fontWeight: '500', color: t.textPrimary }}>{sale.title}</div>
                  <div style={{ fontSize: '11px', color: t.textMuted }}>{tr('client')}: {sale.client?.name}</div>
                  {!allDone && (
                    <div style={{ fontSize: '11px', color: '#f59e0b', marginTop: '2px' }}>
                      {tr('closeStepNotReady')}
                    </div>
                  )}
                </div>
                {canValidateClosure ? (
                  <button
                    onClick={() => handleValidateClosure(sale)}
                    disabled={!allDone}
                    style={{
                      padding: '6px 14px',
                      background: allDone ? '#f59e0b' : '#334155',
                      color: allDone ? '#fff' : '#94a3b8',
                      border: 'none',
                      borderRadius: '6px',
                      fontSize: '12px',
                      fontWeight: '500',
                      cursor: allDone ? 'pointer' : 'not-allowed'
                    }}
                  >
                    {tr('validateClosure')}
                  </button>
                ) : (
                  <span style={{
                    padding: '6px 14px',
                    background: '#4b5563',
                    color: '#9ca3af',
                    border: 'none',
                    borderRadius: '6px',
                    fontSize: '12px',
                    fontWeight: '500',
                    opacity: 0.5
                  }}>
                    {tr('validateClosure')}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', marginBottom: '20px' }}>
        <div style={{ background: t.surface, border: '0.5px solid ' + t.border, borderRadius: '10px', padding: '16px', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: 0, left: 0, width: '3px', height: '100%', background: '#6366f1' }} />
          <div style={{ fontSize: '11px', color: t.textMuted, textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: '8px' }}>{tr('totalClients')}</div>
          <div style={{ fontSize: '24px', fontWeight: '500', color: t.textPrimary }}>{clients.length}</div>
          <div style={{ fontSize: '11px', color: '#34d399', marginTop: '4px' }}>+12 this month</div>
        </div>

        <div style={{ background: t.surface, border: '0.5px solid ' + t.border, borderRadius: '10px', padding: '16px', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: 0, left: 0, width: '3px', height: '100%', background: '#34d399' }} />
          <div style={{ fontSize: '11px', color: t.textMuted, textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: '8px' }}>{tr('revenue')}</div>
          <div style={{ fontSize: '18px', fontWeight: '500', color: t.textPrimary }}>{convertCurrency(totalRevenue, currency)}</div>
          <div style={{ fontSize: '11px', color: '#34d399', marginTop: '4px' }}>+8% vs last month</div>
        </div>

        <div style={{ background: t.surface, border: '0.5px solid ' + t.border, borderRadius: '10px', padding: '16px', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: 0, left: 0, width: '3px', height: '100%', background: '#f59e0b' }} />
          <div style={{ fontSize: '11px', color: t.textMuted, textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: '8px' }}>{tr('dealsWon')}</div>
          <div style={{ fontSize: '24px', fontWeight: '500', color: t.textPrimary }}>{dealsWon}</div>
          <div style={{ fontSize: '11px', color: t.textMuted, marginTop: '4px' }}>this period</div>
        </div>

        <div style={{ background: t.surface, border: '0.5px solid ' + t.border, borderRadius: '10px', padding: '16px', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: 0, left: 0, width: '3px', height: '100%', background: '#f87171' }} />
          <div style={{ fontSize: '11px', color: t.textMuted, textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: '8px' }}>{tr('openTasks')}</div>
          <div style={{ fontSize: '24px', fontWeight: '500', color: t.textPrimary }}>{openTasks}</div>
          <div style={{ fontSize: '11px', color: '#f87171', marginTop: '4px' }}>{tasks.filter(t => t.priority === 'high' && t.status !== 'done').length} high priority</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '16px' }}>
        <div style={{ background: t.surface, border: '0.5px solid ' + t.border, borderRadius: '10px', padding: '20px', position: 'relative' }}>
          <div style={{ fontSize: '11px', fontWeight: '500', color: t.textMuted, textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: '20px' }}>{tr('revenueLast6Months')}</div>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: '8px', height: '200px' }}>
            {monthlyRevenue.map((val, i) => {
              const height = (val / maxRevenue) * 100;
              return (
                <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', position: 'relative' }}>
                  <div
                    style={{ width: '100%', height: '160px', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', cursor: 'pointer' }}
                    onMouseEnter={() => setHoveredBar(i)}
                    onMouseLeave={() => setHoveredBar(null)}
                  >
                    <div style={{ width: '80%', height: height + '%', background: hoveredBar === i ? '#818cf8' : '#6366f1', borderRadius: '4px 4px 0 0', minHeight: '4px', transition: 'all .2s' }} />
                  </div>
                  <div style={{ fontSize: '10px', color: t.textMuted }}>{last6Months[i].label}</div>

                  {hoveredBar === i && (
                    <div style={{ position: 'absolute', top: '20px', left: '50%', transform: 'translateX(-50%)', background: t.bg, border: '0.5px solid ' + t.border, padding: '4px 8px', borderRadius: '6px', fontSize: '11px', color: t.textPrimary, fontWeight: '500', zIndex: 10, whiteSpace: 'nowrap', boxShadow: '0 4px 12px rgba(0,0,0,0.2)' }}>
                      {convertCurrency(val, currency)}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div style={{ background: t.surface, border: '0.5px solid ' + t.border, borderRadius: '10px', padding: '20px' }}>
          <div style={{ fontSize: '11px', fontWeight: '500', color: t.textMuted, textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: '16px' }}>{tr('recentDeals')}</div>
          {['lost', 'won', 'pending', 'in_progress'].map(status => {
            const count = sales.filter(s => s.status === status).length;
            const total = sales.filter(s => s.status === status).reduce((sum, s) => sum + parseFloat(s.amount || 0), 0);
            const colors = { lost: '#f87171', won: '#34d399', pending: '#f59e0b', in_progress: '#60a5fa' };
            return (
              <div key={status} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '0.5px solid ' + t.border }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: colors[status] }} />
                  <span style={{ fontSize: '13px', color: t.textPrimary, textTransform: 'capitalize' }}>{tr(status === 'in_progress' ? 'inProgress' : status)}</span>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '13px', fontWeight: '500', color: status === 'won' ? '#34d399' : t.textPrimary }}>{convertCurrency(total, currency)}</div>
                  <div style={{ fontSize: '10px', color: t.textMuted }}>{count} {tr('clients').toLowerCase()}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div style={{ background: t.surface, border: '0.5px solid ' + t.border, borderRadius: '10px', padding: '20px', marginTop: '16px' }}>
        <div style={{ fontSize: '11px', fontWeight: '500', color: t.textMuted, textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: '16px' }}>{tr('upcomingTasks')}</div>
        {tasks.filter(t => t.status !== 'done').slice(0, 5).map(task => {
          const prio = priorityColors[task.priority] || priorityColors.medium;
          return (
            <div key={task.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '0.5px solid ' + t.border }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <input
                  type="checkbox"
                  checked={task.status === 'done'}
                  onChange={() => toggleTask(task)}
                  style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                />
                <span style={{ fontSize: '13px', color: t.textPrimary, textDecoration: task.status === 'done' ? 'line-through' : 'none', opacity: task.status === 'done' ? 0.6 : 1 }}>
                  {task.title}
                </span>
              </div>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <span style={{ fontSize: '10px', padding: '2px 8px', borderRadius: '20px', fontWeight: '500', background: prio.bg, color: prio.color, textTransform: 'capitalize' }}>
                  {tr(task.priority)}
                </span>
                {task.status === 'done' && (
                  <span style={{ fontSize: '10px', padding: '2px 8px', borderRadius: '20px', fontWeight: '500', background: '#064e3b', color: '#34d399' }}>
                    {tr('done')}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Dashboard;