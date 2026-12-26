# Elo da Vida 2.0

[![CI](https://github.com/raphaelbernardolima/elo-da-vida/actions/workflows/ci.yml/badge.svg)](https://github.com/raphaelbernardolima/elo-da-vida/actions/workflows/ci.yml)
[![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748?logo=prisma&logoColor=white)](https://www.prisma.io/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Neon-00E599?logo=postgresql&logoColor=black)](https://neon.tech/)
[![License: MIT](https://img.shields.io/badge/License-MIT-D20A2E.svg)](./LICENSE)
[![Live Demo](https://img.shields.io/badge/Live_Demo-elo--da--vida.vercel.app-D20A2E?logo=vercel)](https://elo-da-vida.vercel.app)

> **Acesse em produção:** [https://elo-da-vida.vercel.app](https://elo-da-vida.vercel.app)

Plataforma full-stack de doação de sangue conectando **Hospitais/Hemocentros** e **Doadores voluntários** com campanhas em tempo real, validação via código único e QR Code, regras oficiais de intervalo entre doações e gamificação por conquistas.

> A versão original do ensino médio (HTML, CSS, JS puro e Firebase) foi preservada integralmente em [`/legacy`](./legacy) para referência histórica.

---

## Principais Funcionalidades

- **Landing Page & Explorador de Compatibilidade (`/`)**: guia interativo para consultar quem cada tipo sanguíneo pode ajudar e de quem pode receber.
- **Autenticação & RBAC (`/login`, `/registro`)**: Auth.js v5 com Email/Senha (`bcryptjs`), suporte opcional a Google OAuth e controle de acesso por papel (`DOADOR` vs `HOSPITAL`) no servidor e no `middleware.ts`.
- **Feed de Campanhas (`/feed`)**: busca em tempo real, filtros por tipo sanguíneo, urgência (`NORMAL`, `URGENT`, `CRITICAL`), compatibilidade automática e cidade do usuário, compartilhamento e geração de ticket com **QR Code** (`ELO-XXXX-XXXX`).
- **Minha Conta & Gamificação (`/conta`)**: Carteirinha Digital do Doador, anel radial de progresso do intervalo regulamentar (**60 dias homens / 90 dias mulheres**), cálculo de vidas salvas (até 4 por doação), conquistas progressivas (*Coração de Ouro*, *Elo Forte*, *Herói de Emergência*, *Guardião da Vida*), upload de avatar via **Cloudinary** e histórico completo.
- **Painel da Instituição (`/hospital`)**: KPIs em tempo real (pendentes, confirmadas, campanhas ativas, taxa de comparecimento), validação atômica de códigos de doação, fila filtrável e CRUD completo de campanhas com diálogos de confirmação.
- **Dark Mode & Acessibilidade**: tema claro/escuro sem flash (flicker-free), toasts sincronizados (`sonner`), modais animados com focus trap e scroll lock, e Bottom Navigation Bar dedicada para mobile.

---

## Arquitetura

```mermaid
flowchart LR
    UI["App Router + Modular UI Components"] --> Actions["Server Actions (Zod + RBAC)"]
    Actions --> Domain["Pure Domain Layer (100% Unit-Tested)"]
    Actions --> Prisma["Prisma ORM (Indexed Schema)"]
    Prisma --> Neon[("Neon PostgreSQL")]
    Middleware["Auth.js v5 Edge Middleware"] --> UI
```

```text
src/
├── app/                # Rotas Next.js App Router ((auth) e (app)), loading, error e 404
├── components/         # Componentes modulares (ui, layout, auth, feed, account, hospital, landing, theme)
├── domain/             # Regras de negócio puras e testadas (compatibilidade, cooldown, conquistas)
├── lib/                # Schemas Zod compartilhados e formatadores
├── server/
│   ├── actions/        # Server Actions tipadas com validação Zod, transações e RBAC
│   ├── auth/           # Auth.js v5 (Credentials + Google opcional)
│   └── db/             # Cliente Prisma singleton
└── middleware.ts       # Proteção de rotas e controle de acesso por perfil
```

---

## Como Rodar Localmente

### Pré-requisitos
- Node.js `>= 20` (recomendado `22 LTS`)
- Banco PostgreSQL (ex.: [Neon](https://neon.tech/))

### Passo a passo

1. **Clone e instale as dependências:**
   ```bash
   git clone https://github.com/raphaelbernardolima/elo-da-vida.git
   cd elo-da-vida
   npm install
   ```

2. **Configure as variáveis de ambiente:**
   Copie `.env.example` para `.env` e preencha `DATABASE_URL`, `DIRECT_URL` e `AUTH_SECRET` (pode gerar com `npx auth secret`).
   ```bash
   cp .env.example .env
   ```

3. **Sincronize o schema e popule os dados de demonstração:**
   ```bash
   npm run db:push
   npm run db:seed
   ```

4. **Inicie o servidor de desenvolvimento:**
   ```bash
   npm run dev
   ```
   Acesse `http://localhost:3000`.

### Contas de Demonstração (após `npm run db:seed`)

> Senha padrão para todas as contas de demonstração: `123456`

| Perfil | Email | Destaques |
| :--- | :--- | :--- |
| **Doador (`O-`)** | `doador@elodavida.demo` | 2 doações confirmadas, 2 conquistas, liberado para doar |
| **Doador (`B+`)** | `rafael@elodavida.demo` | 5 doações confirmadas (*Elo Forte*), em período de descanso |
| **Hospital (SP)** | `hemocentro@elodavida.demo` | Campanhas em São Paulo (incluindo emergência crítica) |
| **Hospital (Campinas)** | `santacasa@elodavida.demo` | Fila pendente pronta para validação em `/hospital` |

---

## Scripts

| Comando | Descrição |
| :--- | :--- |
| `npm run dev` | Servidor de desenvolvimento com Turbopack |
| `npm run test` | Testes unitários da camada de domínio (Vitest) |
| `npm run typecheck` | Verificação estrita de tipos TypeScript (`tsc --noEmit`) |
| `npm run lint` | Verificação de código com ESLint |
| `npm run build` | Build de produção otimizado |
| `npm run db:push` | Sincroniza o schema Prisma com o PostgreSQL |
| `npm run db:seed` | Popula o banco com dados realistas de demonstração |
| `npm run db:studio` | Abre o Prisma Studio para inspecionar o banco |

---

## Licença

Distribuído sob a licença **MIT**. Veja [`LICENSE`](./LICENSE) para mais detalhes.
