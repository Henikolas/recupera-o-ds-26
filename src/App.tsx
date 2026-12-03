import { useCallback, useEffect, useState } from 'react';
import { api } from './api';
import Excursoes from './components/Excursoes';
import Reservas from './components/Reservas';
import Resumo from './components/Resumo';
import type { Aviso, Excursao, Reserva } from './types';

const abas = ['Excursões', 'Reservas', 'Resumo'] as const;
type Aba = (typeof abas)[number];

export type Executar = (acao: () => Promise<unknown>, sucesso: string) => Promise<boolean>;

export default function App() {
  const [aba, setAba] = useState<Aba>('Excursões');
  const [excursoes, setExcursoes] = useState<Excursao[]>([]);
  const [reservas, setReservas] = useState<Reserva[]>([]);
  const [aviso, setAviso] = useState<Aviso | null>(null);

  const carregar = useCallback(async () => {
    const [e, r] = await Promise.all([api.listar<Excursao>('excursoes'), api.listar<Reserva>('reservas')]);
    setExcursoes(e);
    setReservas(r);
  }, []);

  useEffect(() => {
    carregar().catch(() => setAviso({ tipo: 'erro', texto: 'Não foi possível carregar os dados.' }));
  }, [carregar]);

  /** Executa uma operação, atualiza as listas e mostra a mensagem de sucesso ou erro. */
  const executar: Executar = async (acao, sucesso) => {
    try {
      await acao();
      await carregar();
      setAviso({ tipo: 'sucesso', texto: sucesso });
      return true;
    } catch (erro) {
      setAviso({ tipo: 'erro', texto: erro instanceof Error ? erro.message : 'Erro inesperado.' });
      return false;
    }
  };

  const recebido = reservas
    .filter((r) => r.pago)
    .reduce((soma, r) => soma + (excursoes.find((e) => e.id === r.excursao_id)?.valor_passagem ?? 0), 0);

  return (
    <>
      <header>
        <div className="container">
          <h1>Reservas de Excursões Rodoviárias</h1>
          <p>Cadastre excursões e reserve lugares para os passageiros</p>
          <nav>
            {abas.map((nome) => (
              <button key={nome} className={nome === aba ? 'ativa' : ''} onClick={() => { setAba(nome); setAviso(null); }}>
                {nome}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="container">
        {aviso && (
          <div className={`aviso ${aviso.tipo}`} role={aviso.tipo === 'erro' ? 'alert' : 'status'}>
            <span>{aviso.texto}</span>
            <button aria-label="Fechar aviso" onClick={() => setAviso(null)}>×</button>
          </div>
        )}

        <section className="indicadores">
          <div><span>Excursões</span><strong>{excursoes.length}</strong></div>
          <div><span>Reservas</span><strong>{reservas.length}</strong></div>
          <div><span>Vagas livres</span><strong>{excursoes.reduce((s, e) => s + e.vagas_livres, 0)}</strong></div>
          <div><span>Passagens pagas</span><strong>R$ {recebido.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</strong></div>
        </section>

        {aba === 'Excursões' && <Excursoes excursoes={excursoes} executar={executar} />}
        {aba === 'Reservas' && <Reservas excursoes={excursoes} reservas={reservas} executar={executar} />}
        {aba === 'Resumo' && <Resumo excursoes={excursoes} reservas={reservas} />}
      </main>
    </>
  );
}
