CREATE SEQUENCE invoices_no_seq;

CREATE TABLE invoices (
  id             bigserial PRIMARY KEY,
  invoice_no     varchar(20) UNIQUE NOT NULL
                   DEFAULT ('INV-' || lpad(nextval('invoices_no_seq')::text, 4, '0')),
  patient_id     bigint NOT NULL REFERENCES patients(id) ON DELETE RESTRICT,
  appointment_id bigint REFERENCES appointments(id) ON DELETE SET NULL,
  invoice_date   date NOT NULL DEFAULT current_date,
  service        varchar(255) NOT NULL,
  amount         numeric(10, 2) NOT NULL,
  paid_amount    numeric(10, 2) NOT NULL DEFAULT 0,
  payment_method varchar(20) NOT NULL CHECK (payment_method IN ('cash', 'card', 'bank_transfer')),
  status         varchar(20) NOT NULL DEFAULT 'unpaid' CHECK (status IN ('paid', 'partial', 'unpaid')),
  created_at     timestamptz NOT NULL DEFAULT now(),
  updated_at     timestamptz NOT NULL DEFAULT now()
);

ALTER SEQUENCE invoices_no_seq OWNED BY invoices.invoice_no;

CREATE INDEX idx_invoices_patient_id ON invoices(patient_id);
CREATE INDEX idx_invoices_date ON invoices(invoice_date);
CREATE INDEX idx_invoices_status ON invoices(status);
