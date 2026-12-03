export interface Excursao {
  id: number;
  destino: string;
  data_viagem: string;
  valor_passagem: number;
  vagas_livres: number;
}

export interface Reserva {
  id: number;
  excursao_id: number;
  nome_passageiro: string;
  telefone: string;
  pago: boolean;
}

export type ExcursaoDados = Omit<Excursao, 'id'>;
export type ReservaDados = Omit<Reserva, 'id'>;

export interface Aviso {
  tipo: 'sucesso' | 'erro';
  texto: string;
}
