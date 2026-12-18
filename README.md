# Elo da Vida 2.0

Plataforma full-stack de doação de sangue conectando **Hospitais/Hemocentros** e **Doadores**, modernizada com **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Prisma ORM (PostgreSQL / Neon)** e **Auth.js v5**.

> A versão original do ensino médio (HTML, CSS, JS e Firebase) foi preservada em [`/legacy`](./legacy).

## Fluxo do Sistema

1. **Hospitais** publicam campanhas de doação por tipo sanguíneo e nível de urgência (`NORMAL`, `URGENT`, `CRITICAL`).
2. **Doadores** filtram campanhas (inclusive por compatibilidade sanguínea) e assumem compromissos gerando um código único (`ELO-XXXX-XXXX`).
3. **Hospitais** validam o código no **Painel da Instituição** (`/hospital`) após a doação.
4. O sistema confirma a doação em transação atômica, calcula **vidas salvas** (até 4 por doação), ativa o **contador de intervalo regulamentar** (60 dias homens / 90 dias mulheres) e desbloqueia **conquistas** automaticamente.

## Arquitetura

```text
src/
├── app/                # Rotas Next.js App Router ((auth) e (app))
├── components/         # Componentes modulares (ui, layout, auth, feed, account, hospital)
├── domain/             # Regras de negócio puras e testáveis (compatibilidade, cooldown, conquistas)
├── lib/                # Schemas Zod compartilhados e formatadores
├── server/
│   ├── actions/        # Server Actions tipadas com validação Zod e RBAC
│   ├── auth/           # Auth.js v5 (Credentials + Google opcional)
│   └── db/             # Cliente Prisma singleton
└── middleware.ts       # Proteção de rotas e controle de acesso por perfil (DOADOR / HOSPITAL)
```

## Como Rodar Localmente

1. **Instale as dependências:**
   ```bash
   npm install
   ```

2. **Configure as variáveis de ambiente:**
   Copie `.env.example` para `.env` e preencha sua connection string do **Neon PostgreSQL** e um `AUTH_SECRET`:
   ```bash
   cp .env.example .env
   ```

3. **Crie as tabelas no Neon:**
   ```bash
   npm run db:push
   ```

4. **Inicie o servidor de desenvolvimento:**
   ```bash
   npm run dev
   ```

## Scripts Úteis

- `npm run dev` — servidor de desenvolvimento com Turbopack
- `npm run test` — executa testes unitários das regras de negócio (Vitest)
- `npm run typecheck` — verificação estrita de tipos TypeScript
- `npm run build` — build de produção
- `npm run db:studio` — abre o Prisma Studio para inspecionar o banco
