## Identificação da Equipe

**Disciplina:** Desenvolvimento de Software para Dispositivos Móveis  
**Período:** 2026.2  
**Projeto:** InvestFlow - Carteira de Investimentos  

| Nome completo | Matrícula | Turma | Turno | GitHub |
| --- | --- | --- | --- | --- |
| Amanda Silva de Oliveira | [555298] | [T02] | [Noite] | [@amndaoliveira](https://github.com/amndaoliveira) |
| Pedro Lucas Silva dos Santos | [554973] | [T02] | [Noite] | [@pedrolucasdeveloper](https://github.com/pedrolucasdeveloper) |
| Cleuvya Vitória Oliveira dos Santos | [555436] | [T02] | [Noite] | [@Cleuvya-Vitoria](https://github.com/Cleuvya-Vitoria) |
| Victor Gomes da Costa | [511356] | [T02] | [Noite] | [@victorgomesc](https://github.com/victorgomesc) |
| Damião Gomes da Silva Neto | [548316] | [T02] | [Noite] | [@dam1aoGomes](https://github.com/dam1aoGomes)|

### Descrição do projeto

O **InvestFlow** é uma aplicação para acompanhamento de carteiras de investimentos, desenvolvida como continuidade da Etapa I da disciplina. Seu objetivo é reunir em um único ambiente informações sobre ativos financeiros, posições de investimento e desempenho da carteira, reduzindo a necessidade de controlar esses dados manualmente em planilhas.

O público-alvo são pessoas que desejam organizar e acompanhar seus investimentos. Por exemplo, um usuário pode criar uma conta, cadastrar uma posição informando o ativo, a quantidade adquirida e o preço médio de aquisição e consultar, na página inicial, o valor investido, o valor atual e o lucro ou prejuízo da carteira.

A aplicação possui telas de login, registro, página inicial, ativos e carteira. O frontend consome a API REST e utiliza dados persistidos em PostgreSQL. O sistema tem caráter acadêmico e não executa ordens reais no mercado financeiro.

### API REST

#### Tecnologias

| Tecnologia | Finalidade |
| --- | --- |
| Node.js e TypeScript | Ambiente de execução e linguagem do backend |
| Express 5 | Rotas e processamento de requisições HTTP |
| Prisma 6 | Acesso ao banco de dados e migrations |
| PostgreSQL 15+ | Persistência dos dados |
| Zod | Validação de entradas |
| JWT e bcryptjs | Autenticação e proteção das senhas |
| Helmet e CORS | Configuração de segurança HTTP e acesso entre origens |
| Dotenv, Morgan e TSX | Variáveis de ambiente, logs e desenvolvimento |

#### Execução do backend

Pré-requisitos: Git, Node.js com npm (versão compatível com as dependências de ambos os projetos; preferencialmente uma versão LTS), PostgreSQL 15 ou superior em execução. Docker é uma alternativa para executar o banco localmente.

Clone o repositório e instale as dependências:

```bash
git clone https://github.com/victorgomesc/trabalho-mobile.git
cd trabalho-mobile/backend
npm install
```

Crie um banco PostgreSQL chamado `investment_wallet`, caso ainda não exista. Se preferir usar Docker, com o Docker Desktop em execução, uma opção para um ambiente local novo é:

```bash
docker run --name investment-wallet-db -e POSTGRES_USER=postgres -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=investment_wallet -p 127.0.0.1:5432:5432 -v investment-wallet-data:/var/lib/postgresql/data -d postgres:15
```

O exemplo Docker utiliza credenciais exclusivamente de desenvolvimento. Se o banco já estiver configurado, não crie outro container. Para reiniciar um container já criado, use `docker start investment-wallet-db`.

Copie o arquivo `.env.example` para `.env` dentro de `backend/`, caso ainda não exista:

```powershell
# Windows (PowerShell)
Copy-Item .env.example .env
```

```bash
# Linux/macOS
cp .env.example .env
```

Ajuste as variáveis de ambiente:

```env
NODE_ENV=development
PORT=3333
DATABASE_URL="postgresql://postgres:SUA_SENHA@localhost:5432/investment_wallet?schema=public"
JWT_SECRET="SUBSTITUA_POR_UM_SEGREDO_ALEATORIO_DE_NO_MINIMO_32_CARACTERES"
JWT_EXPIRES_IN="1d"
WEB_ORIGINS="http://localhost:8081"
```

- `DATABASE_URL`: endereço e credenciais do banco. Para o container de exemplo, a senha é `postgres`.
- `JWT_SECRET`: segredo próprio com pelo menos 32 caracteres. Não utilize o valor ilustrativo em produção.
- `JWT_EXPIRES_IN`: duração da sessão/token.
- `WEB_ORIGINS`: origens web permitidas, separadas por vírgula, sem barra final. Ajuste conforme a URL exibida pelo Expo.

Aplique as migrations versionadas e gere o Prisma Client:

```bash
npx prisma migrate deploy
npx prisma generate
npm run dev
```

A API estará disponível por padrão em `http://localhost:3333/api`. Verifique a conexão com o banco acessando [o healthcheck](http://localhost:3333/api/health). O resultado esperado é `status: ok` e `database: connected`.

Para consultar o banco visualmente, utilize `npx prisma studio` em outro terminal, dentro de `backend/`.

Documentação complementar: [README do backend](backend/README.md).

#### Entidades

| Entidade | Principais atributos | Responsabilidade |
| --- | --- | --- |
| `User` | `id`, `name`, `email`, `passwordHash`, `balance`, `createdAt` | Usuário, autenticação e saldo disponível |
| `Asset` | `id`, `ticker`, `name`, `type`, `currentPrice`, `updatedAt` | Cadastro e informações do ativo financeiro |
| `PortfolioPosition` | `id`, `userId`, `assetId`, `quantity`, `averagePrice`, `updatedAt` | Posição de um usuário em determinado ativo |
| `Transaction` | `id`, `userId`, `assetId`, `type`, `quantity`, `unitPrice`, `totalAmount`, `createdAt` | Estrutura prevista para histórico de movimentações |

Um usuário pode possuir várias posições, e um ativo pode estar associado a vários usuários. A combinação `userId` e `assetId` é única na tabela de posições. A autenticação também utiliza controle de sessão para permitir revogação no logout, conforme a documentação atualizada do backend.

O modelo de referência encontra-se em [prisma/schema.prisma](backend/prisma/schema.prisma).

#### Endpoints

Todas as rotas utilizam o prefixo `/api`. Os recursos protegidos exigem autenticação; as operações administrativas de ativos estão sujeitas às permissões do usuário.

| Método | Rota | Finalidade | Resposta esperada em sucesso |
| --- | --- | --- | --- |
| GET | `/api/` | Consultar informações da API | 200 — informações do serviço |
| GET | `/api/health` | Verificar API e banco | 200 — status da conexão |
| POST | `/api/auth/register` | Cadastrar usuário | 201 — usuário criado |
| POST | `/api/auth/login` | Autenticar usuário | 200 — dados de sessão/usuário |
| POST | `/api/auth/logout` | Revogar sessão | Sucesso do encerramento |
| GET | `/api/users/me` | Consultar perfil e saldo | 200 — objeto `user` |
| GET | `/api/assets` | Listar ativos | 200 — lista de ativos |
| GET | `/api/assets/:id` | Consultar ativo | 200 — ativo |
| POST | `/api/assets` | Cadastrar ativo | 201 — ativo criado |
| PATCH | `/api/assets/:id` | Atualizar ativo | 200 — ativo atualizado |
| DELETE | `/api/assets/:id` | Excluir ativo | 204 — sem conteúdo |
| GET | `/api/positions` | Listar posições do usuário | 200 — lista de posições |
| GET | `/api/positions/:id` | Consultar posição | 200 — posição |
| POST | `/api/positions` | Cadastrar posição | 201 — posição criada |
| PATCH | `/api/positions/:id` | Atualizar posição | 200 — posição atualizada |
| DELETE | `/api/positions/:id` | Excluir posição | 204 — sem conteúdo |
| GET | `/api/portfolio` | Consultar resumo da carteira | 200 — indicadores financeiros |

Os exemplos a seguir são ilustrativos, com dados fictícios. Os identificadores e valores retornados dependem do banco. Os contratos de ativos e posições têm como referência o código disponibilizado durante o desenvolvimento; conferir eventuais mudanças na versão final.

**Cadastro — `POST /api/auth/register`**

Entrada:

```json
{
  "name": "Usuario Demonstracao",
  "email": "demonstracao@example.com",
  "password": "SenhaExemplo123"
}
```

Saída de exemplo (campos principais):

```json
{
  "message": "Usuário cadastrado com sucesso",
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "name": "Usuario Demonstracao",
    "email": "demonstracao@example.com",
    "balance": "0"
  }
}
```

**Login — `POST /api/auth/login`**

Entrada:

```json
{
  "email": "demonstracao@example.com",
  "password": "SenhaExemplo123"
}
```

Exemplo de retorno parcial no mobile:

```json
{
  "token": "JWT_GERADO_PELA_API",
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "name": "Usuario Demonstracao",
    "email": "demonstracao@example.com"
  }
}
```

No mobile e em clientes HTTP, o token é enviado nas requisições protegidas por meio do cabeçalho `Authorization: Bearer <token>`. Na web, a sessão é mantida por cookie `HttpOnly` e as requisições autenticadas incluem credenciais.

**Ativos — `POST /api/assets`** (utilizar conta autorizada)

Entrada:

```json
{
  "ticker": "PETR4",
  "name": "Petrobras PN",
  "type": "Ação",
  "currentPrice": 35.8
}
```

Saída parcial de exemplo:

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440001",
  "ticker": "PETR4",
  "name": "Petrobras PN",
  "type": "Ação",
  "currentPrice": 35.8
}
```

Para listar, utilize `GET /api/assets`; para atualizar o preço, envie `{"currentPrice": 36.5}` em `PATCH /api/assets/:id`; para excluir, utilize `DELETE /api/assets/:id`.

**Posições — `POST /api/positions`**

Entrada (usar o ID de um ativo existente):

```json
{
  "assetId": "550e8400-e29b-41d4-a716-446655440001",
  "quantity": 20,
  "averagePrice": 10
}
```

Saída parcial de exemplo:

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440002",
  "assetId": "550e8400-e29b-41d4-a716-446655440001",
  "quantity": 20,
  "averagePrice": 10
}
```

Para consultar posições, utilize `GET /api/positions`. Para alterar a quantidade, envie `{"quantity": 25}` em `PATCH /api/positions/:id`; para excluir, utilize `DELETE /api/positions/:id`.

**Resumo da carteira — `GET /api/portfolio`**

Exemplo de resposta para uma posição com 20 unidades, preço médio de R$ 10,00 e cotação de R$ 35,80:

```json
{
  "totalInvested": 200,
  "currentValue": 716,
  "profitLoss": 516,
  "assetCount": 1,
  "returnPercentage": 258
}
```

Os indicadores são calculados a partir das posições e do preço atual dos ativos. O saldo disponível é uma informação independente, recuperada do perfil do usuário.

#### Validações e tratamento de erros

- Cadastro: nome de 3 a 100 caracteres; e-mail válido de até 150 caracteres e único; senha de 6 a 72 caracteres. A confirmação da senha é validada no frontend.
- Login: e-mail válido e senha obrigatória. Credenciais inválidas retornam HTTP 401 após a correção de autenticação.
- Ativos: ticker, nome e tipo obrigatórios e preço atual positivo.
- Posições: ativo existente, identificadores válidos, quantidade e preço médio positivos; uma posição por usuário e ativo.
- Autorização: acesso à carteira vinculado ao usuário autenticado e restrição de operações conforme permissões.

| HTTP | Significado |
| --- | --- |
| 200 / 201 / 204 | Consulta ou alteração concluída, criação ou exclusão sem conteúdo |
| 400 | Requisição inválida ou violação de regra de negócio, conforme o endpoint |
| 401 | Credenciais inválidas ou sessão não autorizada |
| 403 | Operação não permitida para o usuário |
| 404 | Recurso ou rota inexistente |
| 422 | Dados inválidos na validação Zod |
| 500 | Erro interno do servidor |

Exemplo de erro:

```json
{
  "error": "E-mail ou senha inválidos"
}
```

#### Persistência e segurança

Os dados são armazenados no PostgreSQL e acessados pelo Prisma ORM. As migrations versionam as alterações do banco. As senhas são armazenadas como hashes bcrypt, não em texto puro. A sessão utiliza JWT, armazenamento seguro no mobile e cookie `HttpOnly` na web. O logout revoga a sessão no servidor, conforme a documentação da autenticação.

O frontend consulta novamente os dados persistidos ao carregar a carteira, permitindo que os registros permaneçam disponíveis após o encerramento da aplicação.

### Aplicação mobile

**Protótipo:** [Inserir URL pública do Figma ou ferramenta equivalente, com pelo menos três telas]

#### Tecnologias

| Tecnologia | Finalidade |
| --- | --- |
| React Native e JavaScript | Interface e componentes |
| Expo (template Blank) | Ambiente de desenvolvimento e execução multiplataforma |
| Axios | Consumo da API REST |
| Expo SecureStore | Armazenamento seguro de token no mobile |
| Expo Constants | Detecção do host Expo em desenvolvimento |
| react-native-safe-area-context | Respeito às áreas seguras |
| react-native-svg | Gráfico e ícones |

#### Telas e funcionalidades

| Tela | Funcionalidades |
| --- | --- |
| Login | Autenticação, validação, visibilidade da senha e feedback de erros |
| Criar conta | Formulário de cadastro, confirmação da senha e integração com a API |
| Página Inicial | Saudação, saldo, total investido, valor atual, lucro/prejuízo, quantidade de ativos, gráfico e posições principais |
| Ativos | Consulta de ativos e formulários de gerenciamento, conforme as permissões disponíveis |
| Carteira | Consulta e gerenciamento das posições de investimento |

A navegação é centralizada em `AppNavigator.js`. O aplicativo separa telas, componentes reutilizáveis, hooks, serviços, tema e utilitários. Os serviços realizam requisições HTTP e os hooks organizam o estado e o carregamento dos dados.

#### Execução do frontend

Com o backend em execução, abra outro terminal na raiz do repositório:

```bash
cd frontend
npm install
```

As dependências devem ser instaladas pelo `package.json` versionado. Copie `.env.example` para `.env`, se necessário, e configure o endereço da API.

Para execução web local:

```env
EXPO_PUBLIC_API_URL=http://localhost:3333/api
```

```bash
npx expo start --web
```

Use o mesmo hostname (`localhost`) para o frontend e a API, de modo a preservar a autenticação web por cookies. Se o Expo utilizar uma origem diferente da configurada, ajuste `WEB_ORIGINS` no backend.

Para emulador Android Studio, configure:

```env
EXPO_PUBLIC_API_URL=http://10.0.2.2:3333/api
```

Depois execute `npx expo start` e pressione `a` com o emulador disponível.

Para Expo Go em dispositivo físico, conecte o computador e o celular à mesma rede local. Em desenvolvimento, a configuração atual tenta obter automaticamente o host do Expo quando não existe uma URL manual. Remova ou comente a variável `EXPO_PUBLIC_API_URL` para utilizar essa detecção e execute:

```bash
npx expo start --lan --clear
```

Escaneie o QR Code no Expo Go. Se necessário, configure manualmente `EXPO_PUBLIC_API_URL=http://IP_DO_COMPUTADOR:3333/api`, substituindo o endereço pelo IPv4 da máquina. A rede e o firewall precisam permitir acesso à porta 3333. Teste `/api/health` no navegador do dispositivo. O modo tunnel do Expo não publica automaticamente a API.

Para produção, configure explicitamente a URL HTTPS da API. Nunca coloque senhas de banco ou o segredo JWT em variáveis `EXPO_PUBLIC_*`.

#### Demonstração da integração

1. Inicie o banco, o backend e o frontend.
2. Crie uma conta de demonstração pelo aplicativo ou pela API de registro.
3. Faça login e confira a identificação do usuário na Home.
4. Consulte ativos existentes e cadastre uma posição na carteira.
5. Altere a quantidade ou o preço médio da posição e confira os indicadores na Home.
6. Exclua uma posição de teste e verifique a atualização da carteira.
7. Reabra o aplicativo e confirme a persistência dos registros; teste também o logout e credenciais inválidas.

O fluxo demonstrado é: ação na interface → requisição HTTP/JSON → API REST → Prisma/PostgreSQL → resposta → atualização da interface.

### Organização Git

**Repositório:** [victorgomesc/trabalho-mobile](https://github.com/victorgomesc/trabalho-mobile)

- `main`: versão estável destinada à entrega.
- `develop`: integração das funcionalidades em desenvolvimento.
- `feature/*` e `feat/*`: branches de implementação de funcionalidades.
- `setup/frontend`: configuração inicial do aplicativo.

## Estrutura do repositório

```text
trabalho-mobile/
├── backend/
│   ├── prisma/              # Modelagem e migrations
│   ├── src/
│   │   ├── config/
│   │   ├── middlewares/
│   │   ├── modules/
│   │   │   ├── auth/
│   │   │   ├── users/
│   │   │   ├── assets/
│   │   │   ├── portfolio/
│   │   │   └── positions/
│   │   ├── routes/
│   │   ├── app.ts
│   │   └── server.ts
│   ├── .env.example
│   ├── package.json
│   └── README.md
├── frontend/
│   ├── assets/
│   ├── src/
│   │   ├── components/
│   │   │   ├── assets/
│   │   │   ├── auth/
│   │   │   ├── common/
│   │   │   ├── home/
│   │   │   └── portfolio/
│   │   ├── data/
│   │   ├── hooks/
│   │   ├── navigation/
│   │   ├── screens/
│   │   │   ├── LoginScreen.js
│   │   │   ├── RegisterScreen.js
│   │   │   ├── HomeScreen.js
│   │   │   ├── AssetsScreen.js
│   │   │   └── PortfolioScreen.js
│   │   ├── services/
│   │   ├── theme/
│   │   └── utils/
│   ├── .env.example
│   ├── App.js
│   ├── app.json
│   └── package.json
└── README.md
```

## Verificações e limitações

Para executar as verificações do backend, dentro de `backend/`:

```bash
npm run typecheck
npm test
```

A execução integrada do login e da página inicial foi validada pela web durante o desenvolvimento. A versão final das demais operações deve ser conferida antes da entrega. A comunicação com o backend pelo Expo Go apresentou dificuldades na rede utilizada; a validação em dispositivo físico ou emulador permanece necessária para a demonstração mobile.

O saldo disponível inicia em zero e é consultado do banco. O cadastro de posições não equivale à realização de compra ou venda financeira. As operações de depósito, saque e atualização automática do saldo por compra/venda não estão confirmadas no escopo implementado; o modelo de transações existe, mas o histórico de movimentações não deve ser apresentado como funcionalidade completa sem uma rota disponível.

Arquivos `.env`, credenciais, `node_modules/` e artefatos de compilação não devem ser publicados. Utilize os arquivos `.env.example` para documentar a configuração.
