const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const number = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 6 });
export const formatCurrency = (value) => currency.format(value).replace(/\u00a0/g, ' ');
export const formatSignedCurrency = (value) => `${value > 0 ? '+' : value < 0 ? '-' : ''}${formatCurrency(Math.abs(value))}`;
export const formatNumber = (value) => number.format(value);
export function formatDate(value) {
  // Datas ISO sem horário não devem mudar de dia por causa do fuso.
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value.split('-').reverse().join('/');
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'Data indisponível' : date.toLocaleDateString('pt-BR');
}
