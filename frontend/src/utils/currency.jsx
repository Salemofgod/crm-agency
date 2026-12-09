// Taux de change fixes (Base: 1 USD)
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

// NOUVEAU : Convertit un montant d'une devise vers USD
export const convertToUSD = (amount, fromCurrency = 'USD') => {
  const rate = RATES[fromCurrency] || 1;
  return parseFloat(amount) / rate;
};