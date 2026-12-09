import React, { useState } from 'react';
import { SYMBOLS } from '../utils/currency.jsx'; // <-- Import avec .jsx

const CurrencySelector = ({ selected, onChange, t }) => {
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

export default CurrencySelector;