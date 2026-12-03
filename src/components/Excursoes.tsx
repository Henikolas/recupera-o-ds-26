import { useState, type FormEvent } from 'react';
import { api } from '../api';
import type { Executar } from '../App';
import { dataBR, moeda } from '../formatos';
import type { Excursao } from '../types';

const vazio = { destino: '', data_viagem: '', valor_passagem: '', vagas_livres: '' };

interface Props {
  excursoes: Excursao[];
  executar: Executar;
}

export default function Excursoes({ excursoes, executar }: Props) {
  const [form, setForm] = useState(vazio);
  const [editando, setEditando] = useState<number | null>(null);

  const limpar = () => { setForm(vazio); setEditando(null); };
  const mudar = (campo: keyof typeof vazio, valor: string) => setForm({ ...form, [campo]: valor });

  async function salvar(evento: FormEvent) {
    evento.preventDefault();
    const ok = await executar(
      () => api.salvar('excursoes', form, editando),
      editando === null ? 'Excursão cadastrada com sucesso!' : 'Excursão atualizada com sucesso!',
    );
    if (ok) limpar();
  }

  function editar(e: Excursao) {
    setEditando(e.id);
    setForm({ destino: e.destino, data_viagem: e.data_viagem, valor_passagem: String(e.valor_passagem), vagas_livres: String(e.vagas_livres) });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function excluir(e: Excursao) {
    if (!window.confirm(`Excluir a excursão para ${e.destino}?`)) return;
    const ok = await executar(() => api.excluir('excursoes', e.id), 'Excursão excluída com sucesso!');
    if (ok && editando === e.id) limpar();
  }

  return (
    <>
      <form className="cartao" onSubmit={salvar} noValidate>
        <h2>{editando === null ? 'Nova excursão' : 'Editar excursão'}</h2>
        <div className="campos">
          <label>Destino *<input value={form.destino} onChange={(e) => mudar('destino', e.target.value)} /></label>
          <label>Data da viagem *<input type="date" value={form.data_viagem} onChange={(e) => mudar('data_viagem', e.target.value)} /></label>
          <label>Valor da passagem (R$) *<input type="number" min="0.01" step="0.01" value={form.valor_passagem} onChange={(e) => mudar('valor_passagem', e.target.value)} /></label>
          <label>Vagas livres *<input type="number" min="0" step="1" value={form.vagas_livres} onChange={(e) => mudar('vagas_livres', e.target.value)} /></label>
        </div>
        <div className="acoes">
          <button className="principal" type="submit">{editando === null ? 'Cadastrar' : 'Salvar alterações'}</button>
          {editando !== null && <button type="button" onClick={limpar}>Cancelar</button>}
        </div>
      </form>

      <section className="cartao">
        <h2>Excursões cadastradas</h2>
        <div className="tabela">
          <table>
            <thead><tr><th>Destino</th><th>Data</th><th>Passagem</th><th>Vagas livres</th><th>Ações</th></tr></thead>
            <tbody>
              {excursoes.map((e) => (
                <tr key={e.id}>
                  <td>{e.destino}</td>
                  <td>{dataBR(e.data_viagem)}</td>
                  <td>{moeda(e.valor_passagem)}</td>
                  <td>{e.vagas_livres === 0 ? <span className="selo pendente">Lotada</span> : e.vagas_livres}</td>
                  <td className="acoes">
                    <button onClick={() => editar(e)}>Editar</button>
                    <button className="perigo" onClick={() => excluir(e)}>Excluir</button>
                  </td>
                </tr>
              ))}
              {excursoes.length === 0 && <tr><td colSpan={5}>Nenhuma excursão cadastrada.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
