# web-publikou

Front-end do Publikou: o site (landing page) e o sistema.

## Stack

- [Next.js](https://nextjs.org) 15 (App Router) com TypeScript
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

### Backend

Copie o `.env.example` para `.env.local` e aponte `NEXT_PUBLIC_API_URL` para o [publikou-backend-service](https://github.com/Publikou-LTDA/publikou-backend-service) (localmente, `http://localhost:3333`). A variável é lida no build: depois de mudar, rode o build de novo.

## Autenticação

| Rota | Endpoint |
|---|---|
| `/entrar` | `POST /public/auth/login` |
| `/criar-conta` | `POST /public/user` e, na tela "Confirme seu e-mail", `POST /public/auth/email/resend` |
| `/confirmar-email?token=` | `POST /public/auth/email/verify` (destino de `EMAIL_VERIFICATION_URL` no backend) |
| `/esqueci-senha` | `POST /public/auth/password/forgot` |
| `/redefinir-senha?token=` | `POST /public/auth/password/reset` (destino de `PASSWORD_RESET_URL` no backend) |
| Botão "Sair" | `POST /internal/auth/logout` |

- O backend não tem CORS: as chamadas saem do servidor do Next (server actions em `src/features/auth/actions.ts`), repassando o IP do visitante em `X-Forwarded-For` para o rate limit.
- A sessão fica em cookies: `pk_at` (access token) e `pk_rt` (refresh token) são `httpOnly`; `pk_name` guarda só o primeiro nome, para o header.
- O refresh token é de uso único. `getAccessToken()` (`src/lib/session.ts`) renova o access token vencido com uma única chamada por vez, como pede o backend.

## Cadastro da empresa (`/empresas/nova`)

Depois do login, quem ainda não tem empresa (`GET /internal/supplier` com `total = 0`) cai aqui. Uma empresa cadastrada sem preferências retoma do passo 2.

| Passo | Endpoint |
|---|---|
| Empresa | `POST /internal/supplier` (consulta a Receita pela BrasilAPI) |
| O que vende | `GET /internal/catalog/group`, `/catalog/group/:id/class`, `/catalog/item` (navegação e busca) |
| Onde atende | `GET /internal/city?q=` |
| Revisão | `POST /internal/supplier/:id/preferences` (ou `PUT`, se já existirem) |

As leituras do navegador passam por `/api/internal/*` (`src/app/api/internal/[...path]/route.ts`), que só aceita `GET` e acrescenta o token do cookie. As escritas são server actions (`src/features/onboarding/actions.ts`).

## Fluxo de branches

- `main`: produção.
- `develop`: integração. Todo trabalho entra aqui por pull request.
- `feat/*`, `fix/*`, `chore/*`: uma branch por entrega, criada a partir de `develop`.

Commits seguem o padrão [Conventional Commits](https://www.conventionalcommits.org/pt-br/) (`feat:`, `fix:`, `chore:`…).
