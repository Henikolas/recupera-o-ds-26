import { useState, type FormEvent } from 'react';
import { api } from '../api';
import type { Executar } from '../App';
import { dataBR } from '../formatos';
import type { Excursao, Reserva } from '../types';

const vazio = { excursao_id: '', nome_passageiro: '', telefone: '', pago: false };

interface Props {
  excursoes: Excursao[];
  reservas: Reserva[];
  executar: Executar;
}

export default function Reservas({ excursoes, reservas, executar }: Props) {
  const [form, setForm] = useState(vazio);
  const [editando, setEditando] = useState<number | null>(null);

  const original = reservas.find((r) => r.id === editando);
  const limpar = () => { setForm(vazio); setEditando(null); };

  async function salvar(evento: FormEvent) {
    evento.preventDefault();
    const ok = await executar(
      () => api.salvar('reservas', form, editando),
      editando === null ? 'Reserva confirmada com sucesso!' : 'Reserva atualizada com sucesso!',
    );
    if (ok) limpar();
  }

  function editar(r: Reserva) {
    setEditando(r.id);
    setForm({ excursao_id: String(r.excursao_id), nome_passageiro: r.nome_passageiro, telefone: r.telefone, pago: r.pago });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function excluir(r: Reserva) {
    if (!window.confirm(`Excluir a reserva de ${r.nome_passageiro}?`)) return;
    const ok = await executar(() => api.excluir('reservas', r.id), 'Reserva excluída e vaga devolvida com sucesso!');
    if (ok && editando === r.id) limpar();
  }

  return (
    <>
      <form className="cartao" onSubmit={salvar} noValidate>
        <h2>{editando === null ? 'Nova reserva' : 'Editar reserva'}</h2>
        <div className="campos">
          <label>Excursão *
            <select value={form.excursao_id} onChange={(e) => setForm({ ...form, excursao_id: e.target.value })}>
              <option value="">Selecione...</option>
              {excursoes.map((e) => (
                <option key={e.id} value={e.id} disabled={e.vagas_livres === 0 && original?.excursao_id !== e.id}>
                  {e.destino} - {dataBR(e.data_viagem)} ({e.vagas_livres === 0 ? 'lotada' : `${e.vagas_livres} vagas`})
                </option>
              ))}
            </select>
          </label>
          <label>Nome do passageiro *<input value={form.nome_passageiro} onChange={(e) => setForm({ ...form, nome_passageiro: e.target.value })} /></label>
          <label>Telefone com DDD *<input type="tel" placeholder="(62) 99999-9999" value={form.telefone} onChange={(e) => setForm({ ...form, telefone: e.target.value })} /></label>
          <label className="marcar"><input type="checkbox" checked={form.pago} onChange={(e) => setForm({ ...form, pago: e.target.checked })} />Passagem paga</label>
        </div>
        <div className="acoes">
          <button className="principal" type="submit">{editando === null ? 'Confirmar reserva' : 'Salvar alterações'}</button>
          {editando !== null && <button type="button" onClick={limpar}>Cancelar</button>}
        </div>
      </form>

      <section className="cartao">
        <h2>Reservas realizadas</h2>
        <div className="tabela">
          <table>
            <thead><tr><th>Passageiro</th><th>Destino</th><th>Telefone</th><th>Pagamento</th><th>Ações</th></tr></thead>
            <tbody>
              {reservas.map((r) => (
                <tr key={r.id}>
                  <td>{r.nome_passageiro}</td>
                  <td>{excursoes.find((e) => e.id === r.excursao_id)?.destino}</td>
                  <td>{r.telefone}</td>
                  <td><span className={`selo ${r.pago ? 'pago' : 'pendente'}`}>{r.pago ? 'Pago' : 'Pendente'}</span></td>
                  <td className="acoes">
                    <button onClick={() => editar(r)}>Editar</button>
                    <button className="perigo" onClick={() => excluir(r)}>Excluir</button>
                  </td>
                </tr>
              ))}
              {reservas.length === 0 && <tr><td colSpan={5}>Nenhuma reserva realizada.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
