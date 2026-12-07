import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { themes } from '../theme';

const Login = () => {
  const { login, user } = useAuth();
  const { dark, toggle } = useTheme();
  const t = themes[dark ? 'dark' : 'light'];
  const navigate = useNavigate();
  const emailRef    = useRef();
  const passwordRef = useRef();
  const [error,   setError]   = useState('');
  const [loading, setLoading] = useState(false);
  
  // NOUVEAU : État pour afficher/masquer le mot de passe
  const [showPassword, setShowPassword] = useState(false);

  if (user) { navigate('/'); return null; }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const email    = emailRef.current.value.replace(/^mailto:/i, '').trim();
    const password = passwordRef.current.value;
    
    try {
      await login(email, password);
      
      const storedUser = JSON.parse(localStorage.getItem('user'));
      if (storedUser && storedUser.role === 'client') {
        navigate('/my-projects');
      } else {
        navigate('/');
      }
    } catch (err) {
      setError(err.message || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: t.bg,
      position: 'relative',
    }}>
      <button
        onClick={toggle}
        style={{
          position: 'absolute',
          top: '20px',
          right: '24px',
          background: t.surface,
          border: '0.5px solid ' + t.border,
          borderRadius: '8px',
          padding: '8px 14px',
          fontSize: '13px',
          color: t.textSecond,
          cursor: 'pointer',
        }}
      >
        {dark ? 'Light mode' : 'Dark mode'}
      </button>

      <div style={{
        background: t.surface,
        border: '0.5px solid ' + t.border,
        borderRadius: '16px',
        padding: '40px',
        width: '100%',
        maxWidth: '380px',
      }}>
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '24px' }}>
          <img 
            src="/logo.png" 
            alt="CRM Agency Logo" 
            style={{ 
              width: '140px', 
              height: '140px', 
              borderRadius: '24px', 
              objectFit: 'cover',
              boxShadow: '0 8px 24px rgba(0,0,0,0.4)' 
            }} 
          />
        </div>

        <h1 style={{
          fontSize: '20px',
          fontWeight: '500',
          color: t.textPrimary,
          textAlign: 'center',
          marginBottom: '4px',
        }}>
          Welcome back
        </h1>
        <p style={{
          fontSize: '13px',
          color: t.textMuted,
          textAlign: 'center',
          marginBottom: '28px',
        }}>
          Sign in to CrmAgency
        </p>

        {error && (
          <div style={{
            background: '#3b0f0f',
            border: '0.5px solid #7f1d1d',
            color: '#f87171',
            padding: '10px 14px',
            borderRadius: '8px',
            fontSize: '13px',
            marginBottom: '16px',
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{
              fontSize: '12px',
              fontWeight: '500',
              color: t.textSecond,
              textTransform: 'uppercase',
              letterSpacing: '.05em',
            }}>
              Email
            </label>
            <input
              ref={emailRef}
              type="text"
              defaultValue=""
              style={{
                padding: '10px 14px',
                background: t.inputBg,
                border: '0.5px solid ' + t.border,
                borderRadius: '8px',
                fontSize: '14px',
                color: t.textPrimary,
                outline: 'none',
              }}
              placeholder="you@agency.com"
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck="false"
              data-form-type="other"
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{
              fontSize: '12px',
              fontWeight: '500',
              color: t.textSecond,
              textTransform: 'uppercase',
              letterSpacing: '.05em',
            }}>
              Password
            </label>
            {/* CONTENEUR POUR L'INPUT ET L'ŒIL */}
            <div style={{ position: 'relative' }}>
              <input
                ref={passwordRef}
                type={showPassword ? 'text' : 'password'}
                defaultValue=""
                style={{
                  padding: '10px 40px 10px 14px', // Espace à droite pour l'icône
                  background: t.inputBg,
                  border: '0.5px solid ' + t.border,
                  borderRadius: '8px',
                  fontSize: '14px',
                  color: t.textPrimary,
                  outline: 'none',
                  width: '100%',
                  boxSizing: 'border-box',
                }}
                placeholder="••••••••"
                autoComplete="new-password"
                data-form-type="other"
              />
              {/* ICÔNE DE L'ŒIL */}
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute',
                  right: '10px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '4px',
                  color: t.textMuted,
                }}
              >
                {showPassword ? (
                  // Œil barré (mot de passe visible)
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                    <line x1="1" y1="1" x2="23" y2="23"></line>
                  </svg>
                ) : (
                  // Œil ouvert (mot de passe masqué)
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                    <circle cx="12" cy="12" r="3"></circle>
                  </svg>
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              padding: '11px',
              background: '#6366f1',
              color: '#fff',
              border: 'none',
              borderRadius: '8px',
              fontSize: '14px',
              fontWeight: '500',
              marginTop: '4px',
              cursor: 'pointer',
              opacity: loading ? 0.7 : 1,
            }}
          >
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;