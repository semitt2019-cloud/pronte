import { existsSync } from 'node:fs';
import { join } from 'node:path';

/** รูปแชร์ของบทความ ถ้าไฟล์ที่อ้างไม่มีจริง ให้กลับไปใช้ /og/default.jpg */
export function shareImage(slug: string, declared?: string): string {
  const candidate = declared ?? `/og/blog/${slug}.jpg`;
  if (!candidate.startsWith('/')) return candidate;
  // ใช้ cwd เพราะตอน build โมดูลถูกบันเดิล แล้ว import.meta.url ไม่ชี้ที่ src อีกต่อไป
  const file = join(process.cwd(), 'public', candidate.replace(/^\//, ''));
  return existsSync(file) ? candidate : '/og/default.jpg';
}
