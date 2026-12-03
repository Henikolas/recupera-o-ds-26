import { mkdirSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import type { DatabaseSync } from 'node:sqlite';

// SQLite nativo do Node.js: não precisa instalar nenhuma biblioteca extra.
const sqlite = process.getBuiltinModule('node:sqlite');

export function abrirBanco(caminho = resolve(process.cwd(), 'dados/excursoes.sqlite')): DatabaseSync {
  mkdirSync(dirname(caminho), { recursive: true });
  const db = new sqlite.DatabaseSync(caminho);
  db.exec(readFileSync(resolve(process.cwd(), 'server/schema.sql'), 'utf8'));
  return db;
}

/** Executa várias operações como uma só: se uma falhar, todas são desfeitas. */
export function transacao<T>(db: DatabaseSync, operacao: () => T): T {
  db.exec('BEGIN IMMEDIATE');
  try {
    const resultado = operacao();
    db.exec('COMMIT');
    return resultado;
  } catch (erro) {
    db.exec('ROLLBACK');
    throw erro;
  }
}
