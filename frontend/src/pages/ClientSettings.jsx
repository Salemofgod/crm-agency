import { useEffect, useState } from 'react';
import api from '../api/api';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { themes } from '../theme';

const ClientSettings = () => {
  const { user } = useAuth();
  const { dark } = useTheme();
  const { t: tr } = useLanguage();
  const t = themes[dark ? 'dark' : 'light'];

  const [client, setClient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    company_logo: '',
    company_name: '',
    company_status: 'SARL',
    company_address: '',
    company_email: '',
    company_phone: '',
    company_website: '',
    white_label: false,
  });

  useEffect(() => {
    const fetchClient = async () => {
      try {
        const res = await api.get('/clients/' + user.client_id);
        setClient(res.data);
        setForm({
          company_logo: res.data.company_logo || '',
          company_name: res.data.company_name || res.data.company || '',
          company_status: res.data.company_status || 'SARL',
          company_address: res.data.company_address || '',
          company_email: res.data.company_email || '',
          company_phone: res.data.company_phone || '',
          company_website: res.data.company_website || '',
          white_label: res.data.white_label || false,
        });
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchClient();
  }, [user.client_id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put('/clients/' + client.id, form);
      alert('Company profile updated successfully!');
    } catch (err) {
      alert(err.response?.data?.message || 'Error saving profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setForm({ ...form, company_logo: reader.result });
    };
    reader.readAsDataURL(file);
  };

  if (loading) return <p style={{ color: t.textMuted, padding: '20px' }}>Loading...</p>;

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto' }}>
      <h2 style={{ fontSize: '24px', fontWeight: '500', color: t.textPrimary, marginBottom: '8px' }}>{tr('companyProfileTitle')}</h2>
      <p style={{ fontSize: '14px', color: t.textMuted, marginBottom: '24px' }}>Customize your brand information.</p>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        
        {/* LOGO */}
        <div style={{ background: t.surface, border: '0.5px solid ' + t.border, borderRadius: '12px', padding: '20px' }}>
          <label style={{ fontSize: '12px', color: t.textMuted, textTransform: 'uppercase', letterSpacing: '.05em', marginBottom: '12px', display: 'block' }}>{tr('logo')}</label>
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            {form.company_logo ? (
              <img src={form.company_logo} alt="Logo" style={{ width: '80px', height: '80px', borderRadius: '12px', objectFit: 'cover', background: t.bg }} />
            ) : (
              <div style={{ width: '80px', height: '80px', borderRadius: '12px', background: t.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', color: t.textMuted }}>No Logo</div>
            )}
            <div>
              <input type="file" accept="image/*" onChange={handleLogoUpload} style={{ display: 'none' }} id="logo-upload" />
              <label htmlFor="logo-upload" style={{ display: 'inline-block', padding: '8px 16px', background: t.bg, border: '0.5px solid ' + t.border, borderRadius: '8px', fontSize: '13px', color: t.textSecond, cursor: 'pointer' }}>{tr('uploadScreenshot')}</label>
              {form.company_logo && <p style={{ fontSize: '11px', color: t.textMuted, marginTop: '8px' }}>Logo uploaded</p>}
            </div>
          </div>
        </div>

        {/* INFOS ENTREPRISE */}
        <div style={{ background: t.surface, border: '0.5px solid ' + t.border, borderRadius: '12px', padding: '20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '11px', color: t.textMuted, textTransform: 'uppercase' }}>{tr('companyName')}</label>
            <input value={form.company_name} onChange={e => setForm({ ...form, company_name: e.target.value })} style={{ padding: '9px 12px', background: t.inputBg, border: '0.5px solid ' + t.border, borderRadius: '8px', fontSize: '13px', color: t.textPrimary, outline: 'none' }} />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '11px', color: t.textMuted, textTransform: 'uppercase' }}>{tr('companyStatus')}</label>
            <select value={form.company_status} onChange={e => setForm({ ...form, company_status: e.target.value })} style={{ padding: '9px 12px', background: t.inputBg, border: '0.5px solid ' + t.border, borderRadius: '8px', fontSize: '13px', color: t.textPrimary, outline: 'none' }}>
              <option value="SARL">SARL</option>
              <option value="SARLU">SARLU</option>
              <option value="SA">SA</option>
              <option value="SAS">SAS</option>
              <option value="SASU">SASU</option>
              <option value="EURL">EURL</option>
              <option value="Auto-entrepreneur">Auto-entrepreneur</option>
            </select>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '11px', color: t.textMuted, textTransform: 'uppercase' }}>{tr('companyAddress')}</label>
            <input value={form.company_address} onChange={e => setForm({ ...form, company_address: e.target.value })} style={{ padding: '9px 12px', background: t.inputBg, border: '0.5px solid ' + t.border, borderRadius: '8px', fontSize: '13px', color: t.textPrimary, outline: 'none' }} placeholder="123 Main Street, City" />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '11px', color: t.textMuted, textTransform: 'uppercase' }}>{tr('companyEmail')}</label>
            <input value={form.company_email} onChange={e => setForm({ ...form, company_email: e.target.value })} style={{ padding: '9px 12px', background: t.inputBg, border: '0.5px solid ' + t.border, borderRadius: '8px', fontSize: '13px', color: t.textPrimary, outline: 'none' }} placeholder="contact@company.com" />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '11px', color: t.textMuted, textTransform: 'uppercase' }}>{tr('companyPhone')}</label>
            <input value={form.company_phone} onChange={e => setForm({ ...form, company_phone: e.target.value })} style={{ padding: '9px 12px', background: t.inputBg, border: '0.5px solid ' + t.border, borderRadius: '8px', fontSize: '13px', color: t.textPrimary, outline: 'none' }} placeholder="+33 6 12 34 56 78" />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '11px', color: t.textMuted, textTransform: 'uppercase' }}>{tr('companyWebsite')}</label>
            <input value={form.company_website} onChange={e => setForm({ ...form, company_website: e.target.value })} style={{ padding: '9px 12px', background: t.inputBg, border: '0.5px solid ' + t.border, borderRadius: '8px', fontSize: '13px', color: t.textPrimary, outline: 'none' }} placeholder="https://www.company.com" />
          </div>
        </div>

        {/* MARQUE BLANCHE */}
        <div style={{ background: t.surface, border: '0.5px solid ' + t.border, borderRadius: '12px', padding: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <input type="checkbox" id="white_label" checked={form.white_label} onChange={e => setForm({ ...form, white_label: e.target.checked })} style={{ width: '18px', height: '18px', cursor: 'pointer' }} />
            <label htmlFor="white_label" style={{ fontSize: '14px', color: t.textPrimary, cursor: 'pointer' }}>
              {tr('whiteLabel')}
            </label>
          </div>
        </div>

        <button type="submit" disabled={saving} style={{ padding: '12px', background: '#6366f1', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: '500', cursor: 'pointer', opacity: saving ? 0.7 : 1 }}>
          {saving ? 'Saving...' : tr('saveProfile')}
        </button>
      </form>
    </div>
  );
};

export default ClientSettings;