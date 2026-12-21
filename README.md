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
| `npm test` | Testes (Vitest), em `tests/` |

### Deploy

Na Vercel, o `vercel.json` usa `npm run build:vercel` (`scripts/build-vercel.js`): os arquivos do navegador vão para a CDN e o servidor vira uma função (`server/vercel.ts`). Cadastre `VITE_API_URL`, `VITE_CONTACT_URL`, `VITE_PROCUREMENT_URL` e `VITE_LEGAL_*` nas variáveis do projeto e faça um novo deploy sempre que mudarem (elas entram no build). Cadastre também `API_PROXY_SECRET`, lida em execução: sem ela, todos os visitantes dividem o mesmo limite de requisições no backend.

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
tests/            testes das regras (links, sessão, validação, actions)
```

O CI (`.github/workflows/ci.yml`) roda lint, testes e build em todo pull request e em push para `main` e `develop`.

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

- O backend não tem CORS: as chamadas saem do nosso servidor (actions em `server/actions/auth.ts`, chamadas pelas telas por `src/features/auth/actions.ts`), repassando o IP do visitante em `X-Visitor-IP` para o limite de requisições. O backend só acredita nele com o segredo `API_PROXY_SECRET` (igual ao `PROXY_SECRET` de lá).
- O cadastro responde igual quando o e-mail já tem conta, para não revelar quem usa o Publikou: a pessoa fica sabendo pelo e-mail que recebe.
- A sessão fica em cookies: `pk_at` (access token) e `pk_rt` (refresh token) são `httpOnly`; `pk_name` guarda só o primeiro nome, para o header.
- O refresh token é de uso único. `getAccessToken()` (`server/lib/session.ts`) renova o access token vencido com uma única chamada por vez, como pede o backend.

## Cabeçalhos de segurança

`server/lib/security.ts` envia HSTS, `X-Frame-Options: DENY` e os demais cabeçalhos em todas as respostas, e a Content Security Policy nas páginas (menos no `npm run dev`). A política só permite arquivos do próprio site: um script, imagem ou fonte de outro endereço precisa ser liberado ali.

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
| `/empresas/:id/dados` | `GET /internal/supplier/:id` (dados da Receita); `DELETE /internal/supplier/:id` (remover empresa) |
| `/empresas/:id/oportunidades` | `GET .../opportunity`, `POST .../match`, `GET .../match/usage`, `GET` e `PATCH /internal/opportunity/:id` |
| `/empresas/:id/o-que-eu-vendo` | redireciona para `/empresas/:id?editar=1` |
| `/plano` | `GET /internal/user/:id/plan`, `GET /public/plan` |
| `/conta` | `GET` e `PUT /internal/user/:id` (nome e telefone), `POST /internal/auth/password/change`, plano, empresas e `.../opportunity?status=interested` |
| `/planos` (pública) | `GET /public/plan` |
| `/termos`, `/privacidade` (públicas) | nenhum |

### Administração (`user.type = adm`)

| Rota | Endpoints |
|---|---|
| `/admin` | `POST /internal/job/:job/run`, últimas sincronizações e classificações |
| `/admin/sincronizacoes` | `GET /internal/sync`, `POST .../stop`, `POST .../retry` |
| `/admin/classificacao` | `GET /internal/classification/run` (parar, tentar de novo), `GET .../stats` |
| `/admin/conferencia` | `GET .../classification/sample`, `POST .../classification/review` |
| `/admin/classificacao-externa` | `GET .../classification/export` (CSV), `POST .../classification/import` (lotes de 1000, simulação antes) |
| `/admin/planos` | `POST`, `PUT`, `DELETE /internal/plan`, `GET /internal/user` (busca), `PUT /internal/user/:id/plan` |

### Planos pagos (ainda não lançados)

Tudo o que envolve plano pago fica atrás de `PAID_PLANS` em `src/lib/launch.ts` (hoje `false`): as telas `/planos` e `/plano` redirecionam, a landing não mostra a seção de planos, o menu não tem "Meu plano" e as telas não mostram nome de plano, "Uso da busca", contadores ou avisos de limite. A busca manual continua; se o backend recusar pelo limite, aparece uma mensagem neutra com a data da próxima busca. A tela de administração de planos (`/admin/planos`) continua. Para lançar, troque para `true`.

### Links da licitação

São dois botões, no detalhe da oportunidade e no cartão das marcadas como "Me interessa":

- **Quero participar:** a página da contratação no PNCP, montada com `VITE_PROCUREMENT_URL` a partir do número de controle (`external_id_procurement`). A API devolve o número sem pontuação (`0858422900012210000132023`); `src/lib/procurement-url.ts` separa CNPJ, sequencial e ano e também o formata para exibir. Também marca a oportunidade como "Me interessa". Se o número não for reconhecido, o botão vira "Me interessa".
- **Ver proposta original:** o `origin_url`, a página do sistema do órgão. Só aparece quando o PNCP informa um endereço da web.

Numa contratação encerrada, cancelada ou suspensa, o primeiro botão vira "Ver no PNCP" e não marca interesse.

### Termos e privacidade

Os textos ficam em `src/pages/terms.tsx` e `src/pages/privacy.tsx`; ao mudar, atualize `LEGAL_UPDATED_AT` em `src/lib/legal.ts`. A empresa responsável e o contato vêm de `VITE_LEGAL_NAME`, `VITE_LEGAL_TAX_ID`, `VITE_LEGAL_ADDRESS` e `VITE_LEGAL_EMAIL`. O que não for preenchido não aparece na página.

### Administradores

Quem é `adm` só vê a administração: o login leva para `/admin`, e as telas de fornecedor (`/inicio`, `/empresas`, oportunidades, cadastro de empresa) redirecionam para lá. O perfil (`/conta`) não mostra empresas nem plano.

O que a API ainda não tem fica de fora das telas: troca de e-mail, exclusão da conta e exportação de oportunidades.

## Fluxo de branches

- `main`: produção.
- `develop`: integração. Todo trabalho entra aqui por pull request.
- `feat/*`, `fix/*`, `chore/*`: uma branch por entrega, criada a partir de `develop`.

Commits seguem o padrão [Conventional Commits](https://www.conventionalcommits.org/pt-br/) (`feat:`, `fix:`, `chore:`…).
