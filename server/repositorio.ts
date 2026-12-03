import type { DatabaseSync } from 'node:sqlite';
import type { Excursao, ExcursaoDados, Reserva, ReservaDados } from '../src/types';
import { transacao } from './db';
import { ErroRegra } from './validacao';

export function criarRepositorio(db: DatabaseSync) {
  function exigir(tabela: 'excursoes' | 'reservas_viagem', id: number) {
    const linha = db.prepare(`SELECT * FROM ${tabela} WHERE id = ?`).get(id);
    if (!linha) throw new ErroRegra('Registro não encontrado.', 404);
    return linha;
  }

  /** Regra 1 e 2: só ocupa a vaga se ainda houver alguma livre. */
  function ocuparVaga(excursaoId: number) {
    exigir('excursoes', excursaoId);
    const r = db.prepare('UPDATE excursoes SET vagas_livres = vagas_livres - 1 WHERE id = ? AND vagas_livres > 0').run(excursaoId);
    if (r.changes === 0) throw new ErroRegra('Não há vagas livres nesta excursão.', 409);
  }

  function devolverVaga(excursaoId: number) {
    db.prepare('UPDATE excursoes SET vagas_livres = vagas_livres + 1 WHERE id = ?').run(excursaoId);
  }

  return {
    listarExcursoes(): Excursao[] {
      return db.prepare('SELECT * FROM excursoes ORDER BY data_viagem, destino').all() as unknown as Excursao[];
    },
    criarExcursao(d: ExcursaoDados) {
      db.prepare('INSERT INTO excursoes (destino, data_viagem, valor_passagem, vagas_livres) VALUES (?, ?, ?, ?)')
        .run(d.destino, d.data_viagem, d.valor_passagem, d.vagas_livres);
    },
    editarExcursao(id: number, d: ExcursaoDados) {
      exigir('excursoes', id);
      db.prepare('UPDATE excursoes SET destino = ?, data_viagem = ?, valor_passagem = ?, vagas_livres = ? WHERE id = ?')
        .run(d.destino, d.data_viagem, d.valor_passagem, d.vagas_livres, id);
    },
    excluirExcursao(id: number) {
      exigir('excursoes', id);
      if (db.prepare('SELECT 1 FROM reservas_viagem WHERE excursao_id = ?').get(id)) {
        throw new ErroRegra('Exclua primeiro as reservas desta excursão.', 409);
      }
      db.prepare('DELETE FROM excursoes WHERE id = ?').run(id);
    },
    listarReservas(): Reserva[] {
      return db.prepare('SELECT * FROM reservas_viagem ORDER BY nome_passageiro').all()
        .map((r) => ({ ...(r as unknown as Reserva), pago: r.pago === 1 }));
    },
    criarReserva(d: ReservaDados) {
      transacao(db, () => {
        ocuparVaga(d.excursao_id);
        db.prepare('INSERT INTO reservas_viagem (excursao_id, nome_passageiro, telefone, pago) VALUES (?, ?, ?, ?)')
          .run(d.excursao_id, d.nome_passageiro, d.telefone, Number(d.pago));
      });
    },
    editarReserva(id: number, d: ReservaDados) {
      transacao(db, () => {
        const atual = exigir('reservas_viagem', id);
        const anterior = Number(atual.excursao_id);
        // Ao trocar de excursão, ocupa a vaga na nova e devolve a da antiga.
        if (anterior !== d.excursao_id) {
          ocuparVaga(d.excursao_id);
          devolverVaga(anterior);
        }
        db.prepare('UPDATE reservas_viagem SET excursao_id = ?, nome_passageiro = ?, telefone = ?, pago = ? WHERE id = ?')
          .run(d.excursao_id, d.nome_passageiro, d.telefone, Number(d.pago), id);
      });
    },
    excluirReserva(id: number) {
      transacao(db, () => {
        const atual = exigir('reservas_viagem', id);
        db.prepare('DELETE FROM reservas_viagem WHERE id = ?').run(id);
        devolverVaga(Number(atual.excursao_id));
      });
    },
  };
}
