export const HOSPITAL_SCHEMA_SQL = `
PRAGMA foreign_keys = ON;

DROP TABLE IF EXISTS admissions;
DROP TABLE IF EXISTS doctors;
DROP TABLE IF EXISTS patients;
DROP TABLE IF EXISTS province_names;

CREATE TABLE province_names (
  province_id TEXT PRIMARY KEY,
  province_name TEXT NOT NULL UNIQUE
);

CREATE TABLE patients (
  patient_id INTEGER PRIMARY KEY,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  gender TEXT NOT NULL CHECK (gender IN ('M', 'F')),
  birth_date TEXT NOT NULL,
  city TEXT NOT NULL,
  province_id TEXT NOT NULL,
  allergies TEXT,
  height INTEGER NOT NULL CHECK (height > 0),
  weight INTEGER NOT NULL CHECK (weight > 0),
  FOREIGN KEY (province_id) REFERENCES province_names(province_id)
);

CREATE TABLE doctors (
  doctor_id INTEGER PRIMARY KEY,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  specialty TEXT NOT NULL
);

CREATE TABLE admissions (
  admission_id INTEGER PRIMARY KEY,
  patient_id INTEGER NOT NULL,
  admission_date TEXT NOT NULL,
  discharge_date TEXT,
  diagnosis TEXT NOT NULL,
  attending_doctor_id INTEGER NOT NULL,
  FOREIGN KEY (patient_id) REFERENCES patients(patient_id),
  FOREIGN KEY (attending_doctor_id) REFERENCES doctors(doctor_id)
);
`;

export const HOSPITAL_SEED_SQL = `
INSERT INTO province_names (province_id, province_name) VALUES
('ON', 'Ontario'),
('QC', 'Quebec'),
('BC', 'British Columbia'),
('AB', 'Alberta'),
('NS', 'Nova Scotia');

INSERT INTO doctors (doctor_id, first_name, last_name, specialty) VALUES
(1, 'Claude', 'Walls', 'Internist'),
(2, 'Joshua', 'Green', 'Cardiologist'),
(3, 'Miriam', 'Tregre', 'General Surgeon'),
(4, 'James', 'Russo', 'Obstetrician'),
(5, 'Stephanie', 'Cohen', 'Pediatrician'),
(6, 'Arjun', 'Mehta', 'Neurologist'),
(7, 'Elena', 'Vance', 'Cardiologist');

INSERT INTO patients (patient_id, first_name, last_name, gender, birth_date, city, province_id, allergies, height, weight) VALUES
(101, 'Donald', 'Waterfield', 'M', '1963-02-12', 'Barrie', 'ON', NULL, 178, 84),
(102, 'Mickey', 'Baasha', 'M', '1981-05-28', 'Dundas', 'ON', 'Sulfa', 182, 96),
(103, 'Jiji', 'Sharma', 'F', '1992-09-04', 'Hamilton', 'ON', 'Penicillin', 165, 58),
(104, 'Blair', 'Diaz', 'M', '1967-05-07', 'Hamilton', 'ON', NULL, 174, 88),
(105, 'Charles', 'Wolfe', 'M', '2017-11-19', 'Orillia', 'ON', 'Penicillin', 120, 26),
(106, 'Sue', 'Falcon', 'F', '2017-09-30', 'Ajax', 'ON', 'Penicillin', 118, 24),
(107, 'Thomas', 'ONeill', 'M', '1993-01-31', 'Burlington', 'ON', NULL, 185, 112),
(108, 'Sonny', 'Beckett', 'M', '1952-12-11', 'Port Colborne', 'ON', 'Morphine', 171, 79),
(109, 'Sister', 'Spitzer', 'F', '1966-10-15', 'Toronto', 'ON', 'Penicillin', 162, 63),
(110, 'Cedric', 'Coltrane', 'M', '1961-11-12', 'Toronto', 'ON', NULL, 176, 82),
(111, 'Amina', 'Patel', 'F', '1988-03-22', 'Vancouver', 'BC', 'Peanuts', 168, 61),
(112, 'Lucas', 'Tremblay', 'M', '1975-07-14', 'Montreal', 'QC', NULL, 180, 91),
(113, 'Claire', 'Bouchard', 'F', '1999-08-09', 'Quebec City', 'QC', 'Latex', 164, 55),
(114, 'Noah', 'Kerr', 'M', '1958-04-02', 'Calgary', 'AB', 'Sulfa', 177, 105),
(115, 'Maya', 'Lin', 'F', '2004-12-27', 'Victoria', 'BC', NULL, 160, 52),
(116, 'Ethan', 'MacLeod', 'M', '1979-06-18', 'Halifax', 'NS', 'Penicillin', 183, 87),
(117, 'Priya', 'Nair', 'F', '1985-01-10', 'Hamilton', 'ON', NULL, 166, 60),
(118, 'Daniel', 'Cho', 'M', '2011-04-25', 'Surrey', 'BC', 'Dust', 148, 42);

INSERT INTO admissions (admission_id, patient_id, admission_date, discharge_date, diagnosis, attending_doctor_id) VALUES
(1, 101, '2024-01-05', '2024-01-09', 'Chest Pain', 2),
(2, 102, '2024-01-12', '2024-01-14', 'Migraine', 6),
(3, 103, '2024-02-01', '2024-02-04', 'Appendicitis', 3),
(4, 104, '2024-02-14', '2024-02-20', 'Hypertension', 2),
(5, 105, '2024-03-03', '2024-03-05', 'Asthma', 5),
(6, 107, '2024-03-18', '2024-03-25', 'Cardiac Arrhythmia', 2),
(7, 108, '2024-04-02', '2024-04-09', 'Pneumonia', 1),
(8, 101, '2024-04-15', '2024-04-19', 'Hypertension', 2),
(9, 109, '2024-05-01', '2024-05-03', 'Fracture', 3),
(10, 110, '2024-05-19', '2024-05-24', 'Diabetes', 1),
(11, 111, '2024-06-08', '2024-06-11', 'Pregnancy', 4),
(12, 112, '2024-06-22', '2024-06-27', 'Chest Pain', 7),
(13, 114, '2024-07-04', '2024-07-12', 'Coronary Artery Disease', 7),
(14, 103, '2024-07-19', '2024-07-21', 'Dehydration', 1),
(15, 116, '2024-08-05', '2024-08-08', 'Concussion', 6),
(16, 117, '2024-08-21', '2024-08-24', 'Pregnancy', 4),
(17, 107, '2024-09-10', '2024-09-14', 'Hypertension', 7),
(18, 118, '2024-09-28', '2024-10-01', 'Asthma', 5),
(19, 108, '2024-10-14', '2024-10-20', 'Pneumonia', 1),
(20, 114, '2024-11-02', NULL, 'Heart Failure', 2);
`;
