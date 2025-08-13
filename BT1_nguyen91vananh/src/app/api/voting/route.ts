import { NextResponse } from 'next/server';
import { getAddress } from '@chopinframework/next';
import { open, Database } from 'sqlite';
import sqlite3 from 'sqlite3';
import path from 'path';

const DB_PATH = path.join(process.cwd(), 'src', 'lib', 'seed.db');
const OPTIONS = ["Option A", "Option B", "Option C"];

async function getDB(): Promise<Database> {
  return open({ filename: DB_PATH, driver: sqlite3.Database });
}

export async function GET(request: Request) {
  const db = await getDB();
  const address = await getAddress();
  await db.exec(`CREATE TABLE IF NOT EXISTS votes (address TEXT PRIMARY KEY, option TEXT NOT NULL)`);
  const rows = await db.all<{ option: string }[]>(`SELECT option FROM votes`);
  const results: Record<string, number> = {};
  for (const opt of OPTIONS) results[opt] = 0;
  for (const row of rows) {
    if (OPTIONS.includes(row.option)) results[row.option]++;
  }
  let userVote = null;
  if (address) {
    const user = await db.get<{ option: string }>(`SELECT option FROM votes WHERE address = ?`, [address]);
    userVote = user?.option || null;
  }
  return NextResponse.json({ results, userVote });
}

export async function POST(request: Request) {
  const db = await getDB();
  await db.exec(`CREATE TABLE IF NOT EXISTS votes (address TEXT PRIMARY KEY, option TEXT NOT NULL)`);
  const address = await getAddress();
  if (!address) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
  const body = await request.json();
  const { option } = body;
  if (!OPTIONS.includes(option)) return NextResponse.json({ error: 'Invalid option' }, { status: 400 });
  const existing = await db.get(`SELECT * FROM votes WHERE address = ?`, [address]);
  if (existing) return NextResponse.json({ error: 'You have already voted' }, { status: 400 });
  await db.run(`INSERT INTO votes (address, option) VALUES (?, ?)`, [address, option]);
  return NextResponse.json({ success: true });
}
