# web-publikou

Front-end do Publikou: o site (landing page) e o sistema.

## Stack

- [Vite](https://vite.dev) 8 com React 19 e TypeScript
- [React Router](https://reactrouter.com) 7 para as rotas
- [Hono](https://hono.dev) no servidor Node que guarda a sessão, fala com o backend e entrega as páginas já renderizadas
- Tailwind CSS 4
- Componentes no padrão shadcn/ui
- Motion para animações

## Rodando localmente

Requer Node 22 (veja `.nvmrc`).

```bash
npm install
npm run dev
```

Abra http://localhost:3000.

O `npm run dev` roda o React em modo de desenvolvimento, que é bem mais lento: as animações podem parecer travadas. Para ver a fluidez real do site, use o build de produção:

```bash
npm run preview
```

| Comando | O que faz |
|---|---|
| `npm run dev` | Desenvolvimento, com o servidor junto do Vite |
| `npm run build` | Confere os tipos e gera `dist/client` (navegador) e `dist/server` (servidor) |
| `npm start` | Sobe o build em produção, na porta `PORT` (padrão 3000) |
| `npm run preview` | `build` e `start` em seguida |
| `npm run lint` | ESLint |

### Deploy

Na Vercel, o `vercel.json` usa `npm run build:vercel` (`scripts/build-vercel.js`): os arquivos do navegador vão para a CDN e o servidor vira uma função (`server/vercel.ts`). Cadastre `VITE_API_URL`, `VITE_CONTACT_URL` e `VITE_PROCUREMENT_URL` nas variáveis do projeto e faça um novo deploy sempre que mudarem (elas entram no build).

Fora da Vercel, rode `npm run build` e mantenha um processo Node com `npm start`. Só os arquivos estáticos não bastam, porque o login e as chamadas ao backend passam pelo servidor.

### Estrutura

```
index.html        modelo das páginas (metatags fixas)
vite.config.ts
public/           arquivos servidos como estão
src/
  main.tsx          entrada do navegador
  entry-server.tsx  renderização no servidor
  routes.tsx        endereços, títulos e proteção das páginas
  pages/            uma página por rota
  layouts/          molduras compartilhadas (site, login, área logada, administração)
  features/         telas e regras de cada área
  components/ hooks/ lib/ types/
server/
  index.ts          servidor de produção
  app.ts            redirecionamentos de sessão e páginas
  api.ts            leituras (`/api/*`)
  actions/          escritas (`/api/actions/*`)
  lib/              sessão e cliente do backend
```

### Backend

Copie o `.env.example` para `.env.local` e aponte `VITE_API_URL` para o [publikou-backend-service](https://github.com/Publikou-LTDA/publikou-backend-service) (localmente, `http://localhost:3333`). A variável é lida no build: depois de mudar, rode o build de novo.

## Autenticação

| Rota | Endpoint |
|---|---|
| `/entrar` | `POST /public/auth/login` |
| `/criar-conta` | `POST /public/user` e, na tela "Confirme seu e-mail", `POST /public/auth/email/resend` |
| `/confirmar-email?token=` | `POST /public/auth/email/verify` (destino de `EMAIL_VERIFICATION_URL` no backend) |
| `/esqueci-senha` | `POST /public/auth/password/forgot` |
| `/redefinir-senha?token=` | `POST /public/auth/password/reset` (destino de `PASSWORD_RESET_URL` no backend) |
| Botão "Sair" | `POST /internal/auth/logout` |

- O backend não tem CORS: as chamadas saem do nosso servidor (actions em `server/actions/auth.ts`, chamadas pelas telas por `src/features/auth/actions.ts`), repassando o IP do visitante em `X-Forwarded-For` para o rate limit.
- A sessão fica em cookies: `pk_at` (access token) e `pk_rt` (refresh token) são `httpOnly`; `pk_name` guarda só o primeiro nome, para o header.
- O refresh token é de uso único. `getAccessToken()` (`server/lib/session.ts`) renova o access token vencido com uma única chamada por vez, como pede o backend.

## Cadastro da empresa (`/empresas/nova`)

Depois do login, quem ainda não tem empresa (`GET /internal/supplier` com `total = 0`) cai aqui. Uma empresa cadastrada sem preferências retoma do passo 2.

| Passo | Endpoint |
|---|---|
| Empresa | `POST /internal/supplier` (consulta a Receita pela BrasilAPI) |
| O que vende | `GET /internal/catalog/group`, `/catalog/group/:id/class`, `/catalog/item` (navegação e busca) |
| Onde atende | `GET /internal/city?q=` |
| Revisão | `POST /internal/supplier/:id/preferences` (ou `PUT`, se já existirem) |

As leituras do navegador passam por `/api/internal/*` (`server/api.ts`), que só aceita `GET` e acrescenta o token do cookie. As escritas são actions (`server/actions/onboarding.ts`).

## Área logada

| Rota | Endpoints |
|---|---|
| `/inicio` | `GET /internal/supplier` (leva para o cadastro, as oportunidades ou a lista) |
| `/empresas` | `GET /internal/supplier`, plano (`supplier_count` / `max_suppliers`) |
| `/empresas/:id` | `GET /internal/supplier/:id`, `.../match/usage`, `.../opportunity`, `.../preferences`; `?editar=1` abre a edição dos interesses (`POST` ou `PUT .../preferences`, catálogo, municípios) |
| `/empresas/:id/dados` | `GET /internal/supplier/:id` (dados da Receita) |
| `/empresas/:id/oportunidades` | `GET .../opportunity`, `POST .../match`, `GET .../match/usage`, `GET` e `PATCH /internal/opportunity/:id` |
| `/empresas/:id/o-que-eu-vendo` | redireciona para `/empresas/:id?editar=1` |
| `/plano` | `GET /internal/user/:id/plan`, `GET /public/plan` |
| `/conta` | `GET /internal/user/:id`, plano, empresas e `.../opportunity?status=interested` |
| `/planos` (pública) | `GET /public/plan` |

### Administração (`user.type = adm`)

| Rota | Endpoints |
|---|---|
| `/admin` | `POST /internal/job/:job/run`, últimas sincronizações e classificações |
| `/admin/sincronizacoes` | `GET /internal/sync`, `POST .../stop`, `POST .../retry` |
| `/admin/classificacao` | `GET /internal/classification/run` (parar, tentar de novo), `GET .../stats` |
| `/admin/conferencia` | `GET .../classification/sample`, `POST .../classification/review` |
| `/admin/classificacao-externa` | `GET .../classification/export` (CSV), `POST .../classification/import` (lotes de 1000, simulação antes) |
| `/admin/planos` | `POST`, `PUT`, `DELETE /internal/plan`, `PUT /internal/user/:id/plan` |

### Planos pagos (ainda não lançados)

Tudo o que envolve plano pago fica atrás de `PAID_PLANS` em `src/lib/launch.ts` (hoje `false`): as telas `/planos` e `/plano` redirecionam, a landing não mostra a seção de planos, o menu não tem "Meu plano" e as telas não mostram nome de plano, "Uso da busca", contadores ou avisos de limite. A busca manual continua; se o backend recusar pelo limite, aparece uma mensagem neutra com a data da próxima busca. A tela de administração de planos (`/admin/planos`) continua. Para lançar, troque para `true`.

### Link da licitação

O botão "Quero participar" monta o link com `VITE_PROCUREMENT_URL` a partir do número de controle do PNCP (`external_id_procurement`, no formato `CNPJ-1-SEQUENCIAL/ANO`). Sem a variável, usa a página do edital no PNCP; sem número de controle reconhecível, usa o `origin_url`. Sem nenhum dos dois, o botão vira "Me interessa".

### Administradores

Quem é `adm` só vê a administração: o login leva para `/admin`, e as telas de fornecedor (`/inicio`, `/empresas`, oportunidades, cadastro de empresa) redirecionam para lá. O perfil (`/conta`) mostra só a capa.

O que a API ainda não tem fica de fora das telas: edição de perfil, troca de senha logado, busca de usuários, nome do município salvo e exportação de oportunidades.

## Fluxo de branches

- `main`: produção.
- `develop`: integração. Todo trabalho entra aqui por pull request.
- `feat/*`, `fix/*`, `chore/*`: uma branch por entrega, criada a partir de `develop`.

Commits seguem o padrão [Conventional Commits](https://www.conventionalcommits.org/pt-br/) (`feat:`, `fix:`, `chore:`…).
