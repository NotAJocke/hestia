import Database from 'better-sqlite3';
import { mkdir, readdir, rename, unlink } from 'node:fs/promises';
import { dirname, join } from 'node:path';

const url = process.env.DATABASE_URL;
if (!url) throw new Error('DATABASE_URL is not set');

const dir = process.env.BACKUP_DIR ?? join(dirname(url), 'backups');

await mkdir(dir, { recursive: true });
const target = `${dir}/hestia-${new Date().toISOString().slice(0, 10)}.db`;
// online backup: safe while the app is writing, unlike copying the file
const tmp = `${target}.tmp`;
await new Database(url, { readonly: true }).backup(tmp);
// rename so a crash mid-copy cannot leave today's file truncated
await rename(tmp, target);

const files = (await readdir(dir)).filter((f) => f.endsWith('.db')).sort();
await Promise.all(files.slice(0, -7).map((f) => unlink(`${dir}/${f}`)));
console.log(`backed up to ${target}`);
