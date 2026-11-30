function number(value, field) {
  if (!['number', 'string'].includes(typeof value) || (typeof value === 'string' && !value.trim()) || !Number.isFinite(Number(value))) {
    throw new Error(`Resposta inválida da API: ${field}.`);
  }
  return Number(value);
}
export function adaptHome(user, portfolio, positions, assets) {
  if (!user?.id || typeof user.name !== 'string' || !portfolio || !Array.isArray(positions) || !Array.isArray(assets)) throw new Error('Resposta inválida da API.');
  const byId = new Map(assets.map(asset => [asset.id, asset]));
  return {
    user,
    balance: number(user.balance, 'balance'),
    summary: {
      invested: number(portfolio.totalInvested, 'totalInvested'),
      currentValue: number(portfolio.currentValue, 'currentValue'),
      profit: number(portfolio.profitLoss, 'profitLoss'),
      count: number(portfolio.assetCount, 'assetCount'),
    },
    positions: positions.map(p => {
      if (!p?.id || typeof p.ticker !== 'string' || typeof p.assetName !== 'string') throw new Error('Posição inválida da API.');
      return {
        id: p.id, symbol: p.ticker, name: p.assetName,
        type: byId.get(p.assetId)?.type?.trim() || 'Não informado',
        quantity: number(p.quantity, 'quantity'), averagePrice: number(p.averagePrice, 'averagePrice'),
        currentPrice: number(p.currentPrice, 'currentPrice'), invested: number(p.investedValue, 'investedValue'),
        currentValue: number(p.currentValue, 'currentValue'), profit: number(p.profitLoss, 'profitLoss'),
      };
    }),
    transactions: null,
  };
}

export function buildHomeSummary(data) {
  if (!data) return { positions: [], distribution: [], invested: 0, currentValue: 0, profit: 0, count: 0 };
  const positions = [...data.positions].sort((a,b) => b.currentValue - a.currentValue);
  const groups = new Map();
  for (const p of positions) {
    const label = p.type === 'Ação' ? 'Ações' : p.type;
    if (p.currentValue > 0) groups.set(label, (groups.get(label) || 0) + p.currentValue);
  }
  const total = [...groups.values()].reduce((a,b) => a+b, 0);
  const distribution = [...groups].map(([label, value]) => ({ label, value, percentage: value / total * 100 }));
  return { ...data.summary, positions, distribution };
}
