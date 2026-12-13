import type { Trip } from '@domain/types.ts';
import { getDb } from '@data/db/connection';

export async function listTrips(): Promise<{ id: number; trip: Trip }[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<{ id: number; data: string }>('SELECT id, data FROM trip ORDER BY updated DESC');
  return rows.map((r) => ({ id: r.id, trip: JSON.parse(r.data) }));
}

export async function loadTrip(id: number): Promise<Trip | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ data: string }>('SELECT data FROM trip WHERE id = ?', id);
  return row ? JSON.parse(row.data) : null;
}

type Listener = (id: number, trip: Trip) => void;
const listeners = new Set<Listener>();
export function onTripSaved(listener: Listener) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

export async function saveTrip(trip: Trip, id?: number): Promise<number> {
  // notify before await, otherwise a stale screen overwrites this
  if (id !== undefined) listeners.forEach((l) => l(id, trip));
  const db = await getDb();
  const data = JSON.stringify(trip);
  if (id === undefined) {
    const r = await db.runAsync('INSERT INTO trip (data, updated) VALUES (?, ?)', data, Date.now());
    return r.lastInsertRowId;
  }
  await db.runAsync('UPDATE trip SET data = ?, updated = ? WHERE id = ?', data, Date.now(), id);
  return id;
}

export async function deleteTrip(id: number): Promise<void> {
  const db = await getDb();
  await db.runAsync('DELETE FROM trip WHERE id = ?', id);
}
