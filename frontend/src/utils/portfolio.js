const roundMoney = (value) => Math.round((value + Number.EPSILON) * 100) / 100;
export function summarizePortfolio(positions) {
  const enriched = positions.map((position) => {
    const invested = roundMoney(position.quantity * position.averagePrice);
    const currentValue = roundMoney(position.quantity * position.currentPrice);
    return { ...position, invested, currentValue, profit: roundMoney(currentValue - invested) };
  });
  const invested = roundMoney(enriched.reduce((sum, p) => sum + p.invested, 0));
  const currentValue = roundMoney(enriched.reduce((sum, p) => sum + p.currentValue, 0));
  const groups = new Map();
  enriched.forEach((p) => {
    const label = p.type === 'Ação' ? 'Ações' : p.type;
    groups.set(label, (groups.get(label) || 0) + p.currentValue);
  });
  const distribution = [...groups].filter(([, value]) => value > 0).map(([label, value]) => ({
    label, value: roundMoney(value), percentage: currentValue > 0 ? value / currentValue * 100 : 0,
  }));
  return { positions: enriched, invested, currentValue, profit: roundMoney(currentValue - invested), count: enriched.length, distribution };
}
