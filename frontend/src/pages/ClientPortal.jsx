import { useEffect, useState } from 'react';
import api from '../api/api';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { themes } from '../theme';
import { getMultiCurrency, convertCurrency } from '../utils/currency';

const PROJECT_STEPS = [
  { value: 1, short: 'Analysis',       label: '1 - Needs Analysis (IT)',        desc: 'Our team analyzes your needs and requirements.' },
  { value: 2, short: 'Strategy',       label: '2 - Market Study (Marketing)',   desc: 'We study your market and define the strategy.' },
  { value: 3, short: 'Prospecting',    label: '3 - Prospecting (Commercial)',   desc: 'Our commercial team starts the prospecting phase.' },
  { value: 4, short: 'Contract',       label: '4 - Contract (Legal)',           desc: 'Contracts and legal documents are prepared and signed.' },
  { value: 5, short: 'Implementation', label: '5 - Implementation (IT)',        desc: 'Our IT team implements the solution.' },
  { value: 6, short: 'Closure',        label: '6 - Closure (DG)',               desc: 'The project is reviewed and officially closed by the DG.' },
];

const ProgressBar = ({ currentStep, t }) => {
  const step = currentStep || 1;
  const isFinished = step === 6;

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginTop: '10px' }}>
      {PROJECT_STEPS.map((s) => {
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

const StepTimeline = ({ currentStep, t }) => {
  const step = currentStep || 1;
  const isFinished = step === 6;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
      {PROJECT_STEPS.map((s, i) => {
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
                color: done ? '#34d399' : active ? '#818cf8' : t.textMuted,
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
  const [screenshots, setScreenshots] = useState([]);
  const [previewImage, setPreviewImage] = useState(null);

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
    try {
      const ssRes = await api.get('/screenshots/' + sale.id);
      setScreenshots(ssRes.data);
    } catch (err) {
      setScreenshots([]);
    }
  };

  const printDocument = async (sale, type) => {
    let clientData = null;
    try {
      const res = await api.get('/clients/' + user.client_id);
      clientData = res.data;
    } catch (err) {
      console.error(err);
    }

    const useWhiteLabel = clientData?.white_label;
    const logoUrl = (useWhiteLabel && clientData?.company_logo) ? clientData.company_logo : window.location.origin + '/logo.png';
    const agencyName = (useWhiteLabel && clientData?.company_name) ? clientData.company_name : 'CrmAgency';
    const agencyStatus = (useWhiteLabel && clientData?.company_status) ? clientData.company_status : '';
    const agencyAddress = (useWhiteLabel && clientData?.company_address) ? clientData.company_address : '123 Business Street';
    const agencyEmail = (useWhiteLabel && clientData?.company_email) ? clientData.company_email : 'contact@crmagency.com';
    const agencyPhone = (useWhiteLabel && clientData?.company_phone) ? clientData.company_phone : '';
    const agencyWebsite = (useWhiteLabel && clientData?.company_website) ? clientData.company_website : '';

    const isInvoice = type === 'deposit' || type === 'final';
    const isDeposit = type === 'deposit';
    const invoiceAmount = isInvoice 
      ? (isDeposit ? parseFloat(sale.deposit_amount) : parseFloat(sale.amount) - parseFloat(sale.deposit_amount))
      : 0;

    const title = type === 'contract' 
      ? 'SERVICE CONTRACT' 
      : (isDeposit ? 'DEPOSIT INVOICE (30%)' : 'FINAL INVOICE (70%)');
      
    const docNumber = `DOC-${new Date().getFullYear()}-${sale.id}${isDeposit ? '-D' : isInvoice ? '-F' : '-C'}`;

    const win = window.open('', '_blank');
    win.document.write(`
      <html>
        <head>
          <title>${title}</title>
          <style>
            body { font-family: sans-serif; padding: 40px; line-height: 1.6; color: #333; }
            .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #f3f4f6; padding-bottom: 20px; margin-bottom: 30px; }
            .logo { height: 80px; object-fit: contain; }
            .agency-info { text-align: right; font-size: 12px; }
            h1 { text-align: center; color: ${isInvoice ? '#6366f1' : '#333'}; margin-bottom: 30px; }
            .section { margin-bottom: 20px; }
            .table { width: 100%; border-collapse: collapse; margin: 20px 0; }
            .table th, .table td { border: 1px solid #ddd; padding: 12px; text-align: left; }
            .table th { background: #f3f4f6; }
            .total { font-size: 20px; font-weight: bold; text-align: right; margin-top: 20px; }
            .footer { margin-top: 60px; display: flex; justify-content: space-between; font-size: 12px; color: #666; }
            .signature { display: flex; justify-content: space-between; margin-top: 60px; }
          </style>
        </head>
        <body>
          <div class="header">
            <img src="${logoUrl}" class="logo" alt="Logo" />
            <div class="agency-info">
              <strong>${agencyName}</strong><br>
              ${agencyStatus ? agencyStatus + '<br>' : ''}
              ${agencyAddress}<br>
              ${agencyEmail}<br>
              ${agencyPhone ? agencyPhone + '<br>' : ''}
              ${agencyWebsite ? agencyWebsite : ''}
            </div>
          </div>

          <h1>${title}</h1>
          <div style="text-align: right; font-size: 12px; color: #666; margin-bottom: 20px;">N°: ${docNumber}</div>

          <div class="section">
            <strong>Client:</strong> ${sale.client?.name || user.name}<br>
            <strong>Project:</strong> ${sale.title}<br>
            <strong>Date:</strong> ${new Date().toLocaleDateString('en-GB')}<br>
            ${isInvoice ? `<strong>Total Amount:</strong> ${convertCurrency(sale.amount, 'USD')} / ${convertCurrency(sale.amount, 'EUR')} / ${convertCurrency(sale.amount, 'XAF')} / ${convertCurrency(sale.amount, 'RUB')} / ${convertCurrency(sale.amount, 'CNY')}<br>` : ''}
            ${isInvoice ? `<strong>Deposit (30%):</strong> ${convertCurrency(sale.deposit_amount, 'USD')}<br>` : ''}
          </div>

          ${isInvoice ? `
            <table class="table">
              <thead>
                <tr>
                  <th>Description</th>
                  <th>Amount</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>${sale.title} - ${isDeposit ? 'Deposit (30%)' : 'Final Payment (70%)'}</td>
                  <td>${convertCurrency(invoiceAmount, 'USD')} / ${convertCurrency(invoiceAmount, 'EUR')} / ${convertCurrency(invoiceAmount, 'XAF')} / ${convertCurrency(invoiceAmount, 'RUB')} / ${convertCurrency(invoiceAmount, 'CNY')}</td>
                </tr>
              </tbody>
            </table>
            <div class="total">Total: ${convertCurrency(invoiceAmount, 'USD')} / ${convertCurrency(invoiceAmount, 'EUR')} / ${convertCurrency(invoiceAmount, 'XAF')} / ${convertCurrency(invoiceAmount, 'RUB')} / ${convertCurrency(invoiceAmount, 'CNY')}</div>
            <div class="footer">
              <div>Thank you for your business!</div>
            </div>
          ` : `
            <div class="section">
              <p>Both parties agree to the terms and conditions of this service contract. The deposit is non-refundable and confirms the start of the project.</p>
            </div>
            <div class="signature">
              <div>Signature (Agency): _________________</div>
              <div>Signature (Client): _________________</div>
            </div>
          `}
        </body>
      </html>
    `);
    win.document.close();
    setTimeout(() => win.print(), 500);
  };

  if (loading) return <p style={{ color: t.textMuted, padding: '20px' }}>Loading your projects...</p>;

  return (
    <div style={{ display: 'flex', gap: '20px' }}>
      {previewImage && (
        <div 
          onClick={() => setPreviewImage(null)}
          style={{
            position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
            background: 'rgba(0,0,0,0.8)', zIndex: 9999, display: 'flex',
            alignItems: 'center', justifyContent: 'center', cursor: 'pointer'
          }}
        >
          <img src={previewImage} alt="Preview" style={{ maxWidth: '90%', maxHeight: '90%', objectFit: 'contain', borderRadius: '8px' }} />
          <button 
            onClick={() => setPreviewImage(null)}
            style={{ position: 'absolute', top: '20px', right: '20px', background: '#fff', border: 'none', borderRadius: '50%', width: '40px', height: '40px', fontSize: '20px', cursor: 'pointer', fontWeight: 'bold' }}
          >
            ×
          </button>
        </div>
      )}

      <div style={{ flex: 1 }}>
        <div style={{ marginBottom: '24px' }}>
          <h2 style={{ fontSize: '24px', fontWeight: '500', color: t.textPrimary }}>Welcome, {user.name}</h2>
          <p style={{ fontSize: '14px', color: t.textMuted, marginTop: '4px' }}>Here is an overview of your projects and requests.</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
          <div style={{ background: t.surface, border: '0.5px solid ' + t.border, borderRadius: '12px', padding: '20px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: '500', color: t.textPrimary, marginBottom: '16px' }}>My Projects</h3>

            {sales.length === 0 && <p style={{ fontSize: '13px', color: t.textMuted }}>No active projects yet.</p>}

            {sales.map(sale => {
              const step = sale.current_step || 1;
              const isFinished = step === 6;
              const clientBadge = isFinished
                ? { bg: '#064e3b', color: '#34d399', label: 'COMPLETED' }
                : { bg: '#1e3a5f', color: '#60a5fa', label: 'IN PROGRESS' };
              const pct = Math.round((step / 6) * 100);
              const currentStepObj = PROJECT_STEPS.find(s => s.value === step);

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
                    <span style={{ fontSize: '11px', padding: '2px 8px', borderRadius: '20px', fontWeight: '500', background: clientBadge.bg, color: clientBadge.color }}>
                      {clientBadge.label}
                    </span>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', marginBottom: '4px' }}>
                    <span style={{ fontSize: '12px', color: t.textMuted }}>Amount:</span>
                    <span style={{ fontSize: '11px', color: t.textMuted }}>{convertCurrency(sale.amount, 'USD')}</span>
                    <span style={{ fontSize: '11px', color: t.textMuted }}>{convertCurrency(sale.amount, 'EUR')}</span>
                    <span style={{ fontSize: '11px', color: t.textMuted }}>{convertCurrency(sale.amount, 'XAF')}</span>
                    <span style={{ fontSize: '11px', color: t.textMuted }}>{convertCurrency(sale.amount, 'RUB')}</span>
                    <span style={{ fontSize: '11px', color: t.textMuted }}>{convertCurrency(sale.amount, 'CNY')}</span>
                  </div>

                  <div style={{ fontSize: '12px', color: t.textMuted }}>Date: {sale.deal_date ? new Date(sale.deal_date).toLocaleDateString('en-GB') : '—'}</div>

                  <div style={{ marginTop: '12px', paddingTop: '10px', borderTop: '0.5px solid ' + t.border }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2px' }}>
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

      {selectedSale && (
        <div style={{ width: '340px', flexShrink: 0, background: t.surface, border: '0.5px solid ' + t.border, borderRadius: '12px', padding: '20px', height: 'fit-content', position: 'sticky', top: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: '500', color: t.textPrimary }}>{selectedSale.title}</h3>
            <button onClick={() => setSelectedSale(null)} style={{ background: 'none', border: 'none', fontSize: '18px', color: t.textMuted, cursor: 'pointer' }}>×</button>
          </div>

          <div style={{ marginBottom: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
              <span style={{ fontSize: '12px', color: t.textMuted }}>Amount</span>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '12px', fontWeight: '500', color: '#34d399' }}>{convertCurrency(selectedSale.amount, 'USD')}</div>
                <div style={{ fontSize: '11px', color: t.textMuted }}>{convertCurrency(selectedSale.amount, 'EUR')}</div>
                <div style={{ fontSize: '11px', color: t.textMuted }}>{convertCurrency(selectedSale.amount, 'XAF')}</div>
                <div style={{ fontSize: '11px', color: t.textMuted }}>{convertCurrency(selectedSale.amount, 'RUB')}</div>
                <div style={{ fontSize: '11px', color: t.textMuted }}>{convertCurrency(selectedSale.amount, 'CNY')}</div>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span style={{ fontSize: '12px', color: t.textMuted }}>Deposit (30%)</span>
              <span style={{ fontSize: '12px', fontWeight: '500', color: selectedSale.deposit_paid ? '#34d399' : '#f59e0b' }}>
                {selectedSale.deposit_paid ? 'Paid' : 'Pending'}
              </span>
            </div>
          </div>

          <div style={{ borderTop: '0.5px solid ' + t.border, paddingTop: '16px', marginBottom: '16px' }}>
            <div style={{ fontSize: '11px', fontWeight: '500', color: t.textMuted, textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: '12px' }}>
              Project Progress ({Math.round(((selectedSale.current_step || 1) / 6) * 100)}%)
            </div>
            <StepTimeline currentStep={selectedSale.current_step || 1} t={t} />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px' }}>
            {selectedSale.status === 'contract_signed' && (
              <button onClick={() => printDocument(selectedSale, 'contract')} style={{ width: '100%', padding: '10px', background: '#c084fc', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '13px', fontWeight: '500', cursor: 'pointer' }}>
                Print Contract PDF
              </button>
            )}

            {selectedSale.deposit_paid && (
              <button onClick={() => printDocument(selectedSale, 'deposit')} style={{ width: '100%', padding: '10px', background: '#60a5fa', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '13px', fontWeight: '500', cursor: 'pointer' }}>
                Print Deposit Invoice (30%)
              </button>
            )}

            {selectedSale.status === 'won' && (
              <button onClick={() => printDocument(selectedSale, 'final')} style={{ width: '100%', padding: '10px', background: '#34d399', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '13px', fontWeight: '500', cursor: 'pointer' }}>
                Print Final Invoice (70%)
              </button>
            )}
          </div>

          {screenshots.length > 0 && (
            <div style={{ borderTop: '0.5px solid ' + t.border, paddingTop: '16px', marginBottom: '16px' }}>
              <div style={{ fontSize: '11px', fontWeight: '500', color: t.textMuted, textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: '12px' }}>Screenshots</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
                {screenshots.map(ss => (
                  <div 
                    key={ss.id} 
                    onClick={() => setPreviewImage(ss.image_url)}
                    style={{ cursor: 'pointer' }}
                  >
                    <img 
                      src={ss.image_url} 
                      alt="Screenshot" 
                      style={{ width: '100%', height: '60px', objectFit: 'cover', borderRadius: '6px', border: '0.5px solid ' + t.border, transition: 'transform .2s' }} 
                      onMouseOver={e => e.currentTarget.style.transform = 'scale(1.05)'}
                      onMouseOut={e => e.currentTarget.style.transform = 'scale(1)'}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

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