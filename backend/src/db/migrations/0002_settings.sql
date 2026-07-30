CREATE TABLE settings (
  id                        smallint PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  clinic_name               varchar(255) NOT NULL DEFAULT 'CarePilot Clinic',
  doctor_name               varchar(255) NOT NULL DEFAULT '',
  specialty                 varchar(255) NOT NULL DEFAULT '',
  license_number            varchar(100) NOT NULL DEFAULT '',
  address                   text NOT NULL DEFAULT '',
  phone                     varchar(50) NOT NULL DEFAULT '',
  logo_url                  text,
  working_hours_from        time NOT NULL DEFAULT '09:00',
  working_hours_to          time NOT NULL DEFAULT '17:00',
  default_duration_minutes  int NOT NULL DEFAULT 30,
  default_price             numeric(10, 2) NOT NULL DEFAULT 400.00,
  -- 0=Sunday .. 6=Saturday; default Egypt weekend (Fri, Sat)
  days_off                  smallint[] NOT NULL DEFAULT '{5,6}',
  prescription_footer_text  text NOT NULL DEFAULT '',
  updated_at                timestamptz NOT NULL DEFAULT now()
);

INSERT INTO settings (id) VALUES (1);
