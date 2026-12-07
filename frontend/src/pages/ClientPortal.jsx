import { useEffect, useState } from 'react';
import api from '../api/api';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { themes } from '../theme';

// Les 6 étapes du projet
const PROJECT_STEPS = [
  { value: 1, short: 'Analysis',       label: '1 - Needs Analysis (IT)',        desc: 'Our team analyzes your needs and requirements.' },
  { value: 2, short: 'Strategy',       label: '2 - Market Study (Marketing)',   desc: 'We study your market and define the strategy.' },
  { value: 3, short: 'Prospecting',    label: '3 - Prospecting (Commercial)',   desc: 'Our commercial team starts the prospecting phase.' },
  { value: 4, short: 'Contract',       label: '4 - Contract (Legal)',           desc: 'Contracts and legal documents are prepared and signed.' },
  { value: 5, short: 'Implementation', label: '5 - Implementation (IT)',        desc: 'Our IT team implements the solution.' },
  { value: 6, short: 'Closure',        label: '6 - Closure (DG)',               desc: 'The project is reviewed and officially closed by the DG.' },
];

const statusStyle = {
  won:         { bg: '#064e3b', color: '#34d399', label: 'WON' },
  lost:        { bg: '#3b0f0f', color: '#f87171', label: 'LOST' },
  pending:     { bg: '#3b2100', color: '#f59e0b', label: 'PENDING' },
  in_progress: { bg: '#1e3a5f', color: '#60a5fa', label: 'IN PROGRESS' },
};

// Barre de progression horizontale
const ProgressBar = ({ currentStep, t }) => {
  const step = currentStep || 1;
  const isFinished = step === 6; // NOUVEAU : Si c'est l'étape 6, le projet est fini

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginTop: '10px' }}>
      {PROJECT_STEPS.map((s) => {
        // NOUVEAU : Si le projet est fini (étape 6), toutes les barres sont vertes
        const done = isFinished ? true : s.value < step;
        const active = !isFinished && s.value === step;
        const future = !isFinished && s.value > step;

        return (
          <div
            key={s.value}
            title={s.label}
            style={{
              flex: 1,
              height: '6px',
              borderRadius: '3px',
              background: done ? '#34d399' : active ? '#6366f1' : (t.border || '#2a2f45'),
              opacity: future ? 0.5 : 1,
              transition: 'all .2s',
            }}
          />
        );
      })}
    </div>
  );
};

// Timeline verticale des 6 étapes
const StepTimeline = ({ currentStep, t }) => {
  const step = currentStep || 1;
  const isFinished = step === 6; // NOUVEAU : Si c'est l'étape 6, le projet est fini

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
      {PROJECT_STEPS.map((s, i) => {
        // NOUVEAU : Si le projet est fini (étape 6), toutes les étapes sont validées
        const done = isFinished ? true : s.value < step;
        const active = !isFinished && s.value === step;

        return (
          <div key={s.value} style={{ display: 'flex', gap: '10px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '20px' }}>
              <div
                style={{
                  width: '20px', height: '20px', borderRadius: '50%',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '10px', fontWeight: '600',
                  background: done ? '#34d399' : active ? '#6366f1' : 'transparent',
                  color: done || active ? '#fff' : t.textMuted,
                  border: done || active ? 'none' : '1.5px solid ' + t.border,
                }}
              >
                {done ? '✓' : s.value}
              </div>
              {i < PROJECT_STEPS.length - 1 && (
                <div style={{
                  width: '2px', flex: 1, minHeight: '18px',
                  background: done ? '#34d399' : t.border,
                  marginTop: '2px', marginBottom: '2px',
                }} />
              )}
            </div>
            <div style={{ paddingBottom: i < PROJECT_STEPS.length - 1 ? '10px' : 0, flex: 1 }}>
              <div style={{
                fontSize: '12px',
                fontWeight: active ? '600' : '500',
                color: done ? '#34d399' : active ? '#818cf8' : t.textMuted, // Texte en vert si c'est fini
              }}>
                {s.label}
              </div>
              {active && (
                <div style={{ fontSize: '11px', color: t.textSecond, marginTop: '2px', lineHeight: '1.4' }}>
                  {s.desc}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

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

            {sales.map(sale => {
              const st = statusStyle[sale.status] || statusStyle.pending;
              const step = sale.current_step || 1;
              const pct  = Math.round((step / 6) * 100);
              const currentStepObj = PROJECT_STEPS.find(s => s.value === step);
              const isFinished = step === 6; // NOUVEAU

              return (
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
                    <span style={{ fontSize: '11px', padding: '2px 8px', borderRadius: '20px', fontWeight: '500', background: st.bg, color: st.color }}>
                      {st.label}
                    </span>
                  </div>

                  <div style={{ fontSize: '12px', color: t.textMuted }}>Amount: ${parseFloat(sale.amount).toLocaleString()}</div>
                  <div style={{ fontSize: '12px', color: t.textMuted }}>Date: {sale.deal_date ? new Date(sale.deal_date).toLocaleDateString('en-GB') : '—'}</div>

                  <div style={{ marginTop: '12px', paddingTop: '10px', borderTop: '0.5px solid ' + t.border }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2px' }}>
                      {/* NOUVEAU : Affichage "Finished" si étape 6 */}
                      <span style={{ fontSize: '11px', fontWeight: '500', color: isFinished ? '#34d399' : '#818cf8' }}>
                        {isFinished ? 'Project Finished' : `Step ${step} of 6 — ${currentStepObj?.short}`}
                      </span>
                      <span style={{ fontSize: '10px', color: t.textMuted }}>{pct}% complete</span>
                    </div>
                    <ProgressBar currentStep={step} t={t} />
                  </div>
                </div>
              );
            })}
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

      {/* Panneau de détails */}
      {selectedSale && (
        <div style={{ width: '340px', flexShrink: 0, background: t.surface, border: '0.5px solid ' + t.border, borderRadius: '12px', padding: '20px', height: 'fit-content', position: 'sticky', top: '20px' }}>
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

          <div style={{ borderTop: '0.5px solid ' + t.border, paddingTop: '16px', marginBottom: '16px' }}>
            <div style={{ fontSize: '11px', fontWeight: '500', color: t.textMuted, textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: '12px' }}>
              Project Progress ({Math.round(((selectedSale.current_step || 1) / 6) * 100)}%)
            </div>
            <StepTimeline currentStep={selectedSale.current_step || 1} t={t} />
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