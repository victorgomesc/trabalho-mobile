export async function login({ email, password }) {
  if (email.toLowerCase() !== 'demo@investflow.test' || password !== 'demo1234') {
    throw new Error('E-mail ou senha inválidos.');
  }
  return { mode: 'demo' };
}
