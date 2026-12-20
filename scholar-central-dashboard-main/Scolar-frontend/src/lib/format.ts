export const CURRENCY = 'USD';
export const money = (n: number | string) =>
  new Intl.NumberFormat(undefined, { style: 'currency', currency: CURRENCY, maximumFractionDigits: 2 }).format(Number(n) || 0);
export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const CURRENCY_SYMBOL = money(0).replace(/[\d.,\s]/g, '');
export const FINE_PER_DAY = 1;
