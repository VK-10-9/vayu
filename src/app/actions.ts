'use server'

import db from '@/lib/db';
import { randomUUID } from 'crypto';

export async function addReport(type: string, community: string) {
  const stmt = db.prepare('INSERT INTO reports (id, type, community, timestamp) VALUES (?, ?, ?, ?)');
  stmt.run(randomUUID(), type, community, Date.now());
  return { success: true };
}

export async function getReports(community: string) {
  const stmt = db.prepare('SELECT * FROM reports WHERE community = ? ORDER BY timestamp DESC');
  return stmt.all(community) as any[];
}
