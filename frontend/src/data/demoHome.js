// Dados de demonstração, não representam investimentos reais.
export const demoHome = {
  user: { name: 'Victor' },
  balance: 5200,
  positions: [
    { id: 'p1', symbol: 'PETR4', name: 'Petrobras', type: 'Ação', quantity: 50, averagePrice: 32, currentPrice: 35.8 },
    { id: 'p2', symbol: 'AAPL', name: 'Apple Inc.', type: 'Ação', quantity: 10, averagePrice: 128, currentPrice: 134 },
    { id: 'p3', symbol: 'ITUB4', name: 'Itaú Unibanco', type: 'Ação', quantity: 30, averagePrice: 30.1, currentPrice: 33.12 },
    { id: 'p4', symbol: 'IVVB11', name: 'iShares S&P 500', type: 'ETF', quantity: 5, averagePrice: 275, currentPrice: 288.4 },
  ],
  transactions: [
    { id: 't1', symbol: 'PETR4', name: 'Petrobras', type: 'BUY', quantity: 10, total: 350, date: '2026-03-28' },
    { id: 't2', symbol: 'AAPL', name: 'Apple Inc.', type: 'BUY', quantity: 2, total: 256, date: '2026-03-25' },
    { id: 't3', symbol: 'ITUB4', name: 'Itaú Unibanco', type: 'SELL', quantity: 5, total: 165.6, date: '2026-03-20' },
  ],
};
