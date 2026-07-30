CREATE SEQUENCE appointments_no_seq;

CREATE TABLE appointments (
  id               bigserial PRIMARY KEY,
  appointment_no   varchar(20) UNIQUE NOT NULL
                     DEFAULT ('A-' || lpad(nextval('appointments_no_seq')::text, 4, '0')),
  patient_id       bigint NOT NULL REFERENCES patients(id) ON DELETE RESTRICT,
  appointment_date date NOT NULL,
  appointment_time time NOT NULL,
  type             varchar(20) NOT NULL CHECK (type IN ('new_visit', 'follow_up', 'consultation')),
  price            numeric(10, 2) NOT NULL,
  status           varchar(20) NOT NULL DEFAULT 'booked'
                     CHECK (status IN ('booked', 'attended', 'no_show', 'cancelled')),
  notes            text NOT NULL DEFAULT '',
  created_at       timestamptz NOT NULL DEFAULT now(),
  updated_at       timestamptz NOT NULL DEFAULT now()
);

ALTER SEQUENCE appointments_no_seq OWNED BY appointments.appointment_no;

CREATE INDEX idx_appointments_date ON appointments(appointment_date);
CREATE INDEX idx_appointments_patient_id ON appointments(patient_id);
CREATE INDEX idx_appointments_status ON appointments(status);
