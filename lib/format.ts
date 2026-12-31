/** "2026-12-30" → "2026年12月30日"。直接拆字符串，避免时区换算把日期挪一天。 */
export function formatDateLong(isoDate: string): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  return `${year}年${month}月${day}日`;
}
