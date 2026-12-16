/**
 * Importa o JSON gerado por export-sqlite.py para o Postgres (Neon).
 * Uso: TARGET_DATABASE_URL="postgresql://..." npx tsx scripts/import-postgres.ts /path/dump.json
 * Preserva ids, senhas bcrypt e datas. Use --clear para apagar os dados atuais antes.
 */
import { PrismaClient } from "@prisma/client";
import * as fs from "fs";

const file = process.argv[2];
const clear = process.argv.includes("--clear");
const url = process.env.TARGET_DATABASE_URL ?? process.env.DATABASE_URL;
if (!file || !url) {
  console.error("Uso: TARGET_DATABASE_URL='postgresql://...' npx tsx scripts/import-postgres.ts /path/dump.json [--clear]");
  process.exit(1);
}

type Row = Record<string, any>;
const dump = JSON.parse(fs.readFileSync(file, "utf8")) as Record<string, Row[]>;
const prisma = new PrismaClient({ datasources: { db: { url } } });

function date(v: any) {
  return v == null ? null : new Date(v);
}

async function main() {
  if (clear) {
    await prisma.entry.deleteMany({});
    await prisma.month.deleteMany({});
    await prisma.user.deleteMany({});
    console.log("Dados anteriores removidos");
  }

  const users = (dump.User ?? []).map((r) => ({
    id: r.id,
    name: r.name ?? null,
    email: r.email,
    password: r.password,
    role: r.role ?? "admin",
    createdAt: date(r.createdAt) ?? new Date(),
    updatedAt: date(r.updatedAt) ?? new Date(),
  }));
  const months = (dump.Month ?? []).map((r) => ({
    id: r.id,
    userId: r.userId,
    year: r.year,
    month: r.month,
    label: r.label,
    createdAt: date(r.createdAt) ?? new Date(),
    updatedAt: date(r.updatedAt) ?? new Date(),
  }));
  const entries = (dump.Entry ?? []).map((r) => ({
    id: r.id,
    monthId: r.monthId,
    week: r.week,
    value: r.value,
    type: r.type ?? "normal",
    note: r.note ?? null,
    createdAt: date(r.createdAt) ?? new Date(),
  }));

  if (users.length) await prisma.user.createMany({ data: users });
  if (months.length) await prisma.month.createMany({ data: months });
  if (entries.length) await prisma.entry.createMany({ data: entries });

  console.log(`Importado: ${users.length} usuários, ${months.length} meses, ${entries.length} lançamentos`);
  console.log("No Postgres:", await prisma.user.count(), "users,", await prisma.month.count(), "months,", await prisma.entry.count(), "entries");
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
