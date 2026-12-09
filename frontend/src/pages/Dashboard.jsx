import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/api';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { themes } from '../theme';
import { getMultiCurrency } from '../utils/currency';

const Dashboard = () => {
  const { user } = useAuth();
  const { dark } = useTheme();
  const t = themes[dark ? 'dark' : 'light'];
  const navigate = useNavigate();

  const [sales, setSales] = useState([]);
  const [clients, setClients] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pendingClosure, setPendingClosure] = useState([]);

  useEffect(() => {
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
          const pending = salesRes.data.filter(s => s.current_step === 6 && s.status !== 'won');
          setPendingClosure(pending);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user]);

  const handleValidateClosure = async (sale) => {
    try {
      await api.put('/sales/' + sale.id, { ...sale, status: 'won', current_step: 6 });
      const salesRes = await api.get('/sales');
      setSales(salesRes.data);
      setPendingClosure(salesRes.data.filter(s => s.current_step === 6 && s.status !== 'won'));
    } catch (err) {
      alert('Error validating closure.');
    }
  };

  if (loading) return <p style={{ color: t.textMuted, padding: '20px' }}>Loading...</p>;

  const totalRevenue = sales.filter(s => s.status === 'won').reduce((sum, s) => sum + parseFloat(s.amount || 0), 0);
  const dealsWon = sales.filter(s => s.status === 'won').length;
  const openTasks = tasks.filter(t => t.status !== 'done').length;

  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthlyRevenue = months.map((m, i) => {
    const monthSales = sales.filter(s => {
      if (s.status !== 'won' || !s.deal_date) return false;
      const d = new Date(s.deal_date);
      return d.getMonth() === i;
    });
    return monthSales.reduce((sum, s) => sum + parseFloat(s.amount || 0), 0);
  });

  const maxRevenue = Math.max(...monthlyRevenue, 1);

  return (
    <div>
      <div style={{ marginBottom: '24px' }}>
        <h2 style={{ fontSize: '20px', fontWeight: '500', color: t.textPrimary }}>Dashboard</h2>
        <p style={{ fontSize: '13px', color: t.textMuted, marginTop: '2px' }}>Welcome back, {user?.name}</p>
      </div>

      {pendingClosure.length > 0 && (
        <div style={{ background: '#3b2100', border: '0.5px solid #f59e0b', borderRadius: '10px', padding: '16px', marginBottom: '20px' }}>
          <div style={{ fontSize: '14px', fontWeight: '500', color: '#f59e0b', marginBottom: '12px' }}>Pending Closure Validation</div>
          {pendingClosure.map(sale => (
            <div key={sale.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px', background: t.bg, borderRadius: '8px', marginBottom: '8px' }}>
              <div>
                <div style={{ fontSize: '13px', fontWeight: '500', color: t.textPrimary }}>{sale.title}</div>
                <div style={{ fontSize: '11px', color: t.textMuted }}>Client: {sale.client?.name}</div>
              </div>
              <button onClick={() => handleValidateClosure(sale)} style={{ padding: '6px 14px', background: '#f59e0b', color: '#fff', border: 'none', borderRadius: '6px', fontSize: '12px', fontWeight: '500', cursor: 'pointer' }}>
                Validate Closure
              </button>
            </div>
          ))}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', marginBottom: '20px' }}>
        <div style={{ background: t.surface, border: '0.5px solid ' + t.border, borderRadius: '10px', padding: '16px', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: 0, left: 0, width: '3px', height: '100%', background: '#6366f1' }} />
          <div style={{ fontSize: '11px', color: t.textMuted, textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: '8px' }}>TOTAL CLIENTS</div>
          <div style={{ fontSize: '24px', fontWeight: '500', color: t.textPrimary }}>{clients.length}</div>
          <div style={{ fontSize: '11px', color: '#34d399', marginTop: '4px' }}>+12 this month</div>
        </div>

        <div style={{ background: t.surface, border: '0.5px solid ' + t.border, borderRadius: '10px', padding: '16px', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: 0, left: 0, width: '3px', height: '100%', background: '#34d399' }} />
          <div style={{ fontSize: '11px', color: t.textMuted, textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: '8px' }}>REVENUE (WON)</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
            <div style={{ fontSize: '16px', fontWeight: '500', color: t.textPrimary }}>{getMultiCurrency(totalRevenue).USD}</div>
            <div style={{ fontSize: '11px', color: t.textMuted }}>{getMultiCurrency(totalRevenue).EUR}</div>
            <div style={{ fontSize: '11px', color: t.textMuted }}>{getMultiCurrency(totalRevenue).XAF}</div>
            <div style={{ fontSize: '11px', color: t.textMuted }}>{getMultiCurrency(totalRevenue).RUB}</div>
            <div style={{ fontSize: '11px', color: t.textMuted }}>{getMultiCurrency(totalRevenue).CNY}</div>
          </div>
          <div style={{ fontSize: '11px', color: '#34d399', marginTop: '4px' }}>+8% vs last month</div>
        </div>

        <div style={{ background: t.surface, border: '0.5px solid ' + t.border, borderRadius: '10px', padding: '16px', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: 0, left: 0, width: '3px', height: '100%', background: '#f59e0b' }} />
          <div style={{ fontSize: '11px', color: t.textMuted, textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: '8px' }}>DEALS WON</div>
          <div style={{ fontSize: '24px', fontWeight: '500', color: t.textPrimary }}>{dealsWon}</div>
          <div style={{ fontSize: '11px', color: t.textMuted, marginTop: '4px' }}>this period</div>
        </div>

        <div style={{ background: t.surface, border: '0.5px solid ' + t.border, borderRadius: '10px', padding: '16px', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: 0, left: 0, width: '3px', height: '100%', background: '#f87171' }} />
          <div style={{ fontSize: '11px', color: t.textMuted, textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: '8px' }}>OPEN TASKS</div>
          <div style={{ fontSize: '24px', fontWeight: '500', color: t.textPrimary }}>{openTasks}</div>
          <div style={{ fontSize: '11px', color: '#f87171', marginTop: '4px' }}>{tasks.filter(t => t.priority === 'high' && t.status !== 'done').length} high priority</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '16px' }}>
        <div style={{ background: t.surface, border: '0.5px solid ' + t.border, borderRadius: '10px', padding: '20px' }}>
          <div style={{ fontSize: '11px', fontWeight: '500', color: t.textMuted, textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: '20px' }}>REVENUE — LAST 6 MONTHS</div>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: '8px', height: '200px' }}>
            {monthlyRevenue.map((val, i) => {
              const height = (val / maxRevenue) * 100;
              return (
                <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                  <div style={{ width: '100%', height: '160px', display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
                    <div style={{ width: '80%', height: height + '%', background: '#6366f1', borderRadius: '4px 4px 0 0', minHeight: '4px', transition: 'all .3s' }} title={`$${val.toLocaleString()}`} />
                  </div>
                  <div style={{ fontSize: '10px', color: t.textMuted }}>{months[i]}</div>
                </div>
              );
            })}
          </div>
        </div>

        <div style={{ background: t.surface, border: '0.5px solid ' + t.border, borderRadius: '10px', padding: '20px' }}>
          <div style={{ fontSize: '11px', fontWeight: '500', color: t.textMuted, textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: '16px' }}>RECENT DEALS</div>
          {['pending', 'in_progress', 'won', 'lost'].map(status => {
            const count = sales.filter(s => s.status === status).length;
            const total = sales.filter(s => s.status === status).reduce((sum, s) => sum + parseFloat(s.amount || 0), 0);
            return (
              <div key={status} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '0.5px solid ' + t.border }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: status === 'won' ? '#34d399' : status === 'lost' ? '#f87171' : status === 'pending' ? '#f59e0b' : '#60a5fa' }} />
                  <span style={{ fontSize: '13px', color: t.textPrimary, textTransform: 'capitalize' }}>{status.replace('_', ' ')}</span>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '13px', fontWeight: '500', color: status === 'won' ? '#34d399' : t.textPrimary }}>{getMultiCurrency(total).USD}</div>
                  <div style={{ fontSize: '10px', color: t.textMuted }}>{count} deals</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div style={{ background: t.surface, border: '0.5px solid ' + t.border, borderRadius: '10px', padding: '20px', marginTop: '16px' }}>
        <div style={{ fontSize: '11px', fontWeight: '500', color: t.textMuted, textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: '16px' }}>UPCOMING TASKS</div>
        {tasks.filter(t => t.status !== 'done').slice(0, 5).map(task => (
          <div key={task.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '0.5px solid ' + t.border }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <input type="checkbox" checked={task.status === 'done'} readOnly style={{ width: '16px', height: '16px' }} />
              <span style={{ fontSize: '13px', color: t.textPrimary }}>{task.title}</span>
            </div>
            <span style={{ fontSize: '11px', color: t.textMuted }}>{task.client?.name || '—'}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Dashboard;