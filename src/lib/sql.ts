// SELECT-only SQL against a fixed fake `students` table. No real database.

export interface Row { id: number; name: string; section: string; city: string; marks: number; grade: string }
export const STUDENTS: Row[] = [
  { id: 1, name: 'Ayesha Khan', section: 'A', city: 'Lahore', marks: 91, grade: 'A+' },
  { id: 2, name: 'Bilal Ahmed', section: 'A', city: 'Karachi', marks: 78, grade: 'A' },
  { id: 3, name: 'Fatima Noor', section: 'B', city: 'Islamabad', marks: 88, grade: 'A+' },
  { id: 4, name: 'Hamza Ali', section: 'B', city: 'Multan', marks: 64, grade: 'B' },
  { id: 5, name: 'Zainab Raza', section: 'A', city: 'Lahore', marks: 95, grade: 'A+' },
  { id: 6, name: 'Usman Tariq', section: 'C', city: 'Peshawar', marks: 52, grade: 'C' },
  { id: 7, name: 'Maryam Javed', section: 'B', city: 'Quetta', marks: 83, grade: 'A' },
  { id: 8, name: 'Ahmed Shah', section: 'C', city: 'Karachi', marks: 71, grade: 'B' },
  { id: 9, name: 'Hira Saleem', section: 'A', city: 'Rawalpindi', marks: 86, grade: 'A' },
  { id: 10, name: 'Danish Iqbal', section: 'C', city: 'Faisalabad', marks: 47, grade: 'D' },
  { id: 11, name: 'Noor Fatima', section: 'B', city: 'Sialkot', marks: 90, grade: 'A+' },
  { id: 12, name: 'Ali Hassan', section: 'A', city: 'Hyderabad', marks: 59, grade: 'C' },
];
export const SQL_COLS = ['id', 'name', 'section', 'city', 'marks', 'grade'] as const;

export interface SqlResult { cols: string[]; rows: (string | number)[][]; error?: string; note?: string }

interface Cond { col: string; op: string; val: string | number }

export function runSql(query: string): SqlResult {
  const q = query.trim().replace(/;+\s*$/, '');
  if (!q) return { cols: [], rows: [], error: 'Type a SELECT query to begin.' };
  if (!/^select\b/i.test(q)) return { cols: [], rows: [], error: 'This playground is SELECT-only. Try: SELECT * FROM students' };
  const m = /^select\s+(.+?)\s+from\s+(\w+)(?:\s+where\s+(.+?))?(?:\s+order\s+by\s+(\w+)(\s+desc|\s+asc)?)?(?:\s+limit\s+(\d+))?\s*$/i.exec(q);
  if (!m) return { cols: [], rows: [], error: 'Could not parse. Shape: SELECT cols FROM students [WHERE …] [ORDER BY col [DESC]] [LIMIT n]' };
  const [, sel, table, where, orderCol, orderDir, limit] = m;
  if (table.toLowerCase() !== 'students') return { cols: [], rows: [], error: `Unknown table "${table}". Only "students" exists here.` };

  let rows: Row[] = [...STUDENTS];
  if (where) {
    const orParts = where.split(/\s+or\s+/i);
    const parsed: Cond[][] = [];
    for (const part of orParts) {
      const andParts = part.split(/\s+and\s+/i);
      const conds: Cond[] = [];
      for (const c of andParts) {
        const cm = /^\s*(\w+)\s*(>=|<=|!=|=|>|<|like)\s*('([^']*)'|"([^"]*)"|[\d.]+)\s*$/i.exec(c);
        if (!cm) return { cols: [], rows: [], error: `Could not parse condition: "${c.trim()}"` };
        const col = cm[1].toLowerCase();
        if (!(SQL_COLS as readonly string[]).includes(col)) return { cols: [], rows: [], error: `Unknown column "${col}"` };
        const rawVal = cm[4] ?? cm[5] ?? cm[3];
        conds.push({ col, op: cm[2].toLowerCase(), val: /^[\d.]+$/.test(rawVal) ? Number(rawVal) : rawVal });
      }
      parsed.push(conds);
    }
    rows = rows.filter(r => parsed.some(conds => conds.every(c => match(r, c))));
  }
  if (orderCol) {
    const col = orderCol.toLowerCase() as keyof Row;
    if (!(SQL_COLS as readonly string[]).includes(col)) return { cols: [], rows: [], error: `Unknown column "${orderCol}"` };
    rows.sort((a, b) => (a[col] > b[col] ? 1 : a[col] < b[col] ? -1 : 0));
    if (orderDir && /desc/i.test(orderDir)) rows.reverse();
  }
  const total = rows.length;
  if (limit) rows = rows.slice(0, Number(limit));

  const selTrim = sel.trim();
  if (/^count\s*\(\s*\*\s*\)$/i.test(selTrim)) {
    return { cols: ['COUNT(*)'], rows: [[rows.length]], note: `${rows.length} matching row${rows.length === 1 ? '' : 's'}` };
  }
  let cols: string[];
  if (selTrim === '*') cols = [...SQL_COLS];
  else {
    cols = selTrim.split(',').map(s => s.trim().toLowerCase());
    for (const c of cols) if (!(SQL_COLS as readonly string[]).includes(c)) return { cols: [], rows: [], error: `Unknown column "${c}"` };
  }
  return {
    cols,
    rows: rows.map(r => cols.map(c => r[c as keyof Row])),
    note: `${rows.length} of ${total} row${total === 1 ? '' : 's'} · fake local table, nothing leaves your device`,
  };
}

function match(r: Row, c: Cond): boolean {
  const v = r[c.col as keyof Row];
  if (c.op === 'like') {
    const pat = String(c.val).toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/%/g, '.*').replace(/_/g, '.');
    return new RegExp(`^${pat}$`).test(String(v).toLowerCase());
  }
  if (typeof c.val === 'number' && typeof v === 'number') {
    switch (c.op) { case '=': return v === c.val; case '!=': return v !== c.val; case '>': return v > c.val; case '<': return v < c.val; case '>=': return v >= c.val; case '<=': return v <= c.val; }
  }
  const s = String(v).toLowerCase(), t = String(c.val).toLowerCase();
  switch (c.op) { case '=': return s === t; case '!=': return s !== t; case '>': return s > t; case '<': return s < t; case '>=': return s >= t; case '<=': return s <= t; }
  return false;
}