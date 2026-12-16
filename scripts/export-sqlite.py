"""
Exporta os dados do SQLite (VPS) para JSON, preservando ids, senhas e datas.
Uso: python3 scripts/export-sqlite.py /path/prod.db /path/dump.json
"""
import datetime
import json
import sqlite3
import sys

if len(sys.argv) != 3:
    print("Uso: python3 scripts/export-sqlite.py /path/prod.db /path/dump.json")
    sys.exit(1)

db_path, out_path = sys.argv[1], sys.argv[2]
con = sqlite3.connect(f"file:{db_path}?mode=ro", uri=True)
con.row_factory = sqlite3.Row

DATE_COLS = {"createdAt", "updatedAt"}

def convert(col, value):
    if value is None or col not in DATE_COLS:
        return value
    # Prisma SQLite guarda DateTime como milissegundos desde o epoch
    if isinstance(value, (int, float)):
        return datetime.datetime.fromtimestamp(value / 1000, datetime.timezone.utc).isoformat().replace("+00:00", "Z")
    return value

dump = {}
for table in ("User", "Month", "Entry"):
    rows = con.execute(f'SELECT * FROM "{table}"').fetchall()
    dump[table] = [{col: convert(col, row[col]) for col in row.keys()} for row in rows]
    print(f"{table}: {len(rows)} registros")

con.close()
with open(out_path, "w", encoding="utf-8") as f:
    json.dump(dump, f, ensure_ascii=False)
print("Exportado para", out_path)
