import { demoHome } from '../data/demoHome';

// Substituir somente este adaptador quando os contratos reais forem conhecidos.
// getHomeData deve devolver { user: { name }, balance, positions, transactions }.
export async function getHomeData() {
  return demoHome;
}
