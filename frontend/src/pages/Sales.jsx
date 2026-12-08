import { useEffect, useState } from 'react';
import api from '../api/api';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { themes } from '../theme';

const columns = [
  { key:'pending',         label:'Pending',         color:'#f59e0b' },
  { key:'in_progress',     label:'In Progress',     color:'#60a5fa' },
  { key:'contract_signed', label:'Contract Signed', color:'#c084fc' },
  { key:'won',             label:'Won',             color:'#34d399' },
  { key:'lost',            label:'Lost',            color:'#f87171' },
];

const statusStyle = {
  won:             { bg:'#064e3b', color:'#34d399' },
  lost:            { bg:'#3b0f0f', color:'#f87171' },
  pending:         { bg:'#3b2100', color:'#f59e0b' },
  in_progress:     { bg:'#1e3a5f', color:'#60a5fa' },
  contract_signed: { bg:'#3b0764', color:'#c084fc' },
};

const PROJECT_STEPS = [
  { value: 1, label: '1 - Needs Analysis (IT)' },
  { value: 2, label: '2 - Market Study (Marketing)' },
  { value: 3, label: '3 - Prospecting (Commercial)' },
  { value: 4, label: '4 - Contract (Legal)' },
  { value: 5, label: '5 - Implementation (IT)' },
  { value: 6, label: '6 - Closure (DG)' },
];

const Sales = () => {
  const { user } = useAuth();
  const { dark } = useTheme();
  const t = themes[dark ? 'dark' : 'light'];

  const isViewer = user?.role === 'viewer';
  const isAdmin  = user?.role === 'admin';
  const isDg     = user?.role === 'dg';
  const isCommercial = user?.role === 'commercial';
  const isManager    = user?.role === 'manager';

  // NOUVEAU : Un utilisateur peut-il modifier l'étape ?
  const canEditStep = isAdmin || isManager; // Admin et Manager peuvent modifier les étapes 1-5

  const [sales,        setSales]        = useState([]);
  const [clients,      setClients]      = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [showForm,     setShowForm]     = useState(false);
  const [editId,       setEditId]       = useState(null);
  const [selected,     setSelected]     = useState(null);
  const [comments,     setComments]     = useState([]);
  const [newComment,   setNewComment]   = useState('');
  const [filterPeriod, setFilterPeriod] = useState('all');
  
  const [form, setForm] = useState({ 
    title:'', client_id:'', amount:'', status:'pending', description:'', deal_date:'', current_step: 1,
    deposit_amount: 0, deposit_paid: false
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

  const fetchComments = async (saleId) => {
    try {
      const res = await api.get('/sales/' + saleId + '/comments');
      setComments(res.data);
    } catch { setComments([]); }
  };

  const openDeal = (sale) => { setSelected(sale); fetchComments(sale.id); };

  const resetForm = () => {
    setForm({ title:'', client_id:'', amount:'', status:'pending', description:'', deal_date:'', current_step: 1, deposit_amount: 0, deposit_paid: false });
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
      if (editId) { await api.put('/sales/' + editId, form); }
      else        { await api.post('/sales', form); }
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
    } catch (err) { 
      alert(err.response?.data?.message || 'Error.'); 
    }
  };

  // GENERATION DU CONTRAT
  const handleGenerateContract = (sale) => {
    const contractWindow = window.open('', '_blank');
    contractWindow.document.write(`
      <html>
        <head>
          <title>Service Contract - ${sale.title}</title>
          <style>
            body { font-family: sans-serif; padding: 40px; line-height: 1.6; }
            .header-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; border-bottom: 2px solid #f3f4f6; padding-bottom: 20px; }
            .logo { width: 80px; height: 80px; border-radius: 12px; object-fit: cover; }
            h1 { text-align: center; margin-top: 20px; }
            .section { margin-bottom: 20px; }
            .footer { margin-top: 60px; display: flex; justify-content: space-between; }
          </style>
        </head>
        <body>
          <div class="header-top">
            <img src="/logo.png" class="logo" alt="CrmAgency" />
            <div>
              <strong>Date:</strong> ${new Date().toLocaleDateString('en-GB')}
            </div>
          </div>
          <h1>SERVICE CONTRACT</h1>
          <div class="section">
            <strong>Client:</strong> ${sale.client?.name || 'N/A'}<br>
            <strong>Project:</strong> ${sale.title}<br>
            <strong>Total Amount:</strong> $${parseFloat(sale.amount).toLocaleString()}<br>
            <strong>Deposit (30%):</strong> $${parseFloat(sale.deposit_amount).toLocaleString()} (Non-refundable)
          </div>
          <div class="section">
            <p>Both parties agree to the terms and conditions of this service contract. The deposit is non-refundable and confirms the start of the project.</p>
          </div>
          <div class="footer">
            <div>Signature (Agency): _________________</div>
            <div>Signature (Client): _________________</div>
          </div>
        </body>
      </html>
    `);
    contractWindow.document.close();
  };

  // GENERATION DE LA FACTURE (DEPOSIT ou FINAL)
  const handleGenerateInvoice = (sale, type) => {
    const invoiceWindow = window.open('', '_blank');
    const isDeposit = type === 'deposit';
    const invoiceAmount = isDeposit ? parseFloat(sale.deposit_amount) : parseFloat(sale.amount) - parseFloat(sale.deposit_amount);
    const invoiceTitle = isDeposit ? 'DEPOSIT INVOICE (30%)' : 'FINAL INVOICE (70%)';
    const invoiceNumber = `INV-${new Date().getFullYear()}-${sale.id}${isDeposit ? '-D' : '-F'}`;

    invoiceWindow.document.write(`
      <html>
        <head>
          <title>Invoice - ${sale.title}</title>
          <style>
            body { font-family: sans-serif; padding: 40px; line-height: 1.6; }
            .header-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; border-bottom: 2px solid #f3f4f6; padding-bottom: 20px; }
            .logo { width: 80px; height: 80px; border-radius: 12px; object-fit: cover; }
            h1 { text-align: center; color: #6366f1; margin-top: 20px; }
            .header { display: flex; justify-content: space-between; margin-bottom: 40px; }
            .table { width: 100%; border-collapse: collapse; margin: 20px 0; }
            .table th, .table td { border: 1px solid #ddd; padding: 12px; text-align: left; }
            .table th { background: #f3f4f6; }
            .total { font-size: 20px; font-weight: bold; text-align: right; margin-top: 20px; }
            .footer { margin-top: 60px; font-size: 12px; color: #666; text-align: center; }
          </style>
        </head>
        <body>
          <div class="header-top">
            <img src="/logo.png" class="logo" alt="CrmAgency" />
            <div>
              <strong>Invoice N°:</strong> ${invoiceNumber}<br>
              <strong>Date:</strong> ${new Date().toLocaleDateString('en-GB')}<br>
              <strong>Status:</strong> PAID
            </div>
          </div>
          <h1>${invoiceTitle}</h1>
          <div class="header">
            <div>
              <strong>CrmAgency</strong><br>
              123 Business Street<br>
              contact@crmagency.com
            </div>
            <div style="text-align: right;">
              <strong>Billed to:</strong><br>
              ${sale.client?.name || 'N/A'}<br>
              ${sale.client?.email || ''}
            </div>
          </div>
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
                <td>$${invoiceAmount.toLocaleString()}</td>
              </tr>
            </tbody>
          </table>
          <div class="total">Total: $${invoiceAmount.toLocaleString()}</div>
          <div class="footer">
            Thank you for your business!
          </div>
        </body>
      </html>
    `);
    invoiceWindow.document.close();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this deal?')) return;
    try { await api.delete('/sales/' + id); fetchAll(); setSelected(null); }
    catch (err) { alert(err.response?.data?.message || 'Error.'); }
  };

  const sendComment = async () => {
    if (!newComment.trim() || !selected || isDg) return;
    try {
      await api.post('/sales/' + selected.id + '/comments', { content: newComment });
      setNewComment('');
      fetchComments(selected.id);
    } catch (err) { console.error(err); }
  };

  const exportCSV = () => {
    const headers = ['Title','Client','Amount','Status','Date', 'Deposit Amount', 'Deposit Paid'];
    const rows = sales.map(s => {
      const dateFormatted = s.deal_date
        ? new Date(s.deal_date).toLocaleDateString('en-GB').split('/').join('-')
        : '';
      return [
        '"' + (s.title || '').replace(/"/g, '""') + '"',
        '"' + (s.client?.name || '').replace(/"/g, '""') + '"',
        s.amount,
        s.status,
        dateFormatted,
        s.deposit_amount || 0,
        s.deposit_paid ? 'Yes' : 'No'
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
    const d = new Date(s.deal_date);
    d.setHours(0, 0, 0, 0);
    if (filterPeriod === 'week') {
      const weekAgo = new Date(now);
      weekAgo.setDate(weekAgo.getDate() - 7);
      return d >= weekAgo && d <= now;
    }
    if (filterPeriod === 'month') {
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    }
    if (filterPeriod === 'quarter') {
      const quarterAgo = new Date(now);
      quarterAgo.setMonth(quarterAgo.getMonth() - 3);
      return d >= quarterAgo && d <= now;
    }
    return true;
  });

  const totalRevenue = sales.filter(s=>s.status==='won').reduce((sum,s)=>sum+parseFloat(s.amount||0),0);
  const pipeline     = sales.filter(s=>s.status==='in_progress').reduce((sum,s)=>sum+parseFloat(s.amount||0),0);
  const winRate      = sales.length > 0 ? Math.round(sales.filter(s=>s.status==='won').length/sales.length*100) : 0;

  if (loading) return <p style={{ color: t.textMuted, padding:'20px' }}>Loading...</p>;

  return (
    <div style={{ display:'flex', gap:'20px' }}>
      <div style={{ flex:1, minWidth:0 }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'16px' }}>
          <div>
            <h2 style={{ fontSize:'20px', fontWeight:'500', color: t.textPrimary }}>Sales</h2>
            <p style={{ fontSize:'13px', color: t.textMuted, marginTop:'2px' }}>{sales.length} total deals</p>
          </div>
          <div style={{ display:'flex', gap:'8px' }}>
            <button onClick={exportCSV} style={{ padding:'9px 14px', background: t.surface, border:'0.5px solid '+t.border, borderRadius:'8px', fontSize:'13px', color: t.textSecond, cursor:'pointer' }}>
              Export CSV
            </button>
            {!isViewer && !isDg && (
              <button onClick={() => { resetForm(); setShowForm(!showForm); }} style={{ padding:'9px 18px', background:'#6366f1', color:'#fff', border:'none', borderRadius:'8px', fontSize:'13px', fontWeight:'500', cursor:'pointer' }}>
                + New deal
              </button>
            )}
          </div>
        </div>

        <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:'10px', marginBottom:'16px' }}>
          {[
            { label:'Revenue',  value:'$'+totalRevenue.toLocaleString(), accent:'#34d399' },
            { label:'Pipeline', value:'$'+pipeline.toLocaleString(),     accent:'#60a5fa' },
            { label:'Win rate', value:winRate+'%',                       accent:'#6366f1' },
          ].map((m,i) => (
            <div key={i} style={{ background: t.surface, border:'0.5px solid '+t.border, borderRadius:'10px', padding:'14px', position:'relative', overflow:'hidden' }}>
              <div style={{ position:'absolute', top:0, left:0, width:'3px', height:'100%', background: m.accent }} />
              <div style={{ fontSize:'11px', color: t.textMuted, textTransform:'uppercase', letterSpacing:'.06em', marginBottom:'4px' }}>{m.label}</div>
              <div style={{ fontSize:'18px', fontWeight:'500', color: t.textPrimary }}>{m.value}</div>
            </div>
          ))}
        </div>

        <div style={{ display:'flex', gap:'8px', marginBottom:'14px', alignItems:'center' }}>
          <span style={{ fontSize:'12px', color: t.textMuted }}>Period:</span>
          {[['all','All time'],['week','This week'],['month','This month'],['quarter','This quarter']].map(([key,label]) => (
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
            {isViewer ? 'You have read-only access. Contact your admin to make changes.' : 'As General Director, you have read-only global access to sales.'}
          </div>
        )}

        {showForm && !isViewer && !isDg && (
          <div style={{ background: t.surface, border:'0.5px solid '+t.border, borderRadius:'10px', padding:'20px', marginBottom:'16px' }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'16px' }}>
              <span style={{ fontSize:'14px', fontWeight:'500', color: t.textPrimary }}>{editId ? 'Edit deal' : 'New deal'}</span>
              <button onClick={resetForm} style={{ background:'transparent', border:'0.5px solid '+t.border, borderRadius:'6px', padding:'5px 12px', fontSize:'12px', color: t.textSecond, cursor:'pointer' }}>Cancel</button>
            </div>
            <form onSubmit={handleSubmit} style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'14px' }}>
              <div style={{ display:'flex', flexDirection:'column', gap:'6px' }}>
                <label style={{ fontSize:'11px', color: t.textMuted, textTransform:'uppercase', letterSpacing:'.05em' }}>Title *</label>
                <input value={form.title} onChange={e=>setForm({...form,title:e.target.value})} style={{ padding:'9px 12px', background: t.inputBg, border:'0.5px solid '+t.border, borderRadius:'8px', fontSize:'13px', color: t.textPrimary, outline:'none' }} required placeholder="Website Redesign" />
              </div>
              <div style={{ display:'flex', flexDirection:'column', gap:'6px' }}>
                <label style={{ fontSize:'11px', color: t.textMuted, textTransform:'uppercase', letterSpacing:'.05em' }}>Client *</label>
                <select value={form.client_id} onChange={e=>setForm({...form,client_id:e.target.value})} style={{ padding:'9px 12px', background: t.inputBg, border:'0.5px solid '+t.border, borderRadius:'8px', fontSize:'13px', color: t.textPrimary, outline:'none' }} required>
                  <option value="">Select client</option>
                  {clients.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              
              <div style={{ display:'flex', flexDirection:'column', gap:'6px' }}>
                <label style={{ fontSize:'11px', color: t.textMuted, textTransform:'uppercase', letterSpacing:'.05em' }}>Total Amount ($)</label>
                <input value={form.amount} onChange={handleAmountChange} style={{ padding:'9px 12px', background: t.inputBg, border:'0.5px solid '+t.border, borderRadius:'8px', fontSize:'13px', color: t.textPrimary, outline:'none' }} type="number" placeholder="5000" />
              </div>

              <div style={{ display:'flex', flexDirection:'column', gap:'6px' }}>
                <label style={{ fontSize:'11px', color: t.textMuted, textTransform:'uppercase', letterSpacing:'.05em' }}>Deposit Amount (30% - Non-refundable)</label>
                <input value={form.deposit_amount} readOnly style={{ padding:'9px 12px', background: t.bg, border:'0.5px solid '+t.border, borderRadius:'8px', fontSize:'13px', color: '#34d399', outline:'none', cursor:'not-allowed', fontWeight:'500' }} type="number" />
              </div>

              <div style={{ display:'flex', alignItems:'center', gap:'8px', marginTop:'24px' }}>
                <input type="checkbox" checked={form.deposit_paid} onChange={e=>setForm({...form,deposit_paid:e.target.checked})} id="deposit_paid" style={{ width:'16px', height:'16px', cursor:'pointer' }} />
                <label htmlFor="deposit_paid" style={{ fontSize:'13px', color: t.textPrimary, cursor:'pointer' }}>Deposit has been paid</label>
              </div>
              
              <div style={{ display:'flex', flexDirection:'column', gap:'6px' }}>
                <label style={{ fontSize:'11px', color: t.textMuted, textTransform:'uppercase', letterSpacing:'.05em' }}>Status</label>
                <select value={form.status} onChange={e=>setForm({...form,status:e.target.value})} style={{ padding:'9px 12px', background: t.inputBg, border:'0.5px solid '+t.border, borderRadius:'8px', fontSize:'13px', color: t.textPrimary, outline:'none' }}>
                  {columns.map(c=><option key={c.key} value={c.key}>{c.label}</option>)}
                </select>
              </div>

              <div style={{ display:'flex', flexDirection:'column', gap:'6px' }}>
                <label style={{ fontSize:'11px', color: t.textMuted, textTransform:'uppercase', letterSpacing:'.05em' }}>Project Step</label>
                <select value={form.current_step} onChange={e=>setForm({...form,current_step: parseInt(e.target.value)})} style={{ padding:'9px 12px', background: t.inputBg, border:'0.5px solid '+t.border, borderRadius:'8px', fontSize:'13px', color: t.textPrimary, outline:'none' }}>
                  {PROJECT_STEPS.map(step => (
                    <option 
                      key={step.value} 
                      value={step.value}
                      disabled={!isAdmin && step.value === 6}
                    >
                      {step.label}
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ display:'flex', flexDirection:'column', gap:'6px' }}>
                <label style={{ fontSize:'11px', color: t.textMuted, textTransform:'uppercase', letterSpacing:'.05em' }}>Date</label>
                <input value={form.deal_date} onChange={e=>setForm({...form,deal_date:e.target.value})} style={{ padding:'9px 12px', background: t.inputBg, border:'0.5px solid '+t.border, borderRadius:'8px', fontSize:'13px', color: t.textPrimary, outline:'none' }} type="date" />
              </div>

              <div style={{ display:'flex', flexDirection:'column', gap:'6px', gridColumn:'1 / -1' }}>
                <label style={{ fontSize:'11px', color: t.textMuted, textTransform:'uppercase', letterSpacing:'.05em' }}>Description</label>
                <input value={form.description} onChange={e=>setForm({...form,description:e.target.value})} style={{ padding:'9px 12px', background: t.inputBg, border:'0.5px solid '+t.border, borderRadius:'8px', fontSize:'13px', color: t.textPrimary, outline:'none' }} placeholder="Brief description..." />
              </div>

              <div style={{ gridColumn:'1 / -1' }}>
                <button type="submit" style={{ padding:'9px 18px', background:'#6366f1', color:'#fff', border:'none', borderRadius:'8px', fontSize:'13px', fontWeight:'500', cursor:'pointer' }}>Save deal</button>
              </div>
            </form>
          </div>
        )}

        <div style={{ display:'grid', gridTemplateColumns:'repeat(5,1fr)', gap:'10px' }}>
          {columns.map(col => {
            const colDeals = filteredSales.filter(d => d.status === col.key);
            const colTotal = colDeals.reduce((sum,d) => sum+parseFloat(d.amount||0), 0);
            return (
              <div key={col.key} style={{ background: t.surface, border:'0.5px solid '+t.border, borderRadius:'10px', padding:'12px', minHeight:'300px' }}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'4px' }}>
                  <div style={{ display:'flex', alignItems:'center', gap:'6px' }}>
                    <div style={{ width:'8px', height:'8px', borderRadius:'50%', background: col.color }} />
                    <span style={{ fontSize:'11px', fontWeight:'500', color: t.textPrimary }}>{col.label}</span>
                  </div>
                  <span style={{ fontSize:'10px', color: t.textMuted, background: t.bg, borderRadius:'20px', padding:'1px 6px' }}>{colDeals.length}</span>
                </div>
                <div style={{ fontSize:'10px', color: t.textMuted, marginBottom:'12px' }}>${colTotal.toLocaleString()}</div>

                {colDeals.map(deal => (
                  <div key={deal.id} onClick={() => openDeal(deal)} style={{ background: t.bg, border:'0.5px solid '+t.border, borderLeft:'3px solid '+col.color, borderRadius:'8px', padding:'10px', marginBottom:'8px', cursor:'pointer' }}>
                    <div style={{ fontSize:'12px', fontWeight:'500', color: t.textPrimary, marginBottom:'4px' }}>{deal.title}</div>
                    <div style={{ fontSize:'11px', color:'#6366f1', marginBottom:'6px' }}>{deal.client?.name}</div>
                    
                    <div style={{ fontSize:'10px', color: deal.deposit_paid ? '#34d399' : '#f59e0b', marginBottom:'6px', fontWeight:'500' }}>
                      {deal.deposit_paid ? 'Deposit paid' : 'Deposit pending'}
                    </div>

                    <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                      <span style={{ fontSize:'12px', fontWeight:'500', color: t.textPrimary }}>${parseFloat(deal.amount).toLocaleString()}</span>
                      {deal.deal_date && <span style={{ fontSize:'9px', color: t.textMuted }}>{new Date(deal.deal_date).toLocaleDateString('en-GB')}</span>}
                    </div>
                    
                    {!isViewer && !isDg && (
                      <div style={{ display:'flex', gap:'4px', marginTop:'8px', flexWrap:'wrap' }}>
                        {col.key !== 'pending'     && <button onClick={e=>{e.stopPropagation();moveDeal(deal,'pending');}}     style={{ padding:'2px 6px', background:'transparent', border:'0.5px solid '+t.border, borderRadius:'4px', fontSize:'9px', color: t.textMuted, cursor:'pointer' }}>Pend</button>}
                        {col.key !== 'in_progress' && <button onClick={e=>{e.stopPropagation();moveDeal(deal,'in_progress');}} style={{ padding:'2px 6px', background:'transparent', border:'0.5px solid #60a5fa', borderRadius:'4px', fontSize:'9px', color:'#60a5fa', cursor:'pointer' }}>Active</button>}
                        {col.key !== 'contract_signed' && <button onClick={e=>{e.stopPropagation();moveDeal(deal,'contract_signed');}} style={{ padding:'2px 6px', background:'transparent', border:'0.5px solid #c084fc', borderRadius:'4px', fontSize:'9px', color:'#c084fc', cursor:'pointer' }}>Sign</button>}
                        {col.key !== 'won'         && <button onClick={e=>{e.stopPropagation();moveDeal(deal,'won');}}         style={{ padding:'2px 6px', background:'transparent', border:'0.5px solid #34d399', borderRadius:'4px', fontSize:'9px', color:'#34d399', cursor:'pointer' }}>Won</button>}
                        {col.key !== 'lost'        && <button onClick={e=>{e.stopPropagation();moveDeal(deal,'lost');}}        style={{ padding:'2px 6px', background:'transparent', border:'0.5px solid #f87171', borderRadius:'4px', fontSize:'9px', color:'#f87171', cursor:'pointer' }}>Lost</button>}
                      </div>
                    )}
                  </div>
                ))}

                {colDeals.length === 0 && (
                  <div style={{ textAlign:'center', padding:'20px', fontSize:'11px', color: t.textMuted, border:'0.5px dashed '+t.border, borderRadius:'8px' }}>Empty</div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {selected && (
        <div style={{ width:'320px', flexShrink:0, background: t.surface, border:'0.5px solid '+t.border, borderRadius:'12px', padding:'20px', height:'fit-content', position:'sticky', top:'20px' }}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'16px' }}>
            <h3 style={{ fontSize:'14px', fontWeight:'500', color: t.textPrimary, flex:1, marginRight:'10px' }}>{selected.title}</h3>
            <button onClick={() => setSelected(null)} style={{ background:'none', border:'none', fontSize:'18px', color: t.textMuted, cursor:'pointer', lineHeight:1 }}>×</button>
          </div>

          <div style={{ display:'flex', flexDirection:'column', gap:'8px', marginBottom:'16px' }}>
            {[
              { label:'Client',  value: selected.client?.name },
              { label:'Amount',  value: '$' + parseFloat(selected.amount).toLocaleString(), color:'#34d399' },
              { label:'Deposit (30%)', value: selected.deposit_paid ? 'Paid ($'+parseFloat(selected.deposit_amount).toLocaleString()+')' : 'Pending ($'+parseFloat(selected.deposit_amount).toLocaleString()+')', color: selected.deposit_paid ? '#34d399' : '#f59e0b' },
              { label:'Date',    value: selected.deal_date ? new Date(selected.deal_date).toLocaleDateString('en-GB') : '—' },
            ].map((row,i) => (
              <div key={i} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', paddingBottom:'8px', borderBottom:'0.5px solid '+t.border }}>
                <span style={{ fontSize:'12px', color: t.textMuted }}>{row.label}</span>
                <span style={{ fontSize:'13px', color: row.color || t.textPrimary, fontWeight: row.color ? '500' : '400' }}>{row.value}</span>
              </div>
            ))}
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', paddingBottom:'8px', borderBottom:'0.5px solid '+t.border }}>
              <span style={{ fontSize:'12px', color: t.textMuted }}>Status</span>
              <span style={{ ...statusStyle[selected.status], fontSize:'11px', padding:'3px 10px', borderRadius:'20px', fontWeight:'500', textTransform:'capitalize' }}>{selected.status.replace('_',' ')}</span>
            </div>

            {/* MODIFICATION : L'étape 6 est grisée pour les non-admins */}
            <div style={{ display:'flex', flexDirection:'column', gap:'6px', paddingTop:'8px' }}>
              <span style={{ fontSize:'12px', color: t.textMuted }}>Project Step</span>
              <select 
                value={selected.current_step || 1} 
                onChange={async (e) => {
                  const newStep = parseInt(e.target.value);
                  await api.put('/sales/' + selected.id, { ...selected, current_step: newStep });
                  fetchAll();
                }}
                disabled={isViewer || isDg || isCommercial} // Le commercial ne peut pas modifier
                style={{ width:'100%', padding:'9px 12px', background: t.inputBg, border:'0.5px solid '+t.border, borderRadius:'8px', fontSize:'13px', color: t.textPrimary, outline:'none' }}
              >
                {PROJECT_STEPS.map(step => (
                  <option 
                    key={step.value} 
                    value={step.value}
                    disabled={!isAdmin && step.value === 6} // Étape 6 grisée pour non-admins
                  >
                    {step.label}
                  </option>
                ))}
              </select>
            </div>

            {selected.description && (
              <div style={{ fontSize:'12px', color: t.textSecond, lineHeight:'1.5', padding:'8px', background: t.bg, borderRadius:'6px' }}>{selected.description}</div>
            )}
          </div>

          {/* BOUTONS DE DOCUMENTS */}
          <div style={{ display:'flex', flexDirection:'column', gap:'8px', marginBottom:'16px' }}>
            {selected.status === 'contract_signed' && (
              <button onClick={() => handleGenerateContract(selected)} style={{ width:'100%', padding:'10px', background:'#c084fc', color:'#fff', border:'none', borderRadius:'8px', fontSize:'13px', fontWeight:'500', cursor:'pointer' }}>
                Generate Contract
              </button>
            )}

            {selected.deposit_paid && (
              <button onClick={() => handleGenerateInvoice(selected, 'deposit')} style={{ width:'100%', padding:'10px', background:'#60a5fa', color:'#fff', border:'none', borderRadius:'8px', fontSize:'13px', fontWeight:'500', cursor:'pointer' }}>
                Export Deposit Invoice (30%)
              </button>
            )}

            {selected.status === 'won' && (
              <button onClick={() => handleGenerateInvoice(selected, 'final')} style={{ width:'100%', padding:'10px', background:'#34d399', color:'#fff', border:'none', borderRadius:'8px', fontSize:'13px', fontWeight:'500', cursor:'pointer' }}>
                Export Final Invoice (70%)
              </button>
            )}
          </div>

          {!isViewer && !isDg && (
            <div style={{ display:'flex', gap:'8px', marginBottom:'16px' }}>
              <button onClick={() => { setForm({ title:selected.title, client_id:selected.client_id, amount:selected.amount, status:selected.status, description:selected.description||'', deal_date:selected.deal_date||'', current_step: selected.current_step||1, deposit_amount: selected.deposit_amount||0, deposit_paid: selected.deposit_paid||false }); setEditId(selected.id); setShowForm(true); setSelected(null); }} style={{ flex:1, padding:'8px', background: t.bg, border:'0.5px solid '+t.border, borderRadius:'8px', fontSize:'12px', color: t.textSecond, cursor:'pointer' }}>Edit</button>
              {isAdmin && (
                <button onClick={() => handleDelete(selected.id)} style={{ flex:1, padding:'8px', background:'#3b0f0f', border:'none', borderRadius:'8px', fontSize:'12px', color:'#f87171', cursor:'pointer' }}>Delete</button>
              )}
            </div>
          )}

          <div style={{ borderTop:'0.5px solid '+t.border, paddingTop:'16px' }}>
            <div style={{ fontSize:'11px', fontWeight:'500', color: t.textMuted, textTransform:'uppercase', letterSpacing:'.06em', marginBottom:'12px' }}>Comments</div>
            <div style={{ display:'flex', flexDirection:'column', gap:'8px', marginBottom:'12px', maxHeight:'200px', overflowY:'auto' }}>
              {comments.length === 0 && <p style={{ fontSize:'12px', color: t.textMuted }}>No comments yet.</p>}
              {comments.map((c,i) => (
                <div key={i} style={{ background: t.bg, borderRadius:'8px', padding:'10px', border:'0.5px solid '+t.border }}>
                  <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'4px' }}>
                    <span style={{ fontSize:'11px', fontWeight:'500', color:'#818cf8' }}>{c.author?.name || 'Unknown'}</span>
                    <span style={{ fontSize:'10px', color: t.textMuted }}>{new Date(c.created_at).toLocaleDateString('en-GB')}</span>
                  </div>
                  <p style={{ fontSize:'12px', color: t.textSecond, lineHeight:'1.5' }}>{c.content}</p>
                </div>
              ))}
            </div>
            {!isDg && (
              <div style={{ display:'flex', gap:'8px' }}>
                <input
                  value={newComment}
                  onChange={e=>setNewComment(e.target.value)}
                  onKeyDown={e=>e.key==='Enter'&&sendComment()}
                  placeholder="Add a comment..."
                  style={{ flex:1, padding:'8px 12px', background: t.inputBg, border:'0.5px solid '+t.border, borderRadius:'8px', fontSize:'12px', color: t.textPrimary, outline:'none' }}
                />
                <button onClick={sendComment} style={{ padding:'8px 14px', background:'#6366f1', color:'#fff', border:'none', borderRadius:'8px', fontSize:'12px', cursor:'pointer' }}>Send</button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Sales;