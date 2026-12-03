PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS excursoes (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  destino        TEXT    NOT NULL,
  data_viagem    TEXT    NOT NULL,
  valor_passagem REAL    NOT NULL CHECK (valor_passagem > 0),
  vagas_livres   INTEGER NOT NULL CHECK (vagas_livres >= 0)
);

CREATE TABLE IF NOT EXISTS reservas_viagem (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  excursao_id     INTEGER NOT NULL,
  nome_passageiro TEXT    NOT NULL,
  telefone        TEXT    NOT NULL,
  pago            INTEGER NOT NULL DEFAULT 0 CHECK (pago IN (0, 1)),
  FOREIGN KEY (excursao_id) REFERENCES excursoes (id) ON DELETE RESTRICT
);
