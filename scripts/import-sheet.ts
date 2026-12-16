/**
 * Importa a planilha de 14 abas (Página1..Página14) para um usuário do Postgres.
 * Mapeamento: Página1 = nov/2025 ... Página14 = dez/2026.
 * Substitui todos os meses/lançamentos desse usuário.
 *
 * Uso:
 *   TARGET_DATABASE_URL="postgresql://..." npx tsx scripts/import-sheet.ts /tmp/sheet.xlsx vinicius9141@gmail.com
 *   TARGET_DATABASE_URL="..." npx tsx scripts/import-sheet.ts /tmp/sheet.xlsx vinicius9141@gmail.com --dry-run
 */
import { PrismaClient } from "@prisma/client";
import * as fs from "fs";

const xlsx = process.argv[2];
const email = process.argv[3]?.toLowerCase();
const dryRun = process.argv.includes("--dry-run");
const url = process.env.TARGET_DATABASE_URL ?? process.env.DATABASE_URL;

if (!xlsx || !email || !url || !fs.existsSync(xlsx)) {
  console.error("Uso: TARGET_DATABASE_URL='postgresql://...' npx tsx scripts/import-sheet.ts /tmp/sheet.xlsx email@exemplo.com [--dry-run]");
  process.exit(1);
}

async function main() {
  const mod: any = await import("exceljs");
  const ExcelJS = mod.default || mod;
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(xlsx);

  const prisma = new PrismaClient({ datasources: { db: { url } } });
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    console.error("Usuário não encontrado:", email);
    await prisma.$disconnect();
    process.exit(1);
  }

  const colValor = [1, 3, 5, 7, 9, 11];
  const colFeitico = [2, 4, 6, 8, 10, 12];
  const plan: { year: number; month: number; label: string; entries: { week: number; value: number; type: string }[] }[] = [];

  wb.worksheets.forEach((ws: any, idx: number) => {
    const total = 2025 * 12 + 10 + idx; // Página1 = 2025-11
    const year = Math.floor(total / 12);
    const month = (total % 12) + 1;
    const entries: { week: number; value: number; type: string }[] = [];

    for (let row = 4; row <= 69; row++) {
      let skip = false;
      for (let c = 1; c <= 12; c++) {
        const v = ws.getCell(row, c).value;
        const s = v ? String(typeof v === "object" ? (v as any).text || (v as any).result || v : v) : "";
        if (/total|pessoas/i.test(s)) { skip = true; break; }
      }
      if (skip) continue;

      for (let s = 0; s < colValor.length; s++) {
        const cellV = ws.getCell(row, colValor[s]).value;
        const cellF = ws.getCell(row, colFeitico[s]).value;
        let val: number | null = null;
        if (typeof cellV === "number" && cellV > 0) val = cellV;
        else if (cellV && typeof cellV === "object") {
          const r = (cellV as any).result;
          const t = (cellV as any).text;
          if (typeof r === "number" && r > 0) val = r;
          else if (t && !isNaN(Number(String(t).replace(",", ".")))) val = Number(String(t).replace(",", "."));
        } else if (typeof cellV === "string" && !isNaN(Number(cellV.replace(",", ".")))) {
          val = Number(cellV.replace(",", "."));
        }
        if (val == null || !isFinite(val) || val <= 0) continue;
        entries.push({
          week: s + 1,
          value: val,
          type: String(cellF || "").toLowerCase().includes("feit") ? "feitico" : "normal",
        });
      }
    }
    plan.push({ year, month, label: ws.name.trim(), entries });
  });

  let totalEntries = 0;
  let totalValue = 0;
  for (const p of plan) {
    console.log(`${p.label} (${p.year}/${String(p.month).padStart(2, "0")}): ${p.entries.length} lançamentos, R$ ${p.entries.reduce((a, e) => a + e.value, 0).toFixed(2)}`);
    totalEntries += p.entries.length;
    totalValue += p.entries.reduce((a, e) => a + e.value, 0);
  }
  console.log(`TOTAL: ${plan.length} meses, ${totalEntries} lançamentos, R$ ${totalValue.toFixed(2)}`);

  if (dryRun) {
    console.log("DRY RUN — nada foi alterado");
    await prisma.$disconnect();
    return;
  }

  await prisma.entry.deleteMany({ where: { month: { userId: user.id } } });
  await prisma.month.deleteMany({ where: { userId: user.id } });

  for (const p of plan) {
    const month = await prisma.month.create({
      data: { userId: user.id, year: p.year, month: p.month, label: p.label },
    });
    if (p.entries.length) {
      await prisma.entry.createMany({
        data: p.entries.map((e) => ({ monthId: month.id, week: e.week, value: e.value, type: e.type })),
      });
    }
  }

  console.log(`Importado para ${email}: ${await prisma.month.count({ where: { userId: user.id } })} meses, ${await prisma.entry.count({ where: { month: { userId: user.id } } })} lançamentos`);
  await prisma.$disconnect();
}

main()
  .catch((e) => { console.error(e); process.exit(1); });
