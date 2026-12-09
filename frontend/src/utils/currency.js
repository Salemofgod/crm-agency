// Fixed exchange rates (Base: 1 USD)
export const RATES = {
  USD: 1,
  EUR: 0.92,
  XAF: 600,
  RUB: 90,
  CNY: 7.2,
};

export const SYMBOLS = {
  USD: '$',
  EUR: '€',
  XAF: 'FCFA',
  RUB: '₽',
  CNY: '¥',
};

export const convertCurrency = (amountInUSD, targetCurrency = 'USD') => {
  const amount = parseFloat(amountInUSD) || 0;
  const rate = RATES[targetCurrency] || 1;
  const converted = amount * rate;
  
  if (targetCurrency === 'XAF') {
    return Math.round(converted).toLocaleString('fr-FR') + ' ' + SYMBOLS.XAF;
  }
  if (targetCurrency === 'RUB') {
    return Math.round(converted).toLocaleString('ru-RU') + ' ' + SYMBOLS.RUB;
  }
  if (targetCurrency === 'CNY') {
    return SYMBOLS.CNY + converted.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  return SYMBOLS[targetCurrency] + converted.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

// NOUVEAU : Composant React pour choisir la devise
import React, { useState } from 'react';

export const CurrencySelector = ({ selected, onChange, t }) => {
  const [open, setOpen] = useState(false);

  return (
    <div style={{ position: 'relative', display: 'inline-block' }}>
      <button 
        onClick={() => setOpen(!open)}
        style={{ 
          padding: '6px 12px', 
          background: t.surface, 
          border: '0.5px solid ' + t.border, 
          borderRadius: '6px', 
          fontSize: '12px', 
          color: t.textPrimary, 
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: '6px'
        }}
      >
        {SYMBOLS[selected]} {selected}
        <span style={{ fontSize: '10px' }}>▼</span>
      </button>
      
      {open && (
        <div style={{ 
          position: 'absolute', 
          top: '110%', 
          right: 0, 
          background: t.surface, 
          border: '0.5px solid ' + t.border, 
          borderRadius: '6px', 
          padding: '4px', 
          zIndex: 10,
          minWidth: '80px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.2)'
        }}>
          {Object.keys(SYMBOLS).map(curr => (
            <div 
              key={curr}
              onClick={() => { onChange(curr); setOpen(false); }}
              style={{ 
                padding: '6px 10px', 
                fontSize: '12px', 
                color: t.textPrimary, 
                cursor: 'pointer',
                borderRadius: '4px',
                background: selected === curr ? t.bg : 'transparent',
                display: 'flex',
                gap: '6px'
              }}
            >
              {SYMBOLS[curr]} {curr}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};