/** แสดงราคาบาทให้ตรงกันทุกหน้า: จำนวนเต็มไม่ใส่ทศนิยม, มีเศษแสดง 2 ตำแหน่ง (235.4 → 235.40) */
export function formatBaht(n: number): string {
  const cents = Math.round(n * 100);
  const fraction = cents % 100 !== 0;
  return (cents / 100).toLocaleString('th-TH', fraction
    ? { minimumFractionDigits: 2, maximumFractionDigits: 2 }
    : { maximumFractionDigits: 0 });
}
