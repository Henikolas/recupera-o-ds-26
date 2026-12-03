async function requisitar<T>(url: string, metodo = 'GET', corpo?: unknown): Promise<T> {
  const resposta = await fetch(url, {
    method: metodo,
    headers: { 'Content-Type': 'application/json' },
    body: corpo ? JSON.stringify(corpo) : undefined,
  });
  const dados = await resposta.json();
  if (!resposta.ok) throw new Error(dados.erro ?? 'Falha na comunicação com o servidor.');
  return dados as T;
}

export type Recurso = 'excursoes' | 'reservas';

export const api = {
  listar: <T,>(recurso: Recurso) => requisitar<T[]>(`/api/${recurso}`),
  salvar: (recurso: Recurso, dados: unknown, id: number | null) =>
    requisitar(id === null ? `/api/${recurso}` : `/api/${recurso}/${id}`, id === null ? 'POST' : 'PUT', dados),
  excluir: (recurso: Recurso, id: number) => requisitar(`/api/${recurso}/${id}`, 'DELETE'),
};
