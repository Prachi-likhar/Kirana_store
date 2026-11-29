export function formatPaiseToINR(paise: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(paise / 100);
}

export function formatQty(qty: string | number, unit?: string): string {
  const clean = String(qty).replace(/(\.\d*?[1-9])0+$|\.0+$/, '$1');
  return unit ? `${clean} ${unit}` : clean;
}
