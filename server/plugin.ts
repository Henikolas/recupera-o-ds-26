import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Plugin } from 'vite';
import { abrirBanco } from './db';
import { criarRepositorio } from './repositorio';
import { ErroRegra, validarExcursao, validarReserva } from './validacao';

async function lerCorpo(req: IncomingMessage): Promise<Record<string, unknown>> {
  let bruto = '';
  for await (const parte of req.setEncoding('utf8')) bruto += parte;
  try {
    const dados: unknown = JSON.parse(bruto || '{}');
    if (dados && typeof dados === 'object') return dados as Record<string, unknown>;
  } catch {
    // cai no erro abaixo
  }
  throw new ErroRegra('Dados enviados em formato inválido.');
}

export function criarApi() {
  const repo = criarRepositorio(abrirBanco());

  return async (req: IncomingMessage, res: ServerResponse, next: () => void) => {
    const rota = /^\/api\/(excursoes|reservas)(?:\/(\d+))?\/?$/.exec((req.url ?? '').split('?')[0]);
    if (!rota) return next();
    const [, recurso, idTexto] = rota;
    const id = Number(idTexto);
    const ehExcursao = recurso === 'excursoes';
    const responder = (status: number, corpo: unknown) => {
      res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify(corpo));
    };

    try {
      if (req.method === 'GET' && !idTexto) {
        return responder(200, ehExcursao ? repo.listarExcursoes() : repo.listarReservas());
      }
      if (req.method === 'POST' && !idTexto) {
        const corpo = await lerCorpo(req);
        if (ehExcursao) repo.criarExcursao(validarExcursao(corpo));
        else repo.criarReserva(validarReserva(corpo));
        return responder(201, { ok: true });
      }
      if (req.method === 'PUT' && idTexto) {
        const corpo = await lerCorpo(req);
        if (ehExcursao) repo.editarExcursao(id, validarExcursao(corpo));
        else repo.editarReserva(id, validarReserva(corpo));
        return responder(200, { ok: true });
      }
      if (req.method === 'DELETE' && idTexto) {
        if (ehExcursao) repo.excluirExcursao(id);
        else repo.excluirReserva(id);
        return responder(200, { ok: true });
      }
      responder(405, { erro: 'Operação não permitida.' });
    } catch (erro) {
      if (erro instanceof ErroRegra) return responder(erro.status, { erro: erro.message });
      console.error(erro);
      responder(500, { erro: 'Erro interno no servidor.' });
    }
  };
}

/** Liga a API (e o banco) ao servidor do próprio Vite. */
export function apiSqlite(): Plugin {
  return {
    name: 'api-sqlite',
    configureServer(server) {
      server.middlewares.use(criarApi());
    },
    configurePreviewServer(server) {
      server.middlewares.use(criarApi());
    },
  };
}
