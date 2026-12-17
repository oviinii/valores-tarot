# Valores Tarot — Sistema (Postgres + Vercel)

Sistema de gestão financeira para casas de tarot: substitui a planilha **Lives R$** (11 abas) por um app com login, onde cada pessoa registra atendimentos e o sistema calcula automaticamente os valores por semana, o total do mês, pessoas atendidas, ticket médio e feitiços.

**Ao vivo:** https://valores-tarot.vercel.app

## O que ele calcula
- `SUM` por semana (1 a 6) e `SUM` total do mês
- Pessoas atendidas por faixa de valor (12/13/15/20×1, 22/24/25/30×2, 32/33/35/40×3, 42×4, 52/53/55×5, demais×1)
- Ticket médio

## Stack
- Next.js 16 (App Router, Turbopack)
- Tailwind 4
- Prisma 6 + **Postgres** (Neon)
- NextAuth v5 (credentials, bcryptjs, sessão JWT)

## Rodar local
```bash
npm ci
cp .env.example .env  # preencher DATABASE_URL (Neon) e NEXTAUTH_SECRET (openssl rand -base64 32)
npx prisma migrate deploy
npm run dev  # http://localhost:3000 -> /register -> /dashboard
```

## Deploy na Vercel
- Projeto conectado ao GitHub `oviinii/valores-tarot` (CLI: `vercel --prod`)
- Variáveis de ambiente (Production):
  - `DATABASE_URL` = URL do Neon (pooler com `?sslmode=require&pgbouncer=true`)
  - `NEXTAUTH_SECRET` = `openssl rand -base64 32`
  - `NEXTAUTH_URL` = `https://valores-tarot.vercel.app`
- Build: `prisma generate && next build` (definido em `package.json`)
- Migrations são aplicadas manualmente com `npx prisma migrate deploy` usando a URL **direta** do Neon (sem `-pooler`)
- URL de produção: https://valores-tarot.vercel.app

## Migrar dados da VPS (SQLite → Neon)
```bash
# 1. copiar o banco da VPS (que roda em Docker)
ssh root@<vps> "docker cp \$(docker ps -qf name=app):/app/data/prod.db /root/prod.db"
ssh root@<vps> "cat /root/prod.db" > /tmp/prod.db

# 2. exportar para JSON
python3 scripts/export-sqlite.py /tmp/prod.db /tmp/dump.json

# 3. importar preservando ids, senhas e datas
TARGET_DATABASE_URL="postgresql://...url direta..." npx tsx scripts/import-postgres.ts /tmp/dump.json
```

## Importar planilha de 14 abas (atual)
Baixe a planilha como XLSX e rode (substitui os meses do usuário):
```bash
TARGET_DATABASE_URL="postgresql://...url direta..." npx tsx scripts/import-sheet.ts /tmp/sheet.xlsx vinicius9141@gmail.com
# use --dry-run para conferir os totais antes
```
Mapeamento: Página1 = nov/2025 ... Página14 = dez/2026. Inclui Semana 6.

## Importar planilha antiga (11 abas)
1. Crie conta em `/register` com seu email
2. Baixe `full.xlsx` da planilha
3. Rode:
```bash
npx tsx scripts/import-xlsx.ts --email seu@email.com --xlsx /tmp/full.xlsx
```
Cria 11 meses (Página1..Página11) com todos os valores/feiticos.

## Testado
- `npm run build` OK na Vercel (Next.js + TypeScript)
- Prisma migrate deploy OK no Neon (Postgres 18.7)
- `/login`, `/register` e `/api/auth/session` respondendo 200 em produção
