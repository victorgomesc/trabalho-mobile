const assert = require("node:assert/strict");
const { once } = require("node:events");
const { after, before, test } = require("node:test");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const secret = "jwt-secret-for-authentication-tests-only";
const webOrigin = "http://localhost:8081";
const webHeaders = { Origin: webOrigin, "X-Session-Mode": "cookie" };
const password = "senha-valida";
const user = {
  id: "a8a80c81-53bb-471c-bbcc-25bae682a59a",
  email: "usuario@example.com",
  name: "Usuário",
  balance: 0,
  createdAt: new Date(),
};
const revoked = new Set();
let revocationUnavailable = false;
let server;
let baseUrl;

before(async () => {
  process.env.NODE_ENV = "test";
  process.env.DATABASE_URL = "postgresql://test:test@localhost:5432/not_used";
  process.env.JWT_SECRET = secret;
  process.env.JWT_EXPIRES_IN = "1d";
  process.env.WEB_ORIGINS = webOrigin;
  const passwordHash = await bcrypt.hash(password, 4);
  const database = require("../dist/config/database");
  database.prisma = {
    user: {
      async findUnique({ where, select }) {
        if (where.email !== user.email && where.id !== user.id) return null;
        return select ? user : { ...user, passwordHash };
      },
    },
    revokedSession: {
      async findUnique({ where: { tokenHash } }) {
        return revoked.has(tokenHash) ? { tokenHash } : null;
      },
      async deleteMany() {},
      async createMany({ data: { tokenHash } }) {
        if (revocationUnavailable) throw new Error("Revogação indisponível no teste");
        revoked.add(tokenHash);
      },
    },
    $transaction: (operations) => Promise.all(operations),
  };

  const { app } = require("../dist/app");
  server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  baseUrl = `http://127.0.0.1:${server.address().port}/api`;
});

after(async () => {
  if (server?.listening) {
    const closed = once(server, "close");
    server.close();
    await closed;
  }
});

function login(body = { email: user.email, password }, headers = {}) {
  return fetch(`${baseUrl}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(body),
  });
}

function register(body) {
  return fetch(`${baseUrl}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

function profile(headers) {
  return fetch(`${baseUrl}/users/me`, { headers });
}

function logout(headers) {
  return fetch(`${baseUrl}/auth/logout`, { method: "POST", headers });
}

test("cadastro valida os campos e retorna conflito para e-mail duplicado", async () => {
  const duplicate = await register({
    name: "Usuário Exemplo",
    email: user.email,
    password,
  });
  assert.equal(duplicate.status, 409);
  assert.deepEqual(await duplicate.json(), { error: "E-mail já cadastrado" });

  const invalid = await register({
    name: "Ab",
    email: "email-inválido",
    password: "123",
  });
  assert.equal(invalid.status, 422);
});

test("credenciais incorretas retornam 401 e erro de validação retorna 422", async () => {
  for (const body of [
    { email: user.email, password: "incorreta" },
    { email: "inexistente@example.com", password },
  ]) {
    const response = await login(body);
    assert.equal(response.status, 401);
    assert.deepEqual(await response.json(), { error: "E-mail ou senha inválidos" });
  }
  assert.equal((await login({ email: "inválido", password: "" })).status, 422);
});

test("o cookie restaura a sessão web, expira e é apagado no logout", async () => {
  const preflight = await fetch(`${baseUrl}/auth/login`, {
    method: "OPTIONS",
    headers: {
      Origin: webOrigin,
      "Access-Control-Request-Method": "POST",
      "Access-Control-Request-Headers": "content-type,x-session-mode",
    },
  });
  assert.equal(preflight.status, 204);
  assert.match(preflight.headers.get("Access-Control-Allow-Headers") ?? "", /x-session-mode/);

  const response = await login(undefined, webHeaders);
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("Access-Control-Allow-Origin"), webOrigin);
  assert.equal(response.headers.get("Access-Control-Allow-Credentials"), "true");
  const setCookie = response.headers.get("Set-Cookie") ?? "";
  assert.match(setCookie, /; HttpOnly/);
  assert.match(setCookie, /; SameSite=Lax/);
  const expires = /Expires=([^;]+)/.exec(setCookie)?.[1] ?? "";
  assert.ok(Date.parse(expires) > Date.now());
  assert.equal((await response.json()).token, undefined);

  const Cookie = setCookie.split(";")[0];
  const restored = await profile({ Origin: webOrigin, Cookie });
  assert.equal(restored.status, 200);
  assert.equal((await restored.json()).user.id, user.id);

  const ended = await logout({ Origin: webOrigin, Cookie });
  assert.equal(ended.status, 204);
  assert.match(ended.headers.get("Set-Cookie") ?? "", /^investflow_session=;/);
  assert.equal((await profile({ ...webHeaders, Cookie })).status, 401);
  assert.equal((await logout(webHeaders)).status, 204);
});

test("uma origem não autorizada não inicia nem encerra uma sessão web", async () => {
  const hostile = { ...webHeaders, Origin: "http://outro.example.com" };
  const response = await login(undefined, hostile);
  assert.equal(response.status, 403);
  assert.equal(response.headers.get("Set-Cookie"), null);

  const authorized = await login(undefined, webHeaders);
  const Cookie = authorized.headers.get("Set-Cookie").split(";")[0];
  assert.equal((await logout({ Origin: hostile.Origin, Cookie })).status, 403);
  assert.equal((await profile({ ...webHeaders, Cookie })).status, 200);
});

test("logout mobile revoga apenas a sessão atual e pode ser repetido", async () => {
  const first = await (await login()).json();
  const second = await (await login()).json();
  assert.ok(first.token);
  assert.ok(second.token);
  assert.notEqual(first.token, second.token);
  const headers = { Authorization: `Bearer ${first.token}` };

  assert.equal((await profile(headers)).status, 200);
  assert.equal((await logout(headers)).status, 204);
  assert.equal((await logout(headers)).status, 204);
  assert.equal((await profile(headers)).status, 401);
  assert.equal((await profile({ Authorization: `Bearer ${second.token}` })).status, 200);
});

test("JWTs já emitidos continuam válidos até a expiração ou logout", async () => {
  const token = jwt.sign({}, secret, { subject: user.id, expiresIn: "1h" });
  const expired = jwt.sign({}, secret, { subject: user.id, expiresIn: -1 });
  const headers = { Authorization: `Bearer ${token}` };
  assert.equal((await profile(headers)).status, 200);
  assert.equal((await profile({ Authorization: `Bearer ${expired}` })).status, 401);
  assert.equal((await logout(headers)).status, 204);
  assert.equal((await profile(headers)).status, 401);
});

test("falha de revogação permite tentar o logout novamente", async () => {
  const loginResponse = await login(undefined, webHeaders);
  const Cookie = (loginResponse.headers.get("Set-Cookie") ?? "").split(";")[0];
  const headers = { ...webHeaders, Cookie };
  revocationUnavailable = true;
  try {
    const failure = await logout(headers);
    assert.equal(failure.status, 500);
    assert.equal(failure.headers.get("Set-Cookie"), null);
    assert.equal((await profile(headers)).status, 200);
  } finally {
    revocationUnavailable = false;
  }
  assert.equal((await logout(headers)).status, 204);
  assert.equal((await profile(headers)).status, 401);
});
