CREATE SEQUENCE patients_file_no_seq;

CREATE TABLE patients (
  id                 bigserial PRIMARY KEY,
  file_no            varchar(20) UNIQUE NOT NULL
                       DEFAULT ('P-' || lpad(nextval('patients_file_no_seq')::text, 4, '0')),
  full_name          varchar(255) NOT NULL,
  gender             varchar(10) NOT NULL CHECK (gender IN ('male', 'female')),
  date_of_birth      date NOT NULL,
  mobile             varchar(30) NOT NULL,
  chronic_conditions text[] NOT NULL DEFAULT '{}',
  notes              text NOT NULL DEFAULT '',
  created_at         timestamptz NOT NULL DEFAULT now(),
  updated_at         timestamptz NOT NULL DEFAULT now()
);

ALTER SEQUENCE patients_file_no_seq OWNED BY patients.file_no;

CREATE INDEX idx_patients_full_name_trgm ON patients USING gin (full_name gin_trgm_ops);
CREATE INDEX idx_patients_mobile ON patients(mobile);
