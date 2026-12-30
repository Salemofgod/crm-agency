import { useEffect, useState } from 'react';
import api from '../api/api';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { themes } from '../theme';
import { convertCurrency, convertToUSD } from '../utils/currency';
import CurrencySelector from '../components/CurrencySelector';

const columns = [
  { key:'pending',         label:'pending',         color:'#f59e0b' },
  { key:'in_progress',     label:'inProgress',      color:'#60a5fa' },
  { key:'contract_signed', label:'contractSigned',  color:'#c084fc' },
  { key:'won',             label:'won',             color:'#34d399' },
  { key:'lost',            label:'lost',            color:'#f87171' },
  { key:'cancelled',       label:'cancelled',       color:'#f87171' },
];

const statusStyle = {
  won:             { bg:'#064e3b', color:'#34d399' },
  lost:            { bg:'#3b0f0f', color:'#f87171' },
  pending:         { bg:'#3b2100', color:'#f59e0b' },
  in_progress:     { bg:'#1e3a5f', color:'#60a5fa' },
  contract_signed: { bg:'#3b0764', color:'#c084fc' },
  cancelled:       { bg:'#3b0f0f', color:'#f87171' },
  expired:         { bg:'#3b0f0f', color:'#f87171' },
};

const isSaleExpired = (sale) => {
  const today = new Date(); today.setHours(0, 0, 0, 0);

  if (sale.status === 'contract_signed' || sale.status === 'won') {
    if (sale.contract_expiration && new Date(sale.contract_expiration) < today) return true;
    return false;
  }

  if (sale.status === 'pending' || sale.status === 'in_progress') {
    if (sale.sale_deadline && new Date(sale.sale_deadline) < today) return true;
    return false;
  }

  return false;
};

const Sales = () => {
  const { user } = useAuth();
  const { dark } = useTheme();
  const { t: tr } = useLanguage();
  const t = themes[dark ? 'dark' : 'light'];

  const isViewer = user?.role === 'viewer';
  const isAdmin  = user?.role === 'admin';
  const isDg     = user?.role === 'dg';
  const isAccountant = user?.role === 'accountant';

  const [sales,        setSales]        = useState([]);
  const [clients,      setClients]      = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [showForm,     setShowForm]     = useState(false);
  const [editId,       setEditId]       = useState(null);
  const [selected,     setSelected]     = useState(null);
  const [filterPeriod, setFilterPeriod] = useState('all');
  const [currency,     setCurrency]     = useState('USD');

  const [form, setForm] = useState({
    title:'', client_id:'', amount:'', status:'pending', description:'', deal_date:'',
    deposit_amount: 0, deposit_paid: false,
    project_duration:'', contract_deadline:'', contract_expiration:'', sale_deadline:''
  });

  const fetchAll = async () => {
    try {
      const [saleRes, clientRes] = await Promise.all([
        api.get('/sales'),
        api.get('/clients'),
      ]);
      setSales(saleRes.data);
      setClients(clientRes.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchAll(); }, []);

  const resetForm = () => {
    setForm({
      title:'', client_id:'', amount:'', status:'pending', description:'', deal_date:'',
      deposit_amount: 0, deposit_paid: false,
      project_duration:'', contract_deadline:'', contract_expiration:'', sale_deadline:''
    });
    setEditId(null);
    setShowForm(false);
  };

  const handleAmountChange = (e) => {
    const newAmount = e.target.value;
    const calculatedDeposit = newAmount ? (parseFloat(newAmount) * 0.30).toFixed(2) : 0;
    setForm({ ...form, amount: newAmount, deposit_amount: calculatedDeposit });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const amountInUSD = convertToUSD(form.amount, currency);
      const depositInUSD = amountInUSD * 0.30;
      const payload = {
        ...form,
        amount: amountInUSD,
        deposit_amount: depositInUSD,
        project_duration: form.project_duration ? parseInt(form.project_duration) : null,
        contract_deadline: form.contract_deadline || null,
        contract_expiration: form.contract_expiration || null,
        sale_deadline: form.sale_deadline || null,
      };
      if (editId) { await api.put('/sales/' + editId, payload); }
      else        { await api.post('/sales', payload); }
      resetForm(); fetchAll();
    } catch (err) { alert(err.response?.data?.message || 'Error.'); }
  };

  const moveDeal = async (sale, newStatus) => {
    if (isViewer || isDg) return;
    if (newStatus === 'contract_signed' && !sale.deposit_paid) {
      alert("You must record the deposit payment before signing the contract.");
      return;
    }
    if (newStatus === 'won' && sale.status !== 'contract_signed') {
      alert("The contract must be signed before marking this deal as 'Won'.");
      return;
    }
    try {
      await api.put('/sales/' + sale.id, { ...sale, client_id: sale.client_id, status: newStatus });
      fetchAll();
    } catch (err) { alert(err.response?.data?.message || 'Error.'); }
  };

  const cancelContract = async (sale) => {
    if (!window.confirm(tr('cancelConfirm'))) return;
    try {
      await api.put('/sales/' + sale.id, { ...sale, status: 'cancelled' });
      fetchAll();
      setSelected(null);
    } catch (err) { alert('Error cancelling contract.'); }
  };

  const printDocument = (sale, type) => {
    const client = clients.find(c => c.id === sale.client_id);
    const useWhiteLabel = client?.white_label;
    const logoUrl = (useWhiteLabel && client?.company_logo) ? client.company_logo : window.location.origin + '/logo.png';
    const agencyName = (useWhiteLabel && client?.company_name) ? client.company_name : 'CrmAgency';
    const agencyStatus = (useWhiteLabel && client?.company_status) ? client.company_status : '';
    const agencyAddress = (useWhiteLabel && client?.company_address) ? client.company_address : '123 Business Street';
    const agencyEmail = (useWhiteLabel && client?.company_email) ? client.company_email : 'contact@crmagency.com';
    const agencyPhone = (useWhiteLabel && client?.company_phone) ? client.company_phone : '';
    const agencyWebsite = (useWhiteLabel && client?.company_website) ? client.company_website : '';

    const isInvoice = type === 'deposit' || type === 'final';
    const isDeposit = type === 'deposit';
    const invoiceAmount = isInvoice ? (isDeposit ? parseFloat(sale.deposit_amount) : parseFloat(sale.amount) - parseFloat(sale.deposit_amount)) : 0;
    const title = type === 'contract' ? 'SERVICE CONTRACT' : (isDeposit ? 'DEPOSIT INVOICE (30%)' : 'FINAL INVOICE (70%)');
    const docNumber = `DOC-${new Date().getFullYear()}-${sale.id}${isDeposit ? '-D' : isInvoice ? '-F' : '-C'}`;

    const win = window.open('', '_blank');
    win.document.write(`
      <html>
        <head><title>${title}</title><style>body { font-family: sans-serif; padding: 40px; line-height: 1.6; color: #333; } .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #f3f4f6; padding-bottom: 20px; margin-bottom: 30px; } .logo { height: 80px; object-fit: contain; } .agency-info { text-align: right; font-size: 12px; } h1 { text-align: center; color: ${isInvoice ? '#6366f1' : '#333'}; margin-bottom: 30px; } .section { margin-bottom: 20px; } .table { width: 100%; border-collapse: collapse; margin: 20px 0; } .table th, .table td { border: 1px solid #ddd; padding: 12px; text-align: left; } .table th { background: #f3f4f6; } .total { font-size: 20px; font-weight: bold; text-align: right; margin-top: 20px; } .footer { margin-top: 60px; display: flex; justify-content: space-between; font-size: 12px; color: #666; } .signature { display: flex; justify-content: space-between; margin-top: 60px; }</style></head>
        <body>
          <div class="header"><img src="${logoUrl}" class="logo" alt="Logo" /><div class="agency-info"><strong>${agencyName}</strong><br>${agencyStatus ? agencyStatus + '<br>' : ''}${agencyAddress}<br>${agencyEmail}<br>${agencyPhone ? agencyPhone + '<br>' : ''}${agencyWebsite ? agencyWebsite : ''}</div></div>
          <h1>${title}</h1>
          <div style="text-align: right; font-size: 12px; color: #666; margin-bottom: 20px;">N°: ${docNumber}</div>
          <div class="section"><strong>Client:</strong> ${sale.client?.name || 'N/A'}<br><strong>Project:</strong> ${sale.title}<br><strong>Date:</strong> ${new Date().toLocaleDateString('en-GB')}<br>${isInvoice ? `<strong>Total Amount:</strong> ${convertCurrency(sale.amount, currency)}<br>` : ''}${isInvoice ? `<strong>Deposit (30%):</strong> ${convertCurrency(sale.deposit_amount, currency)}<br>` : ''}</div>
          ${isInvoice ? `<table class="table"><thead><tr><th>Description</th><th>Amount</th></tr></thead><tbody><tr><td>${sale.title} - ${isDeposit ? 'Deposit (30%)' : 'Final Payment (70%)'}</td><td>${convertCurrency(invoiceAmount, currency)}</td></tr></tbody></table><div class="total">Total: ${convertCurrency(invoiceAmount, currency)}</div><div class="footer"><div>Thank you for your business!</div></div>` : `<div class="section"><p>Both parties agree to the terms and conditions of this service contract.</p></div><div class="signature"><div>Signature (Agency): _________________</div><div>Signature (Client): _________________</div></div>`}
        </body>
      </html>
    `);
    win.document.close();
    setTimeout(() => win.print(), 500);
  };

  const handleDelete = async (id) => {
    if (!window.confirm(tr('deleteDeal'))) return;
    try { await api.delete('/sales/' + id); fetchAll(); setSelected(null); }
    catch (err) { alert(err.response?.data?.message || 'Error.'); }
  };

  const exportCSV = () => {
    const headers = ['Title','Client','Amount','Status','Date', 'Deposit Amount', 'Deposit Paid', 'Project Duration', 'Contract Deadline', 'Contract Expiration', 'Sale Deadline'];
    const rows = sales.map(s => {
      const dateFormatted = s.deal_date ? new Date(s.deal_date).toLocaleDateString('en-GB').split('/').join('-') : '';
      return [
        '"' + (s.title || '').replace(/"/g, '""') + '"',
        '"' + (s.client?.name || '').replace(/"/g, '""') + '"',
        s.amount, s.status, dateFormatted,
        s.deposit_amount || 0, s.deposit_paid ? 'Yes' : 'No',
        s.project_duration || '',
        s.contract_deadline || '',
        s.contract_expiration || '',
        s.sale_deadline || ''
      ];
    });
    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\r\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href = url; a.download = 'sales_export.csv'; a.click();
  };

  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const filteredSales = sales.filter(s => {
    if (filterPeriod === 'all') return true;
    if (!s.deal_date) return false;
    const d = new Date(s.deal_date); d.setHours(0, 0, 0, 0);
    if (filterPeriod === 'week') { const w = new Date(now); w.setDate(w.getDate() - 7); return d >= w && d <= now; }
    if (filterPeriod === 'month') { return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear(); }
    if (filterPeriod === 'quarter') { const q = new Date(now); q.setMonth(q.getMonth() - 3); return d >= q && d <= now; }
    return true;
  });

  const totalRevenue = sales.filter(s=>s.status==='won').reduce((sum,s)=>sum+parseFloat(s.amount||0),0);
  const pipeline     = sales.filter(s=>s.status==='in_progress').reduce((sum,s)=>sum+parseFloat(s.amount||0),0);
  const winRate      = sales.length > 0 ? Math.round(sales.filter(s=>s.status==='won').length/sales.length*100) : 0;

  if (loading) return <p style={{ color: t.textMuted, padding:'20px' }}>{tr('loading')}</p>;

  return (
    <div style={{ display:'flex', gap:'20px' }}>
      <div style={{ flex:1, minWidth:0 }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'16px' }}>
          <div>
            <h2 style={{ fontSize:'20px', fontWeight:'500', color: t.textPrimary }}>{tr('sales')}</h2>
            <p style={{ fontSize:'13px', color: t.textMuted, marginTop:'2px' }}>{sales.length} {tr('dealsWon').toLowerCase()}</p>
          </div>
          <div style={{ display:'flex', gap:'8px', alignItems: 'center' }}>
            <CurrencySelector selected={currency} onChange={setCurrency} t={t} />
            <button onClick={exportCSV} style={{ padding:'9px 14px', background: t.surface, border:'0.5px solid '+t.border, borderRadius:'8px', fontSize:'13px', color: t.textSecond, cursor:'pointer' }}>{tr('exportCSV')}</button>
            {!isViewer && !isDg && !isAccountant && (
              <button onClick={() => { resetForm(); setShowForm(!showForm); }} style={{ padding:'9px 18px', background:'#6366f1', color:'#fff', border:'none', borderRadius:'8px', fontSize:'13px', fontWeight:'500', cursor:'pointer' }}>{tr('addDeal')}</button>
            )}
          </div>
        </div>

        <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:'10px', marginBottom:'16px' }}>
          <div style={{ background: t.surface, border:'0.5px solid '+t.border, borderRadius:'10px', padding:'14px', position:'relative', overflow:'hidden' }}>
            <div style={{ position:'absolute', top:0, left:0, width:'3px', height:'100%', background:'#34d399' }} />
            <div style={{ fontSize:'11px', color: t.textMuted, textTransform:'uppercase', letterSpacing:'.06em', marginBottom:'4px' }}>{tr('totalRevenue')}</div>
            <div style={{ fontSize: '18px', fontWeight: '500', color: t.textPrimary }}>{convertCurrency(totalRevenue, currency)}</div>
          </div>
          <div style={{ background: t.surface, border:'0.5px solid '+t.border, borderRadius:'10px', padding:'14px', position:'relative', overflow:'hidden' }}>
            <div style={{ position:'absolute', top:0, left:0, width:'3px', height:'100%', background:'#60a5fa' }} />
            <div style={{ fontSize:'11px', color: t.textMuted, textTransform:'uppercase', letterSpacing:'.06em', marginBottom:'4px' }}>{tr('pipeline')}</div>
            <div style={{ fontSize: '18px', fontWeight: '500', color: t.textPrimary }}>{convertCurrency(pipeline, currency)}</div>
          </div>
          <div style={{ background: t.surface, border:'0.5px solid '+t.border, borderRadius:'10px', padding:'14px', position:'relative', overflow:'hidden' }}>
            <div style={{ position:'absolute', top:0, left:0, width:'3px', height:'100%', background:'#6366f1' }} />
            <div style={{ fontSize:'11px', color: t.textMuted, textTransform:'uppercase', letterSpacing:'.06em', marginBottom:'4px' }}>{tr('winRate')}</div>
            <div style={{ fontSize:'18px', fontWeight:'500', color: t.textPrimary }}>{winRate}%</div>
          </div>
        </div>

        <div style={{ display:'flex', gap:'8px', marginBottom:'14px', alignItems:'center' }}>
          <span style={{ fontSize:'12px', color: t.textMuted }}>{tr('period')}:</span>
          {[['all',tr('allTime')],['week',tr('thisWeek')],['month',tr('thisMonth')],['quarter',tr('thisQuarter')]].map(([key,label]) => (
            <button key={key} onClick={() => setFilterPeriod(key)} style={{
              padding:'5px 12px', borderRadius:'20px', fontSize:'12px', cursor:'pointer',
              background: filterPeriod===key ? '#6366f1' : t.surface,
              color:      filterPeriod===key ? '#fff'    : t.textSecond,
              border:     filterPeriod===key ? 'none'    : '0.5px solid '+t.border,
            }}>{label}</button>
          ))}
        </div>

        {(isViewer || isDg) && (
          <div style={{ padding:'10px 14px', background:'#1e3a5f', border:'0.5px solid #60a5fa', borderRadius:'8px', marginBottom:'14px', fontSize:'12px', color:'#60a5fa' }}>
            {isViewer ? 'You have read-only access.' : 'As General Director, you have read-only global access to sales.'}
          </div>
        )}

        {showForm && !isViewer && !isDg && !isAccountant && (
          <div style={{ background: t.surface, border:'0.5px solid '+t.border, borderRadius:'10px', padding:'20px', marginBottom:'16px' }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'16px' }}>
              <span style={{ fontSize:'14px', fontWeight:'500', color: t.textPrimary }}>{editId ? tr('editDeal') : tr('newDeal')}</span>
              <button onClick={resetForm} style={{ background:'transparent', border:'0.5px solid '+t.border, borderRadius:'6px', padding:'5px 12px', fontSize:'12px', color: t.textSecond, cursor:'pointer' }}>{tr('cancel')}</button>
            </div>
            <form onSubmit={handleSubmit} style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'14px' }}>
              <div style={{ display:'flex', flexDirection:'column', gap:'6px' }}>
                <label style={{ fontSize:'11px', color: t.textMuted, textTransform:'uppercase', letterSpacing:'.05em' }}>{tr('title')} *</label>
                <input value={form.title} onChange={e=>setForm({...form,title:e.target.value})} style={{ padding:'9px 12px', background: t.inputBg, border:'0.5px solid '+t.border, borderRadius:'8px', fontSize:'13px', color: t.textPrimary, outline:'none' }} required placeholder={tr('dealTitlePlaceholder')} />
              </div>
              <div style={{ display:'flex', flexDirection:'column', gap:'6px' }}>
                <label style={{ fontSize:'11px', color: t.textMuted, textTransform:'uppercase', letterSpacing:'.05em' }}>{tr('client')} *</label>
                <select value={form.client_id} onChange={e=>setForm({...form,client_id:e.target.value})} style={{ padding:'9px 12px', background: t.inputBg, border:'0.5px solid '+t.border, borderRadius:'8px', fontSize:'13px', color: t.textPrimary, outline:'none' }} required>
                  <option value="">{tr('selectClient')}</option>
                  {clients.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div style={{ display:'flex', flexDirection:'column', gap:'6px' }}>
                <label style={{ fontSize:'11px', color: t.textMuted, textTransform:'uppercase', letterSpacing:'.05em' }}>{tr('amount')} ({currency})</label>
                <input value={form.amount} onChange={handleAmountChange} style={{ padding:'9px 12px', background: t.inputBg, border:'0.5px solid '+t.border, borderRadius:'8px', fontSize:'13px', color: t.textPrimary, outline:'none' }} type="number" placeholder="5000" />
              </div>
              <div style={{ display:'flex', flexDirection:'column', gap:'6px' }}>
                <label style={{ fontSize:'11px', color: t.textMuted, textTransform:'uppercase', letterSpacing:'.05em' }}>{tr('depositAmount')}</label>
                <input value={form.deposit_amount} readOnly style={{ padding:'9px 12px', background: t.bg, border:'0.5px solid '+t.border, borderRadius:'8px', fontSize:'13px', color: '#34d399', outline:'none', cursor:'not-allowed', fontWeight:'500' }} type="number" />
              </div>
              <div style={{ display:'flex', alignItems:'center', gap:'8px', marginTop:'24px' }}>
                <input type="checkbox" checked={form.deposit_paid} onChange={e=>setForm({...form,deposit_paid:e.target.checked})} id="deposit_paid" style={{ width:'16px', height:'16px', cursor:'pointer' }} />
                <label htmlFor="deposit_paid" style={{ fontSize:'13px', color: t.textPrimary, cursor:'pointer' }}>{tr('depositPaid')}</label>
              </div>
              <div style={{ display:'flex', flexDirection:'column', gap:'6px' }}>
                <label style={{ fontSize:'11px', color: t.textMuted, textTransform:'uppercase', letterSpacing:'.05em' }}>{tr('status')}</label>
                <select value={form.status} onChange={e=>setForm({...form,status:e.target.value})} style={{ padding:'9px 12px', background: t.inputBg, border:'0.5px solid '+t.border, borderRadius:'8px', fontSize:'13px', color: t.textPrimary, outline:'none' }}>
                  {columns.map(c=><option key={c.key} value={c.key}>{tr(c.label)}</option>)}
                </select>
              </div>
              <div style={{ display:'flex', flexDirection:'column', gap:'6px' }}>
                <label style={{ fontSize:'11px', color: t.textMuted, textTransform:'uppercase', letterSpacing:'.05em' }}>{tr('date')}</label>
                <input value={form.deal_date} onChange={e=>setForm({...form,deal_date:e.target.value})} style={{ padding:'9px 12px', background: t.inputBg, border:'0.5px solid '+t.border, borderRadius:'8px', fontSize:'13px', color: t.textPrimary, outline:'none' }} type="date" />
              </div>

              <div style={{ display:'flex', flexDirection:'column', gap:'6px' }}>
                <label style={{ fontSize:'11px', color: t.textMuted, textTransform:'uppercase', letterSpacing:'.05em' }}>{tr('projectDuration')}</label>
                <input value={form.project_duration || ''} onChange={e=>setForm({...form, project_duration: e.target.value})} style={{ padding:'9px 12px', background: t.inputBg, border:'0.5px solid '+t.border, borderRadius:'8px', fontSize:'13px', color: t.textPrimary, outline:'none' }} type="number" min="0" placeholder="30" />
              </div>
              <div style={{ display:'flex', flexDirection:'column', gap:'6px' }}>
                <label style={{ fontSize:'11px', color: t.textMuted, textTransform:'uppercase', letterSpacing:'.05em' }}>{tr('contractDeadline')}</label>
                <input value={form.contract_deadline || ''} onChange={e=>setForm({...form, contract_deadline: e.target.value})} style={{ padding:'9px 12px', background: t.inputBg, border:'0.5px solid '+t.border, borderRadius:'8px', fontSize:'13px', color: t.textPrimary, outline:'none' }} type="date" />
              </div>
              <div style={{ display:'flex', flexDirection:'column', gap:'6px' }}>
                <label style={{ fontSize:'11px', color: t.textMuted, textTransform:'uppercase', letterSpacing:'.05em' }}>{tr('contractExpiration')}</label>
                <input value={form.contract_expiration || ''} onChange={e=>setForm({...form, contract_expiration: e.target.value})} style={{ padding:'9px 12px', background: t.inputBg, border:'0.5px solid '+t.border, borderRadius:'8px', fontSize:'13px', color: t.textPrimary, outline:'none' }} type="date" />
              </div>
              <div style={{ display:'flex', flexDirection:'column', gap:'6px' }}>
                <label style={{ fontSize:'11px', color: t.textMuted, textTransform:'uppercase', letterSpacing:'.05em' }}>{tr('saleDeadline')}</label>
                <input value={form.sale_deadline || ''} onChange={e=>setForm({...form, sale_deadline: e.target.value})} style={{ padding:'9px 12px', background: t.inputBg, border:'0.5px solid '+t.border, borderRadius:'8px', fontSize:'13px', color: t.textPrimary, outline:'none' }} type="date" />
              </div>

              <div style={{ display:'flex', flexDirection:'column', gap:'6px', gridColumn:'1 / -1' }}>
                <label style={{ fontSize:'11px', color: t.textMuted, textTransform:'uppercase', letterSpacing:'.05em' }}>{tr('description')}</label>
                <input value={form.description} onChange={e=>setForm({...form,description:e.target.value})} style={{ padding:'9px 12px', background: t.inputBg, border:'0.5px solid '+t.border, borderRadius:'8px', fontSize:'13px', color: t.textPrimary, outline:'none' }} placeholder={tr('dealDescriptionPlaceholder')} />
              </div>
              <div style={{ gridColumn:'1 / -1' }}>
                <button type="submit" style={{ padding:'9px 18px', background:'#6366f1', color:'#fff', border:'none', borderRadius:'8px', fontSize:'13px', fontWeight:'500', cursor:'pointer' }}>{tr('saveDeal')}</button>
              </div>
            </form>
          </div>
        )}

        <div style={{ display:'grid', gridTemplateColumns:'repeat(6,1fr)', gap:'10px' }}>
          {columns.map(col => {
            const colDeals = filteredSales.filter(d => d.status === col.key);
            const colTotal = colDeals.reduce((sum,d) => sum+parseFloat(d.amount||0), 0);
            return (
              <div key={col.key} style={{ background: t.surface, border:'0.5px solid '+t.border, borderRadius:'10px', padding:'12px', minHeight:'300px' }}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'4px' }}>
                  <div style={{ display:'flex', alignItems:'center', gap:'6px' }}>
                    <div style={{ width:'8px', height:'8px', borderRadius:'50%', background: col.color }} />
                    <span style={{ fontSize:'11px', fontWeight:'500', color: t.textPrimary }}>{tr(col.label)}</span>
                  </div>
                  <span style={{ fontSize:'10px', color: t.textMuted, background: t.bg, borderRadius:'20px', padding:'1px 6px' }}>{colDeals.length}</span>
                </div>
                <div style={{ fontSize:'10px', color: t.textMuted, marginBottom:'12px' }}>{convertCurrency(colTotal, currency)}</div>

                {colDeals.map(deal => {
                  const expired = isSaleExpired(deal);
                  return (
                    <div key={deal.id} onClick={() => setSelected(deal)} style={{ background: t.bg, border:'0.5px solid '+t.border, borderLeft:'3px solid '+(expired ? '#f87171' : col.color), borderRadius:'8px', padding:'10px', marginBottom:'8px', cursor:'pointer' }}>
                      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'4px' }}>
                        <div style={{ fontSize:'12px', fontWeight:'500', color: t.textPrimary }}>{deal.title}</div>
                        {expired && (
                          <span style={{ fontSize:'9px', padding:'1px 6px', borderRadius:'20px', fontWeight:'500', background:'#3b0f0f', color:'#f87171' }}>
                            {tr('expired')}
                          </span>
                        )}
                      </div>
                      <div style={{ fontSize:'11px', color:'#6366f1', marginBottom:'6px' }}>{deal.client?.name}</div>
                      <div style={{ fontSize:'10px', color: deal.deposit_paid ? '#34d399' : '#f59e0b', marginBottom:'6px', fontWeight:'500' }}>
                        {deal.deposit_paid ? tr('depositPaid') : tr('pending')}
                      </div>
                      <div style={{ fontSize:'12px', fontWeight:'500', color: t.textPrimary }}>
                        {convertCurrency(deal.amount, currency)}
                      </div>
                      {deal.deal_date && <span style={{ fontSize:'9px', color: t.textMuted }}>{new Date(deal.deal_date).toLocaleDateString('en-GB')}</span>}
                      {deal.project_duration && <div style={{ fontSize:'9px', color: t.textMuted }}>{deal.project_duration} j</div>}
                      {!isViewer && !isDg && !isAccountant && (
                        <div style={{ display:'flex', gap:'6px', marginTop:'10px', flexWrap:'wrap' }}>
                          {col.key !== 'pending'     && <button onClick={e=>{e.stopPropagation();moveDeal(deal,'pending');}}     style={{ padding:'5px 10px', background:'transparent', border:'0.5px solid '+t.border, borderRadius:'6px', fontSize:'12px', color: t.textMuted, cursor:'pointer' }}>{tr('pending')}</button>}
                          {col.key !== 'in_progress' && <button onClick={e=>{e.stopPropagation();moveDeal(deal,'in_progress');}} style={{ padding:'5px 10px', background:'transparent', border:'0.5px solid #60a5fa', borderRadius:'6px', fontSize:'12px', color:'#60a5fa', cursor:'pointer' }}>{tr('inProgress')}</button>}
                          {col.key !== 'contract_signed' && <button onClick={e=>{e.stopPropagation();moveDeal(deal,'contract_signed');}} style={{ padding:'5px 10px', background:'transparent', border:'0.5px solid #c084fc', borderRadius:'6px', fontSize:'12px', color:'#c084fc', cursor:'pointer' }}>{tr('contractSigned')}</button>}
                          {col.key !== 'won'         && <button onClick={e=>{e.stopPropagation();moveDeal(deal,'won');}}         style={{ padding:'5px 10px', background:'transparent', border:'0.5px solid #34d399', borderRadius:'6px', fontSize:'12px', color:'#34d399', cursor:'pointer' }}>{tr('won')}</button>}
                          {col.key !== 'lost'        && <button onClick={e=>{e.stopPropagation();moveDeal(deal,'lost');}}        style={{ padding:'5px 10px', background:'transparent', border:'0.5px solid #f87171', borderRadius:'6px', fontSize:'12px', color:'#f87171', cursor:'pointer' }}>{tr('lost')}</button>}
                        </div>
                      )}
                    </div>
                  );
                })}

                {colDeals.length === 0 && (
                  <div style={{ textAlign:'center', padding:'20px', fontSize:'11px', color: t.textMuted, border:'0.5px dashed '+t.border, borderRadius:'8px' }}>{tr('noClient')}</div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {selected && (() => {
        const expired = isSaleExpired(selected);
        const statusKey = expired ? 'expired' : selected.status;
        return (
          <div style={{ width:'320px', flexShrink:0, background: t.surface, border:'0.5px solid '+t.border, borderRadius:'12px', padding:'20px', height:'fit-content', position:'sticky', top:'20px' }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'16px' }}>
              <h3 style={{ fontSize:'14px', fontWeight:'500', color: t.textPrimary, flex:1, marginRight:'10px' }}>{selected.title}</h3>
              <button onClick={() => setSelected(null)} style={{ background:'none', border:'none', fontSize:'18px', color: t.textMuted, cursor:'pointer', lineHeight:1 }}>×</button>
            </div>

            <div style={{ background:'#064e3b', borderRadius:'8px', padding:'12px', marginBottom:'16px' }}>
              <div style={{ fontSize:'11px', color:'#34d399', textTransform:'uppercase', letterSpacing:'.06em' }}>{tr('projectAmount')}</div>
              <div style={{ fontSize:'20px', fontWeight:'600', color:'#34d399' }}>{convertCurrency(selected.amount, currency)}</div>
            </div>

            <div style={{ display:'flex', flexDirection:'column', gap:'8px', marginBottom:'16px' }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', paddingBottom:'8px', borderBottom:'0.5px solid '+t.border }}>
                <span style={{ fontSize:'12px', color: t.textMuted }}>{tr('client')}</span>
                <span style={{ fontSize:'13px', color: t.textPrimary }}>{selected.client?.name}</span>
              </div>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', paddingBottom:'8px', borderBottom:'0.5px solid '+t.border }}>
                <span style={{ fontSize:'12px', color: t.textMuted }}>{tr('depositLabel')}</span>
                <span style={{ fontSize:'12px', fontWeight:'500', color: selected.deposit_paid ? '#34d399' : '#f59e0b' }}>
                  {selected.deposit_paid ? tr('paid') : tr('pendingLabel')}
                </span>
              </div>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', paddingBottom:'8px', borderBottom:'0.5px solid '+t.border }}>
                <span style={{ fontSize:'12px', color: t.textMuted }}>{tr('status')}</span>
                <span style={{ ...statusStyle[statusKey], fontSize:'11px', padding:'3px 10px', borderRadius:'20px', fontWeight:'500', textTransform:'capitalize' }}>
                  {tr(statusKey.replace('_',''))}
                </span>
              </div>
              {selected.project_duration && (
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', paddingBottom:'8px', borderBottom:'0.5px solid '+t.border }}>
                  <span style={{ fontSize:'12px', color: t.textMuted }}>{tr('projectDuration')}</span>
                  <span style={{ fontSize:'12px', color: t.textPrimary }}>{selected.project_duration} {tr('days') || 'j'}</span>
                </div>
              )}
              {selected.contract_deadline && (
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', paddingBottom:'8px', borderBottom:'0.5px solid '+t.border }}>
                  <span style={{ fontSize:'12px', color: t.textMuted }}>{tr('contractDeadline')}</span>
                  <span style={{ fontSize:'12px', color: t.textPrimary }}>{new Date(selected.contract_deadline).toLocaleDateString('en-GB')}</span>
                </div>
              )}
              {selected.contract_expiration && (
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', paddingBottom:'8px', borderBottom:'0.5px solid '+t.border }}>
                  <span style={{ fontSize:'12px', color: t.textMuted }}>{tr('contractExpiration')}</span>
                  <span style={{ fontSize:'12px', color: t.textPrimary }}>{new Date(selected.contract_expiration).toLocaleDateString('en-GB')}</span>
                </div>
              )}
              {selected.sale_deadline && (
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', paddingBottom:'8px', borderBottom:'0.5px solid '+t.border }}>
                  <span style={{ fontSize:'12px', color: t.textMuted }}>{tr('saleDeadline')}</span>
                  <span style={{ fontSize:'12px', color: t.textPrimary }}>{new Date(selected.sale_deadline).toLocaleDateString('en-GB')}</span>
                </div>
              )}
              {selected.description && (
                <div style={{ fontSize:'12px', color: t.textSecond, lineHeight:'1.5', padding:'8px', background: t.bg, borderRadius:'6px' }}>{selected.description}</div>
              )}
            </div>

            {isAccountant && (
              <div style={{ background: t.bg, borderRadius: '8px', padding: '12px', marginBottom: '16px' }}>
                <div style={{ fontSize: '11px', color: t.textMuted, textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: '8px' }}>
                  Accounting
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                  <input
                    type="checkbox"
                    checked={selected.deposit_paid || false}
                    onChange={async (e) => {
                      await api.put('/sales/' + selected.id, {
                        ...selected,
                        deposit_paid: e.target.checked,
                        deposit_amount: selected.deposit_amount,
                      });
                      fetchAll();
                      setSelected({ ...selected, deposit_paid: e.target.checked });
                    }}
                    id="acct-deposit-paid"
                    style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                  />
                  <label htmlFor="acct-deposit-paid" style={{ fontSize: '13px', color: t.textPrimary, cursor: 'pointer' }}>
                    {tr('depositPaid')}
                  </label>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '11px', color: t.textMuted, textTransform: 'uppercase', letterSpacing: '.05em' }}>
                    {tr('depositAmount')}
                  </label>
                  <input
                    type="number"
                    value={selected.deposit_amount || 0}
                    onChange={(e) => setSelected({ ...selected, deposit_amount: e.target.value })}
                    onBlur={async (e) => {
                      await api.put('/sales/' + selected.id, {
                        ...selected,
                        deposit_amount: parseFloat(e.target.value) || 0,
                        deposit_paid: selected.deposit_paid,
                      });
                      fetchAll();
                    }}
                    style={{ padding: '8px 12px', background: t.inputBg, border: '0.5px solid ' + t.border, borderRadius: '8px', fontSize: '13px', color: t.textPrimary, outline: 'none' }}
                  />
                </div>
              </div>
            )}

            <div style={{ display:'flex', flexDirection:'column', gap:'10px', marginBottom:'16px' }}>
              {selected.status === 'contract_signed' && (
                <button onClick={() => printDocument(selected, 'contract')} style={{ width:'100%', padding:'14px', background:'#c084fc', color:'#fff', border:'none', borderRadius:'8px', fontSize:'15px', fontWeight:'500', cursor:'pointer' }}>{tr('printContract')}</button>
              )}
              {selected.deposit_paid && (
                <button onClick={() => printDocument(selected, 'deposit')} style={{ width:'100%', padding:'14px', background:'#60a5fa', color:'#fff', border:'none', borderRadius:'8px', fontSize:'15px', fontWeight:'500', cursor:'pointer' }}>{tr('printDeposit')}</button>
              )}
              {selected.status === 'won' && (
                <button onClick={() => printDocument(selected, 'final')} style={{ width:'100%', padding:'14px', background:'#34d399', color:'#fff', border:'none', borderRadius:'8px', fontSize:'15px', fontWeight:'500', cursor:'pointer' }}>{tr('printFinal')}</button>
              )}
              {selected.status === 'won' && !isAccountant && (
                <button onClick={() => cancelContract(selected)} style={{ width:'100%', padding:'14px', background:'#f87171', color:'#fff', border:'none', borderRadius:'8px', fontSize:'15px', fontWeight:'500', cursor:'pointer' }}>{tr('cancelContract')}</button>
              )}
            </div>

            {!isViewer && !isDg && !isAccountant && (
              <div style={{ display:'flex', gap:'8px', marginBottom:'16px' }}>
                <button onClick={() => {
                  setForm({
                    title:selected.title, client_id:selected.client_id, amount:selected.amount, status:selected.status,
                    description:selected.description||'', deal_date:selected.deal_date||'',
                    deposit_amount: selected.deposit_amount||0, deposit_paid: selected.deposit_paid||false,
                    project_duration: selected.project_duration||'',
                    contract_deadline: selected.contract_deadline||'',
                    contract_expiration: selected.contract_expiration||'',
                    sale_deadline: selected.sale_deadline||''
                  });
                  setEditId(selected.id); setShowForm(true); setSelected(null);
                }} style={{ flex:1, padding:'8px', background: t.bg, border:'0.5px solid '+t.border, borderRadius:'8px', fontSize:'12px', color: t.textSecond, cursor:'pointer' }}>{tr('edit')}</button>
                {isAdmin && (
                  <button onClick={() => handleDelete(selected.id)} style={{ flex:1, padding:'8px', background:'#3b0f0f', border:'none', borderRadius:'8px', fontSize:'12px', color:'#f87171', cursor:'pointer' }}>{tr('delete')}</button>
                )}
              </div>
            )}
          </div>
        );
      })()}
    </div>
  );
};

export default Sales;