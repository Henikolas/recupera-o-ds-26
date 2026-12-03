# Reservas de Excursões Rodoviárias

Sistema em **React + Vite + TypeScript** com banco **SQLite**.

## Como executar

Requisito: [Node.js](https://nodejs.org) versão **22.13 ou superior** (confira com `node -v`).

```bash
cd projeto
npm install
npm run dev
```

Abra o endereço mostrado no terminal (normalmente http://localhost:5173).
O aviso `ExperimentalWarning: SQLite` no terminal é normal em algumas versões do Node.

## Banco de dados

- Arquivo: `dados/excursoes.sqlite` (criado automaticamente se não existir).
- Script de criação: `server/schema.sql`.
- Tabelas: `excursoes` e `reservas_viagem` (FK `excursao_id`).

## Integração

React (`src/`) → `fetch` em `/api/...` → plugin do Vite (`server/plugin.ts`) → SQLite (`node:sqlite`).

## Regras de negócio

1. Não é possível reservar quando `vagas_livres` é zero.
2. Confirmar uma reserva diminui 1 vaga; excluir a reserva devolve a vaga.
3. Trocar a excursão de uma reserva transfere a vaga.
4. Não é possível excluir uma excursão que ainda tem reservas.
