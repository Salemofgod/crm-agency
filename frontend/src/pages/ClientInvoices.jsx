import { useEffect, useState } from 'react';
import api from '../api/api';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { themes } from '../theme';

const ClientInvoices = () => {
  const { user } = useAuth();
  const { dark } = useTheme();
  const t = themes[dark ? 'dark' : 'light'];

  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSales = async () => {
      try {
        const res = await api.get('/sales');
        setSales(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchSales();
  }, []);

  const printInvoice = (sale, type) => {
    const isDeposit = type === 'deposit';
    const invoiceAmount = isDeposit 
      ? parseFloat(sale.deposit_amount) 
      : parseFloat(sale.amount) - parseFloat(sale.deposit_amount);

    const title = isDeposit ? 'DEPOSIT INVOICE (30%)' : 'FINAL INVOICE (70%)';
    const docNumber = `INV-${new Date().getFullYear()}-${sale.id}${isDeposit ? '-D' : '-F'}`;
    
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
            h1 { text-align: center; color: #6366f1; margin-bottom: 30px; }
            .section { margin-bottom: 20px; }
            .table { width: 100%; border-collapse: collapse; margin: 20px 0; }
            .table th, .table td { border: 1px solid #ddd; padding: 12px; text-align: left; }
            .table th { background: #f3f4f6; }
            .total { font-size: 20px; font-weight: bold; text-align: right; margin-top: 20px; }
            .footer { margin-top: 60px; display: flex; justify-content: space-between; font-size: 12px; color: #666; }
          </style>
        </head>
        <body>
          <div class="header">
            <img src="${window.location.origin}/logo.png" class="logo" alt="Logo" />
            <div class="agency-info">
              <strong>CrmAgency</strong><br>
              123 Business Street<br>
              contact@crmagency.com
            </div>
          </div>

          <h1>${title}</h1>
          <div style="text-align: right; font-size: 12px; color: #666; margin-bottom: 20px;">N°: ${docNumber}</div>

          <div class="section">
            <strong>Client:</strong> ${user.name}<br>
            <strong>Project:</strong> ${sale.title}<br>
            <strong>Date:</strong> ${new Date().toLocaleDateString('en-GB')}<br>
            <strong>Total Amount:</strong> $${parseFloat(sale.amount).toLocaleString()}<br>
            <strong>Deposit (30%):</strong> $${parseFloat(sale.deposit_amount).toLocaleString()}<br>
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
            <div>Thank you for your business!</div>
          </div>
        </body>
      </html>
    `);
    win.document.close();
    setTimeout(() => win.print(), 500);
  };

  if (loading) return <p style={{ color: t.textMuted, padding: '20px' }}>Loading invoices...</p>;

  return (
    <div>
      <div style={{ marginBottom: '24px' }}>
        <h2 style={{ fontSize: '24px', fontWeight: '500', color: t.textPrimary }}>My Invoices</h2>
        <p style={{ fontSize: '14px', color: t.textMuted, marginTop: '4px' }}>View and download your invoices.</p>
      </div>

      {sales.length === 0 && (
        <div style={{ textAlign: 'center', padding: '40px', color: t.textMuted, fontSize: '14px', background: t.surface, borderRadius: '12px', border: '0.5px dashed ' + t.border }}>
          No invoices available yet.
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {sales.map(sale => {
          const hasDeposit = sale.deposit_paid;
          const hasFinal = sale.status === 'won';
          
          if (!hasDeposit && !hasFinal) return null;

          return (
            <div key={sale.id} style={{ background: t.surface, border: '0.5px solid ' + t.border, borderRadius: '12px', padding: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                <div>
                  <h3 style={{ fontSize: '16px', fontWeight: '500', color: t.textPrimary, marginBottom: '4px' }}>{sale.title}</h3>
                  <p style={{ fontSize: '13px', color: t.textMuted }}>Project total: ${parseFloat(sale.amount).toLocaleString()}</p>
                </div>
                <span style={{ fontSize: '11px', padding: '3px 10px', borderRadius: '20px', fontWeight: '500', background: sale.status === 'won' ? '#064e3b' : '#1e3a5f', color: sale.status === 'won' ? '#34d399' : '#60a5fa' }}>
                  {sale.status === 'won' ? 'COMPLETED' : 'IN PROGRESS'}
                </span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                {hasDeposit && (
                  <div style={{ padding: '12px', background: t.bg, borderRadius: '8px', border: '0.5px solid ' + t.border }}>
                    <div style={{ fontSize: '11px', fontWeight: '500', color: t.textMuted, textTransform: 'uppercase', marginBottom: '8px' }}>Deposit (30%)</div>
                    <div style={{ fontSize: '18px', fontWeight: '500', color: '#34d399', marginBottom: '12px' }}>${parseFloat(sale.deposit_amount).toLocaleString()}</div>
                    <button onClick={() => printInvoice(sale, 'deposit')} style={{ width: '100%', padding: '8px', background: '#60a5fa', color: '#fff', border: 'none', borderRadius: '6px', fontSize: '12px', fontWeight: '500', cursor: 'pointer' }}>
                      Print Invoice PDF
                    </button>
                  </div>
                )}

                {hasFinal && (
                  <div style={{ padding: '12px', background: t.bg, borderRadius: '8px', border: '0.5px solid ' + t.border }}>
                    <div style={{ fontSize: '11px', fontWeight: '500', color: t.textMuted, textTransform: 'uppercase', marginBottom: '8px' }}>Final Payment (70%)</div>
                    <div style={{ fontSize: '18px', fontWeight: '500', color: '#34d399', marginBottom: '12px' }}>
                      ${(parseFloat(sale.amount) - parseFloat(sale.deposit_amount)).toLocaleString()}
                    </div>
                    <button onClick={() => printInvoice(sale, 'final')} style={{ width: '100%', padding: '8px', background: '#34d399', color: '#fff', border: 'none', borderRadius: '6px', fontSize: '12px', fontWeight: '500', cursor: 'pointer' }}>
                      Print Invoice PDF
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ClientInvoices;