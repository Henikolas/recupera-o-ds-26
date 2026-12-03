import { useState } from 'react';
import { dataBR, moeda } from '../formatos';
import type { Excursao, Reserva } from '../types';

interface Props {
  excursoes: Excursao[];
  reservas: Reserva[];
}

export default function Resumo({ excursoes, reservas }: Props) {
  const [filtro, setFiltro] = useState('');
  const destinos = [...new Set(excursoes.map((e) => e.destino))].sort((a, b) => a.localeCompare(b, 'pt-BR'));
  const visiveis = destinos.includes(filtro) ? [filtro] : destinos;

  return (
    <>
      <div className="cartao">
        <label>Consultar por destino
          <select value={filtro} onChange={(e) => setFiltro(e.target.value)}>
            <option value="">Todos os destinos</option>
            {destinos.map((d) => <option key={d}>{d}</option>)}
          </select>
        </label>
      </div>

      {visiveis.map((destino) => {
        const doDestino = excursoes.filter((e) => e.destino === destino);
        const passageiros = reservas.flatMap((r) => {
          const excursao = doDestino.find((e) => e.id === r.excursao_id);
          return excursao ? [{ ...r, excursao }] : [];
        });
        const total = passageiros.filter((p) => p.pago).reduce((s, p) => s + p.excursao.valor_passagem, 0);

        return (
          <section className="cartao" key={destino}>
            <h2>{destino}</h2>
            <div className="tabela">
              <table>
                <thead><tr><th>Passageiro</th><th>Data</th><th>Telefone</th><th>Pagamento</th><th>Valor</th></tr></thead>
                <tbody>
                  {passageiros.map((p) => (
                    <tr key={p.id}>
                      <td>{p.nome_passageiro}</td>
                      <td>{dataBR(p.excursao.data_viagem)}</td>
                      <td>{p.telefone}</td>
                      <td><span className={`selo ${p.pago ? 'pago' : 'pendente'}`}>{p.pago ? 'Pago' : 'Pendente'}</span></td>
                      <td>{moeda(p.excursao.valor_passagem)}</td>
                    </tr>
                  ))}
                  {passageiros.length === 0 && <tr><td colSpan={5}>Nenhum passageiro neste destino.</td></tr>}
                </tbody>
              </table>
            </div>
            <p className="total">Soma das passagens pagas: <strong>{moeda(total)}</strong></p>
          </section>
        );
      })}
      {destinos.length === 0 && <p className="cartao">Cadastre uma excursão para ver o resumo.</p>}
    </>
  );
}
