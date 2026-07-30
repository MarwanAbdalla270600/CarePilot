CREATE SEQUENCE prescriptions_no_seq;

CREATE TABLE prescriptions (
  id                   bigserial PRIMARY KEY,
  prescription_no      varchar(20) UNIQUE NOT NULL
                         DEFAULT ('RX-' || lpad(nextval('prescriptions_no_seq')::text, 4, '0')),
  patient_id           bigint NOT NULL REFERENCES patients(id) ON DELETE RESTRICT,
  appointment_id       bigint REFERENCES appointments(id) ON DELETE SET NULL,
  prescribed_date      date NOT NULL DEFAULT current_date,
  general_instructions text NOT NULL DEFAULT '',
  created_at           timestamptz NOT NULL DEFAULT now(),
  updated_at           timestamptz NOT NULL DEFAULT now()
);

ALTER SEQUENCE prescriptions_no_seq OWNED BY prescriptions.prescription_no;

CREATE INDEX idx_prescriptions_patient_id ON prescriptions(patient_id);

CREATE TABLE prescription_items (
  id              bigserial PRIMARY KEY,
  prescription_id bigint NOT NULL REFERENCES prescriptions(id) ON DELETE CASCADE,
  drug_name       varchar(255) NOT NULL,
  dosage          varchar(100) NOT NULL,
  frequency       varchar(20) NOT NULL
                    CHECK (frequency IN ('once_daily', 'twice_daily', 'three_times_daily')),
  duration        varchar(20) NOT NULL
                    CHECK (duration IN ('5_days', '1_week', '2_weeks', '1_month')),
  instructions    varchar(20) NOT NULL
                    CHECK (instructions IN ('before_meals', 'after_meals', 'with_meals')),
  sort_order      int NOT NULL DEFAULT 0
);

CREATE INDEX idx_prescription_items_prescription_id ON prescription_items(prescription_id);
