import type { ExcursaoDados, ReservaDados } from '../src/types';

export class ErroRegra extends Error {
  status: number;
  constructor(mensagem: string, status = 400) {
    super(mensagem);
    this.status = status;
  }
}

type Corpo = Record<string, unknown>;

function texto(valor: unknown, campo: string): string {
  if (typeof valor !== 'string' || !valor.trim()) throw new ErroRegra(`Preencha o campo "${campo}".`);
  return valor.trim();
}

function numero(valor: unknown, campo: string): number {
  if (valor === '' || valor === null || valor === undefined) throw new ErroRegra(`Preencha o campo "${campo}".`);
  const n = Number(valor);
  if (!Number.isFinite(n)) throw new ErroRegra(`O campo "${campo}" precisa ser um número.`);
  return n;
}

export function validarExcursao(c: Corpo): ExcursaoDados {
  const destino = texto(c.destino, 'Destino');
  const data_viagem = texto(c.data_viagem, 'Data da viagem');
  const data = new Date(`${data_viagem}T00:00:00Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data_viagem) || Number.isNaN(data.getTime()) || data.toISOString().slice(0, 10) !== data_viagem) {
    throw new ErroRegra('Informe uma data válida.');
  }
  const valor_passagem = numero(c.valor_passagem, 'Valor da passagem');
  if (valor_passagem <= 0) throw new ErroRegra('O valor da passagem deve ser maior que zero.');
  const vagas_livres = numero(c.vagas_livres, 'Vagas livres');
  if (!Number.isInteger(vagas_livres) || vagas_livres < 0) {
    throw new ErroRegra('As vagas livres devem ser um número inteiro igual ou maior que zero.');
  }
  return { destino, data_viagem, valor_passagem, vagas_livres };
}

export function validarReserva(c: Corpo): ReservaDados {
  const excursao_id = numero(c.excursao_id, 'Excursão');
  const nome_passageiro = texto(c.nome_passageiro, 'Nome do passageiro');
  const telefone = texto(c.telefone, 'Telefone');
  const digitos = telefone.replace(/\D/g, '').length;
  if (digitos < 10 || digitos > 11) throw new ErroRegra('Informe o telefone com DDD (10 ou 11 números).');
  return { excursao_id, nome_passageiro, telefone, pago: c.pago === true };
}
