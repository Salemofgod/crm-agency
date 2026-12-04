import { useEffect, useState } from 'react';
import api from '../api/api';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { themes } from '../theme';

const ClientPortal = () => {
  const { user } = useAuth();
  const { dark } = useTheme();
  const t = themes[dark ? 'dark' : 'light'];

  const [sales, setSales] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSale, setSelectedSale] = useState(null);
  const [comments, setComments] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [salesRes, tasksRes] = await Promise.all([
          api.get('/sales'),
          api.get('/tasks')
        ]);
        setSales(salesRes.data);
        setTasks(tasksRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const openSaleDetails = async (sale) => {
    setSelectedSale(sale);
    try {
      const res = await api.get('/sales/' + sale.id + '/comments');
      setComments(res.data);
    } catch (err) {
      setComments([]);
    }
  };

  if (loading) return <p style={{ color: t.textMuted, padding: '20px' }}>Loading your projects...</p>;

  return (
    <div style={{ display: 'flex', gap: '20px' }}>
      <div style={{ flex: 1 }}>
        <div style={{ marginBottom: '24px' }}>
          <h2 style={{ fontSize: '24px', fontWeight: '500', color: t.textPrimary }}>Welcome, {user.name}</h2>
          <p style={{ fontSize: '14px', color: t.textMuted, marginTop: '4px' }}>Here is an overview of your projects and requests.</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
          
          {/* Section : Mes Projets (Deals) */}
          <div style={{ background: t.surface, border: '0.5px solid ' + t.border, borderRadius: '12px', padding: '20px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: '500', color: t.textPrimary, marginBottom: '16px' }}>My Projects</h3>
            
            {sales.length === 0 && <p style={{ fontSize: '13px', color: t.textMuted }}>No active projects yet.</p>}
            
            {sales.map(sale => (
              <div 
                key={sale.id} 
                onClick={() => openSaleDetails(sale)}
                style={{ 
                  padding: '12px', 
                  background: selectedSale?.id === sale.id ? t.bg : t.surface, 
                  border: '0.5px solid ' + (selectedSale?.id === sale.id ? '#6366f1' : t.border), 
                  borderRadius: '8px', 
                  marginBottom: '10px',
                  cursor: 'pointer',
                  transition: 'all .15s'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <span style={{ fontSize: '14px', fontWeight: '500', color: t.textPrimary }}>{sale.title}</span>
                  <span style={{ fontSize: '11px', padding: '2px 8px', borderRadius: '20px', fontWeight: '500', 
                    background: sale.status === 'won' ? '#064e3b' : sale.status === 'pending' ? '#3b2100' : '#1e3a5f',
                    color: sale.status === 'won' ? '#34d399' : sale.status === 'pending' ? '#f59e0b' : '#60a5fa' 
                  }}>
                    {sale.status.toUpperCase()}
                  </span>
                </div>
                <div style={{ fontSize: '12px', color: t.textMuted }}>Amount: ${parseFloat(sale.amount).toLocaleString()}</div>
                <div style={{ fontSize: '12px', color: t.textMuted }}>Date: {sale.deal_date ? new Date(sale.deal_date).toLocaleDateString('en-GB') : '—'}</div>
              </div>
            ))}
          </div>

          {/* Section : Mes Tâches (Read-only) */}
          <div style={{ background: t.surface, border: '0.5px solid ' + t.border, borderRadius: '12px', padding: '20px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: '500', color: t.textPrimary, marginBottom: '16px' }}>Latest Updates</h3>
            
            {tasks.length === 0 && <p style={{ fontSize: '13px', color: t.textMuted }}>No recent tasks.</p>}
            
            {tasks.map(task => (
              <div key={task.id} style={{ padding: '10px 12px', borderLeft: '3px solid ' + (task.status === 'done' ? '#34d399' : '#f59e0b'), background: t.bg, borderRadius: '0 8px 8px 0', marginBottom: '8px' }}>
                <div style={{ fontSize: '13px', fontWeight: '500', color: t.textPrimary }}>{task.title}</div>
                <div style={{ fontSize: '11px', color: t.textMuted, marginTop: '2px' }}>
                  Status: {task.status.replace('_', ' ')} {task.due_date && ` • Due: ${new Date(task.due_date).toLocaleDateString('en-GB')}`}
                </div>
              </div>
            ))}
          </div>

        </div>
      </div>

      {/* Panneau de détails (Commentaires) */}
      {selectedSale && (
        <div style={{ width: '320px', flexShrink: 0, background: t.surface, border: '0.5px solid ' + t.border, borderRadius: '12px', padding: '20px', height: 'fit-content', position: 'sticky', top: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: '500', color: t.textPrimary }}>{selectedSale.title}</h3>
            <button onClick={() => setSelectedSale(null)} style={{ background: 'none', border: 'none', fontSize: '18px', color: t.textMuted, cursor: 'pointer' }}>×</button>
          </div>

          <div style={{ marginBottom: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span style={{ fontSize: '12px', color: t.textMuted }}>Status</span>
              <span style={{ fontSize: '12px', fontWeight: '500', color: t.textPrimary, textTransform: 'uppercase' }}>{selectedSale.status.replace('_', ' ')}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span style={{ fontSize: '12px', color: t.textMuted }}>Amount</span>
              <span style={{ fontSize: '12px', fontWeight: '500', color: '#34d399' }}>${parseFloat(selectedSale.amount).toLocaleString()}</span>
            </div>
          </div>

          <div style={{ borderTop: '0.5px solid ' + t.border, paddingTop: '16px' }}>
            <div style={{ fontSize: '11px', fontWeight: '500', color: t.textMuted, textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: '12px' }}>Comments from the agency</div>
            
            {comments.length === 0 && <p style={{ fontSize: '12px', color: t.textMuted }}>No comments yet.</p>}
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '400px', overflowY: 'auto' }}>
              {comments.map((c, i) => (
                <div key={i} style={{ background: t.bg, borderRadius: '8px', padding: '10px', border: '0.5px solid ' + t.border }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span style={{ fontSize: '11px', fontWeight: '500', color: '#818cf8' }}>{c.author?.name || 'Agency'}</span>
                    <span style={{ fontSize: '10px', color: t.textMuted }}>{new Date(c.created_at).toLocaleDateString('en-GB')}</span>
                  </div>
                  <p style={{ fontSize: '12px', color: t.textSecond, lineHeight: '1.5' }}>{c.content}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClientPortal;
