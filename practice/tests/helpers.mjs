import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const HTML_PATH = path.resolve(__dirname, '../index.html');

export function loadHtml() {
  return fs.readFileSync(HTML_PATH, 'utf8');
}

export function extractScript(html, id) {
  const re = new RegExp(`<script[^>]*\\bid=["']${id}["'][^>]*>([\\s\\S]*?)<\\/script>`);
  const m = html.match(re);
  if (!m) throw new Error(`<script id="${id}"> not found`);
  return m[1];
}

export function loadCore(html = loadHtml()) {
  const code = extractScript(html, 'hs-core');
  const sandbox = { console };
  const ctx = vm.createContext(sandbox);
  new vm.Script(code, { filename: 'hs-core.js' }).runInContext(ctx);
  const HS = sandbox.HS;
  if (!HS) throw new Error('hs-core did not expose globalThis.HS');
  return { HS, ctx, code };
}

/** localStorage-like in-memory object for HS.readStore/saveStore tests */
export class MemStorage {
  constructor(init = {}) {
    this.map = new Map(Object.entries(init));
  }
  getItem(k) { return this.map.has(k) ? this.map.get(k) : null; }
  setItem(k, v) { this.map.set(k, String(v)); }
  removeItem(k) { this.map.delete(k); }
  keys() { return [...this.map.keys()]; }
}

/** vm 컨텍스트에서 만든 배열·객체를 호스트 영역의 순수 값으로 바꿔 비교한다 */
export function plain(x) { return JSON.parse(JSON.stringify(x)); }
