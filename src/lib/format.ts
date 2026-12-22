const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const decimal = new Intl.NumberFormat("pt-BR");

export function formatBRL(n: number): string {
  return brl.format(n);
}

export function formatNumber(n: number): string {
  return decimal.format(n);
}
