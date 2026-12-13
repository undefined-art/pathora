import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import * as SQLite from 'expo-sqlite';

const KEY_NAME = 'pathora.dbkey';

async function open() {
  const options = { keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK };
  let key = await SecureStore.getItemAsync(KEY_NAME, options);
  if (!key) {
    key = Array.from(Crypto.getRandomBytes(32), (b) => b.toString(16).padStart(2, '0')).join('');
    await SecureStore.setItemAsync(KEY_NAME, key, options);
  }
  if (!/^[0-9a-f]{64}$/.test(key)) throw new Error('Corrupted database key');
  const db = await SQLite.openDatabaseAsync('pathora.db');
  await db.execAsync(`PRAGMA key = "x'${key}'"`);
  // don't write plaintext if sqlcipher is missing
  const cipher = await db.getFirstAsync<{ cipher_version: string }>('PRAGMA cipher_version');
  if (!cipher?.cipher_version) throw new Error('SQLCipher is not available in this build');
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS trip (id INTEGER PRIMARY KEY AUTOINCREMENT, data TEXT NOT NULL, updated INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS kv (key TEXT PRIMARY KEY, value TEXT NOT NULL);
  `);
  return db;
}

let database: Promise<SQLite.SQLiteDatabase> | undefined;
export const getDb = () =>
  (database ??= open().catch((e) => {
    database = undefined;
    throw e;
  }));
