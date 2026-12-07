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

  // GÉNÉRATION DU CONTRAT
  const handleGenerateContract = (sale) => {
    const contractWindow = window.open('', '_blank');
    contractWindow.document.write(`
      <html>
        <head>
          <title>Service Contract - ${sale.title}</title>
          <style>
            body { font-family: sans-serif; padding: 40px; line-height: 1.6; }
            h1 { text-align: center; }
            .header { display: flex; justify-content: space-between; margin-bottom: 40px; }
            .section { margin-bottom: 20px; }
            .footer { margin-top: 60px; display: flex; justify-content: space-between; }
          </style>
        </head>
        <body>
          <h1>SERVICE CONTRACT</h1>
          <div class="header">
            <div><strong>Agency:</strong> CrmAgency</div>
            <div><strong>Date:</strong> ${new Date().toLocaleDateString('en-GB')}</div>
          </div>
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

  // GÉNÉRATION DE LA FACTURE (DEPOSIT ou FINAL)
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
            h1 { text-align: center; color: #6366f1; }
            .header { display: flex; justify-content: space-between; margin-bottom: 40px; }
            .table { width: 100%; border-collapse: collapse; margin: 20px 0; }
            .table th, .table td { border: 1px solid #ddd; padding: 12px; text-align: left; }
            .table th { background: #f3f4f6; }
            .total { font-size: 20px; font-weight: bold; text-align: right; margin-top: 20px; }
            .footer { margin-top: 60px; font-size: 12px; color: #666; text-align: center; }
          </style>
        </head>
        <body>
          <h1>${invoiceTitle}</h1>
          <div class="header">
            <div>
              <strong>CrmAgency</strong><br>
              123 Business Street<br>
              contact@crmagency.com
            </div>
            <div style="text-align: right;">
              <strong>Invoice N°:</strong> ${invoiceNumber}<br>
              <strong>Date:</strong> ${new Date().toLocaleDateString('en-GB')}<br>
              <strong>Status:</strong> PAID
            </div>
          </div>
          <div>
            <strong>Billed to:</strong><br>
            ${sale.client?.name || 'N/A'}<br>
            ${sale.client?.email || ''}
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
            Thank you for your business!<br>
            This is a computer-generated invoice.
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
      {/* ... HEADER ET FORMULAIRE ... */}
      
      {/* La grille du Kanban à 5 colonnes */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(5,1fr)', gap:'10px' }}>
        {/* ... Le code de la grille reste identique ... */}
      </div>

      {selected && (
        <div style={{ width:'320px', flexShrink:0, background: t.surface, border:'0.5px solid '+t.border, borderRadius:'12px', padding:'20px', height:'fit-content', position:'sticky', top:'20px' }}>
          {/* ... Détails du deal ... */}

          <div style={{ display:'flex', flexDirection:'column', gap:'8px', marginBottom:'16px' }}>
            {/* ... Lignes Client, Amount, Deposit, Date, Status, Project Step ... */}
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

          {/* ... Edit/Delete et Commentaires ... */}
        </div>
      )}
    </div>
  );
};

export default Sales;