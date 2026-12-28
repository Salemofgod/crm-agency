import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/api';
import { useTheme } from '../context/ThemeContext';
import { themes } from '../theme';

const statusStyle = {
  active:   { bg: '#064e3b', color: '#34d399', label: 'Active'   },
  inactive: { bg: '#1e2130', color: '#8892b0', label: 'Inactive' },
  prospect: { bg: '#3b2100', color: '#f59e0b', label: 'Prospect' },
};

const saleStatusStyle = {
  won:             { bg: '#064e3b', color: '#34d399' },
  lost:            { bg: '#3b0f0f', color: '#f87171' },
  pending:         { bg: '#3b2100', color: '#f59e0b' },
  in_progress:     { bg: '#1e3a5f', color: '#60a5fa' },
  contract_signed: { bg: '#3b0764', color: '#c084fc' },
  cancelled:       { bg: '#3b0f0f', color: '#f87171' },
  expired:         { bg: '#3b0f0f', color: '#f87171' },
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

const ClientDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { dark } = useTheme();
  const t = themes[dark ? 'dark' : 'light'];

  const [client, setClient] = useState(null);
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [clientRes, salesRes] = await Promise.all([
          api.get('/clients/' + id),
          api.get('/sales')
        ]);
        setClient(clientRes.data);
        const clientSales = salesRes.data.filter(s => String(s.client_id) === String(id));
        setSales(clientSales);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  if (loading) return <p style={{ color: t.textMuted, padding: '20px' }}>Loading client details...</p>;
  if (!client) return <p style={{ color: t.textMuted, padding: '20px' }}>Client not found.</p>;

  const st = statusStyle[client.status] || statusStyle.active;

  return (
    <div>
      <button onClick={() => navigate('/clients')} style={{ marginBottom: '20px', background: 'none', border: 'none', color: '#6366f1', cursor: 'pointer', fontSize: '13px', fontWeight: '500' }}>
        ← Back to Clients
      </button>

      <div style={{ background: t.surface, border: '0.5px solid ' + t.border, borderRadius: '12px', padding: '24px', marginBottom: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h2 style={{ fontSize: '24px', fontWeight: '500', color: t.textPrimary, marginBottom: '8px' }}>{client.name}</h2>
            <div style={{ fontSize: '14px', color: '#6366f1', fontWeight: '500', marginBottom: '16px' }}>{client.company || 'Individual'}</div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px', color: t.textMuted }}>
              <div><strong>Email:</strong> {client.email}</div>
              {client.phone && <div><strong>Phone:</strong> {client.phone}</div>}
              {client.type === 'company' && (
                <>
                  {client.rccm && <div><strong>RCCM:</strong> {client.rccm}</div>}
                  {client.rib  && <div><strong>RIB:</strong> {client.rib}</div>}
                </>
              )}
              {client.notes && <div style={{ marginTop: '10px', fontStyle: 'italic', borderTop: '0.5px solid ' + t.border, paddingTop: '10px' }}>{client.notes}</div>}
            </div>
          </div>
          <span style={{ fontSize: '12px', padding: '4px 12px', borderRadius: '20px', fontWeight: '500', background: st.bg, color: st.color }}>
            {st.label}
          </span>
        </div>
      </div>

      <h3 style={{ fontSize: '18px', fontWeight: '500', color: t.textPrimary, marginBottom: '16px' }}>Deals & Projects ({sales.length})</h3>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '14px' }}>
        {sales.map(sale => {
          const expired = isSaleExpired(sale);
          const key = expired ? 'expired' : sale.status;
          const stl = saleStatusStyle[key] || saleStatusStyle.pending;
          return (
            <div key={sale.id} style={{ background: t.surface, border: '0.5px solid ' + t.border, borderRadius: '10px', padding: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ fontSize: '14px', fontWeight: '500', color: t.textPrimary }}>{sale.title}</span>
                <span style={{ fontSize: '11px', padding: '2px 8px', borderRadius: '20px', fontWeight: '500', background: stl.bg, color: stl.color }}>
                  {key.toUpperCase()}
                </span>
              </div>
              <div style={{ fontSize: '13px', fontWeight: '500', color: '#34d399', marginBottom: '4px' }}>${parseFloat(sale.amount).toLocaleString()}</div>
              <div style={{ fontSize: '12px', color: t.textMuted }}>Date: {sale.deal_date ? new Date(sale.deal_date).toLocaleDateString('en-GB') : '—'}</div>
              {sale.project_duration && <div style={{ fontSize: '12px', color: t.textMuted }}>Duration: {sale.project_duration} d</div>}
              {sale.contract_deadline && <div style={{ fontSize: '12px', color: t.textMuted }}>Contract DL: {new Date(sale.contract_deadline).toLocaleDateString('en-GB')}</div>}
              {sale.contract_expiration && <div style={{ fontSize: '12px', color: t.textMuted }}>Contract exp: {new Date(sale.contract_expiration).toLocaleDateString('en-GB')}</div>}
              {sale.sale_deadline && <div style={{ fontSize: '12px', color: t.textMuted }}>Sale DL: {new Date(sale.sale_deadline).toLocaleDateString('en-GB')}</div>}
            </div>
          );
        })}
      </div>

      {sales.length === 0 && (
        <div style={{ textAlign: 'center', padding: '40px', color: t.textMuted, fontSize: '14px', background: t.surface, borderRadius: '10px', border: '0.5px dashed ' + t.border }}>
          No deals yet for this client.
        </div>
      )}
    </div>
  );
};

export default ClientDetails;