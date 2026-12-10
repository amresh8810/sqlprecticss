import { PracticeExercise } from './types';

export interface PracticeDrill extends PracticeExercise {
  datasetId: 'ecommerce' | 'hospital';
  topicTag: string;
}

export const HOSPITAL_DRILLS: PracticeDrill[] = [
  // EASY (6)
  {
    id: 'hosp-e1',
    moduleId: 'mod-02-filtering-sorting',
    datasetId: 'hospital',
    topicTag: 'Filtering',
    level: 'Beginner',
    title: 'Male Patients Overview',
    problemStatement: 'Show first_name, last_name, and gender of all patients whose gender is \'M\', ordered by patient_id ASC.',
    businessContext: 'Clinical registry lookup filtering male demographic cohort.',
    relevantTables: ['patients'],
    expectedOutputDescription: 'Columns: first_name, last_name, gender sorted by patient_id ASC.',
    starterSql: `-- Select male patients\nSELECT first_name, last_name, gender\nFROM patients;`,
    hints: ["Filter with WHERE gender = 'M'.", 'Order by patient_id ASC.'],
    solutionSql: `SELECT first_name, last_name, gender
FROM patients
WHERE gender = 'M'
ORDER BY patient_id ASC;`,
    solutionExplanation: 'Filters patients by gender = \'M\' and sorts deterministically by primary key.',
    orderMatters: true,
  },
  {
    id: 'hosp-e2',
    moduleId: 'mod-03-null-case',
    datasetId: 'hospital',
    topicTag: 'NULL Handling',
    level: 'Beginner',
    title: 'Patients Without Recorded Allergies',
    problemStatement: 'Show first_name and last_name of patients who do not have allergies (allergies IS NULL), ordered by patient_id ASC.',
    businessContext: 'Pre-medication safety screening identifying patients with no allergy flags.',
    relevantTables: ['patients'],
    expectedOutputDescription: 'Patients where allergies IS NULL, sorted by patient_id ASC.',
    starterSql: `-- Find patients with NULL allergies\n`,
    hints: ['Never use = NULL; use allergies IS NULL.'],
    solutionSql: `SELECT first_name, last_name
FROM patients
WHERE allergies IS NULL
ORDER BY patient_id ASC;`,
    solutionExplanation: 'Uses IS NULL to match missing allergy records safely.',
    orderMatters: true,
  },
  {
    id: 'hosp-e3',
    moduleId: 'mod-02-filtering-sorting',
    datasetId: 'hospital',
    topicTag: 'LIKE Pattern',
    level: 'Beginner',
    title: 'First Names Starting with C',
    problemStatement: 'Show first_name of patients whose first_name starts with the letter \'C\', ordered alphabetically.',
    businessContext: 'Front-desk patient directory search.',
    relevantTables: ['patients'],
    expectedOutputDescription: 'Patients whose first_name starts with C, ordered ASC.',
    starterSql: `-- Use LIKE 'C%'\n`,
    hints: ["Use WHERE first_name LIKE 'C%'."],
    solutionSql: `SELECT first_name
FROM patients
WHERE first_name LIKE 'C%'
ORDER BY first_name ASC;`,
    solutionExplanation: 'Matches prefix C followed by zero or more characters.',
    orderMatters: true,
  },
  {
    id: 'hosp-e4',
    moduleId: 'mod-02-filtering-sorting',
    datasetId: 'hospital',
    topicTag: 'BETWEEN',
    level: 'Beginner',
    title: 'Patients Within Weight Range 80–100 kg',
    problemStatement: 'Show first_name, last_name, and weight for patients weighing between 80 and 100 kg (inclusive), ordered by weight DESC.',
    businessContext: 'Dosage band calibration query.',
    relevantTables: ['patients'],
    expectedOutputDescription: 'Columns: first_name, last_name, weight ordered by weight DESC.',
    starterSql: `-- Filter weight between 80 and 100\n`,
    hints: ['Use weight BETWEEN 80 AND 100.'],
    solutionSql: `SELECT first_name, last_name, weight
FROM patients
WHERE weight BETWEEN 80 AND 100
ORDER BY weight DESC;`,
    solutionExplanation: 'BETWEEN includes both endpoints (80 and 100).',
    orderMatters: true,
  },
  {
    id: 'hosp-e5',
    moduleId: 'mod-05-joins',
    datasetId: 'hospital',
    topicTag: 'INNER JOIN',
    level: 'Beginner',
    title: 'Patient Full Names & Full Province Names',
    problemStatement: 'Join patients and province_names to display first_name, last_name, and province_name for all patients, ordered by patient_id ASC.',
    businessContext: 'Replacing 2-letter province codes with full human-readable names.',
    relevantTables: ['patients', 'province_names'],
    expectedOutputDescription: '18 rows with first_name, last_name, province_name.',
    starterSql: `-- Join patients with province_names\n`,
    hints: ['Join on p.province_id = pn.province_id.'],
    solutionSql: `SELECT p.first_name, p.last_name, pn.province_name
FROM patients AS p
INNER JOIN province_names AS pn
  ON p.province_id = pn.province_id
ORDER BY p.patient_id ASC;`,
    solutionExplanation: 'Standard foreign-key lookup join between patients and province_names.',
    orderMatters: true,
  },
  {
    id: 'hosp-e6',
    moduleId: 'mod-04-aggregations',
    datasetId: 'hospital',
    topicTag: 'Aggregations',
    level: 'Beginner',
    title: 'Total Admissions & Currently Admitted Count',
    problemStatement: 'Return total_admissions (COUNT(*)) and active_inpatients (count where discharge_date IS NULL) from admissions.',
    businessContext: 'Daily bed census snapshot.',
    relevantTables: ['admissions'],
    expectedOutputDescription: '1 row: total_admissions = 20, active_inpatients = 1.',
    starterSql: `-- Count all admissions vs un-discharged admissions\n`,
    hints: ['COUNT(*) - COUNT(discharge_date) or SUM(CASE WHEN discharge_date IS NULL THEN 1 ELSE 0 END).'],
    solutionSql: `SELECT
  COUNT(*) AS total_admissions,
  SUM(CASE WHEN discharge_date IS NULL THEN 1 ELSE 0 END) AS active_inpatients
FROM admissions;`,
    solutionExplanation: 'Counts total admissions and active admissions missing a discharge date.',
    orderMatters: false,
  },

  // MEDIUM (6)
  {
    id: 'hosp-m1',
    moduleId: 'mod-09-strings-dates-cleaning',
    datasetId: 'hospital',
    topicTag: 'Date Functions',
    level: 'Intermediate',
    title: 'Unique Birth Years in Chronological Order',
    problemStatement: 'Show unique birth years (as birth_year) from patients ordered ascending.',
    businessContext: 'Age-cohort distribution planning.',
    relevantTables: ['patients'],
    expectedOutputDescription: 'Distinct 4-digit birth_year values sorted ASC.',
    starterSql: `-- Extract unique birth years using STRFTIME('%Y', birth_date)\n`,
    hints: ["Use SELECT DISTINCT STRFTIME('%Y', birth_date) AS birth_year."],
    solutionSql: `SELECT DISTINCT STRFTIME('%Y', birth_date) AS birth_year
FROM patients
ORDER BY birth_year ASC;`,
    solutionExplanation: 'STRFTIME(\'%Y\', birth_date) extracts the year string and DISTINCT deduplicates.',
    orderMatters: true,
  },
  {
    id: 'hosp-m2',
    moduleId: 'mod-04-aggregations',
    datasetId: 'hospital',
    topicTag: 'GROUP BY + HAVING',
    level: 'Intermediate',
    title: 'First Names Shared by Only One Patient',
    problemStatement: 'Find first_name values in patients that appear only ONCE across the entire table, sorted alphabetically.',
    businessContext: 'Identity disambiguation check.',
    relevantTables: ['patients'],
    expectedOutputDescription: 'Unique first_names sorted ASC.',
    starterSql: `-- Group by first_name and filter HAVING COUNT(*) = 1\n`,
    hints: ['GROUP BY first_name HAVING COUNT(*) = 1.'],
    solutionSql: `SELECT first_name
FROM patients
GROUP BY first_name
HAVING COUNT(*) = 1
ORDER BY first_name ASC;`,
    solutionExplanation: 'Groups identical first names and keeps only singletons.',
    orderMatters: true,
  },
  {
    id: 'hosp-m3',
    moduleId: 'mod-03-null-case',
    datasetId: 'hospital',
    topicTag: 'Conditional Aggregation',
    level: 'Intermediate',
    title: 'Male vs Female Patient Count in One Row',
    problemStatement: 'Show male_count and female_count in a single summary row from patients.',
    businessContext: 'Hospital demographic balance KPI.',
    relevantTables: ['patients'],
    expectedOutputDescription: '1 row with male_count (11) and female_count (7).',
    starterSql: `-- Pivot gender counts into two columns\n`,
    hints: ["Use SUM(CASE WHEN gender = 'M' THEN 1 ELSE 0 END)."],
    solutionSql: `SELECT
  SUM(CASE WHEN gender = 'M' THEN 1 ELSE 0 END) AS male_count,
  SUM(CASE WHEN gender = 'F' THEN 1 ELSE 0 END) AS female_count
FROM patients;`,
    solutionExplanation: 'Conditional aggregation computes both counts in a single scan.',
    orderMatters: false,
  },
  {
    id: 'hosp-m4',
    moduleId: 'mod-04-aggregations',
    datasetId: 'hospital',
    topicTag: 'HAVING',
    level: 'Intermediate',
    title: 'Patients Admitted Multiple Times for Different or Repeat Reasons',
    problemStatement: 'Show patient_id and admission_count for patients who have been admitted more than once, ordered by admission_count DESC, patient_id ASC.',
    businessContext: 'Readmission risk monitoring.',
    relevantTables: ['admissions'],
    expectedOutputDescription: 'Patients with COUNT(*) > 1.',
    starterSql: `-- Group admissions by patient_id\n`,
    hints: ['GROUP BY patient_id HAVING COUNT(*) > 1.'],
    solutionSql: `SELECT
  patient_id,
  COUNT(*) AS admission_count
FROM admissions
GROUP BY patient_id
HAVING COUNT(*) > 1
ORDER BY admission_count DESC, patient_id ASC;`,
    solutionExplanation: 'Identifies repeat inpatient admissions via HAVING COUNT(*) > 1.',
    orderMatters: true,
  },
  {
    id: 'hosp-m5',
    moduleId: 'mod-05-joins',
    datasetId: 'hospital',
    topicTag: 'JOIN + GROUP BY',
    level: 'Intermediate',
    title: 'Admissions Handled per Attending Doctor',
    problemStatement: 'Join doctors and admissions (using LEFT JOIN so any doctor with 0 admissions still appears) to return doctor_id, full_name (first_name || \' \' || last_name), specialty, and admissions_total. Order by admissions_total DESC, doctor_id ASC.',
    businessContext: 'Physician workload balancing across specialties.',
    relevantTables: ['doctors', 'admissions'],
    expectedOutputDescription: 'All 7 doctors with their exact admission counts.',
    starterSql: `-- LEFT JOIN doctors to admissions\n`,
    hints: ['COUNT(a.admission_id) avoids counting NULLs as 1.', 'Group by d.doctor_id, d.first_name, d.last_name, d.specialty.'],
    solutionSql: `SELECT
  d.doctor_id,
  d.first_name || ' ' || d.last_name AS full_name,
  d.specialty,
  COUNT(a.admission_id) AS admissions_total
FROM doctors AS d
LEFT JOIN admissions AS a
  ON d.doctor_id = a.attending_doctor_id
GROUP BY d.doctor_id, d.first_name, d.last_name, d.specialty
ORDER BY admissions_total DESC, d.doctor_id ASC;`,
    solutionExplanation: 'Uses LEFT JOIN and COUNT(a.admission_id) so doctors with zero admissions would report 0.',
    orderMatters: true,
  },
  {
    id: 'hosp-m6',
    moduleId: 'mod-02-filtering-sorting',
    datasetId: 'hospital',
    topicTag: 'Custom Sorting',
    level: 'Intermediate',
    title: 'Allergies Ranked with Penicillin & Morphine Prioritized',
    problemStatement: 'Show distinct non-NULL allergies from patients, ordering \'Penicillin\' first, \'Morphine\' second, and all remaining allergies alphabetically after them.',
    businessContext: 'Pharmacy inventory alert ordering high-risk drug allergies at the top.',
    relevantTables: ['patients'],
    expectedOutputDescription: 'Penicillin, Morphine, then Dust, Latex, Peanuts, Sulfa.',
    starterSql: `-- Use CASE inside ORDER BY\n`,
    hints: [
      "Filter WHERE allergies IS NOT NULL.",
      "ORDER BY CASE WHEN allergies = 'Penicillin' THEN 1 WHEN allergies = 'Morphine' THEN 2 ELSE 3 END, allergies ASC."
    ],
    solutionSql: `SELECT DISTINCT allergies
FROM patients
WHERE allergies IS NOT NULL
ORDER BY
  CASE
    WHEN allergies = 'Penicillin' THEN 1
    WHEN allergies = 'Morphine' THEN 2
    ELSE 3
  END ASC,
  allergies ASC;`,
    solutionExplanation: 'Uses a CASE expression inside ORDER BY to force priority ordering before alphabetical tie-breaking.',
    orderMatters: true,
  },

  // HARD (6)
  {
    id: 'hosp-h1',
    moduleId: 'mod-03-null-case',
    datasetId: 'hospital',
    topicTag: 'BMI & CASE',
    level: 'Advanced',
    title: 'Patient BMI & Obesity Flag',
    problemStatement: 'Calculate BMI = ROUND(weight / POWER(height / 100.0, 2), 1) (or weight / ((height / 100.0) * (height / 100.0))) for every patient, and return patient_id, first_name, bmi, and is_obese (1 if bmi >= 30 else 0). Order by bmi DESC, patient_id ASC.',
    businessContext: 'Preventive cardiology risk screening.',
    relevantTables: ['patients'],
    expectedOutputDescription: '18 patients with patient_id, first_name, bmi, is_obese ordered by bmi DESC.',
    starterSql: `-- Remember height is in cm, so convert to meters (height / 100.0)\n`,
    hints: [
      'SQLite supports (height / 100.0) * (height / 100.0) universally without math extension flags.',
      'Use CASE WHEN ... >= 30 THEN 1 ELSE 0 END AS is_obese.'
    ],
    solutionSql: `SELECT
  patient_id,
  first_name,
  ROUND(weight / ((height / 100.0) * (height / 100.0)), 1) AS bmi,
  CASE
    WHEN weight / ((height / 100.0) * (height / 100.0)) >= 30 THEN 1
    ELSE 0
  END AS is_obese
FROM patients
ORDER BY bmi DESC, patient_id ASC;`,
    solutionExplanation: 'Converts centimeters to meters using 100.0 to avoid integer division and evaluates BMI classification.',
    orderMatters: true,
  },
  {
    id: 'hosp-h2',
    moduleId: 'mod-04-aggregations',
    datasetId: 'hospital',
    topicTag: 'Weight Grouping',
    level: 'Advanced',
    title: 'Patient Count by 10 kg Weight Buckets',
    problemStatement: 'Group patients into 10 kg weight_group buckets (e.g., 84 -> 80, 96 -> 90, using CAST(weight / 10 AS INTEGER) * 10), returning weight_group and patient_count. Order by weight_group DESC.',
    businessContext: 'Histogram distribution of patient body weights.',
    relevantTables: ['patients'],
    expectedOutputDescription: 'Weight buckets (110, 100, 90, ..., 20) with counts sorted DESC.',
    starterSql: `-- Bucket weight into 10s using integer division (weight / 10) * 10\n`,
    hints: ['In SQLite, (weight / 10) * 10 floors weight to the nearest 10 when weight is INTEGER.'],
    solutionSql: `SELECT
  (weight / 10) * 10 AS weight_group,
  COUNT(*) AS patient_count
FROM patients
GROUP BY (weight / 10) * 10
ORDER BY weight_group DESC;`,
    solutionExplanation: 'Leverages integer division truncation cleanly to form uniform histogram bins.',
    orderMatters: true,
  },
  {
    id: 'hosp-h3',
    moduleId: 'mod-05-joins',
    datasetId: 'hospital',
    topicTag: 'Multi-Table Join',
    level: 'Advanced',
    title: 'Cardiology Patients Over Age 55 (Born Before 1970)',
    problemStatement: 'Join patients, admissions, and doctors to show patient_id, patient_name (p.first_name || \' \' || p.last_name), doctor_name (d.first_name || \' \' || d.last_name), and diagnosis for admissions attended by a Cardiologist where the patient was born before \'1970-01-01\'. Order by patient_id ASC, admission_id ASC.',
    businessContext: 'Senior cardiac patient follow-up roster.',
    relevantTables: ['patients', 'admissions', 'doctors'],
    expectedOutputDescription: 'Matching admissions attended by Cardiologists for patients born before 1970.',
    starterSql: `-- Join admissions -> patients and admissions -> doctors\n`,
    hints: ["Filter d.specialty = 'Cardiologist' AND p.birth_date < '1970-01-01'."],
    solutionSql: `SELECT
  p.patient_id,
  p.first_name || ' ' || p.last_name AS patient_name,
  d.first_name || ' ' || d.last_name AS doctor_name,
  a.diagnosis
FROM admissions AS a
INNER JOIN patients AS p ON a.patient_id = p.patient_id
INNER JOIN doctors AS d ON a.attending_doctor_id = d.doctor_id
WHERE d.specialty = 'Cardiologist'
  AND p.birth_date < '1970-01-01'
ORDER BY p.patient_id ASC, a.admission_id ASC;`,
    solutionExplanation: 'Connects fact table admissions to both patient and doctor dimension tables.',
    orderMatters: true,
  },
  {
    id: 'hosp-h4',
    moduleId: 'mod-08-window-functions',
    datasetId: 'hospital',
    topicTag: 'Window LAG',
    level: 'Advanced',
    title: 'Days Between Repeat Patient Admissions (Readmission Gap)',
    problemStatement: 'For patients admitted more than once, use LAG(admission_date) partitioned by patient_id ordered by admission_date ASC to return patient_id, admission_id, admission_date, prev_admission_date, and days_between (CAST(JULIANDAY(admission_date) - JULIANDAY(prev_admission_date) AS INTEGER)) ONLY for repeat admissions where prev_admission_date IS NOT NULL. Order by patient_id ASC, admission_date ASC.',
    businessContext: '30-day and 90-day hospital readmission quality metric.',
    relevantTables: ['admissions'],
    expectedOutputDescription: '5 repeat admission rows showing exact days elapsed since prior admission.',
    starterSql: `-- Use CTE + LAG(admission_date) OVER (PARTITION BY patient_id ORDER BY admission_date)\n`,
    hints: [
      'Wrap LAG(admission_date) inside a CTE.',
      'Filter WHERE prev_admission_date IS NOT NULL and compute JULIANDAY difference.'
    ],
    solutionSql: `WITH adm_seq AS (
  SELECT
    patient_id,
    admission_id,
    admission_date,
    LAG(admission_date) OVER (
      PARTITION BY patient_id
      ORDER BY admission_date ASC, admission_id ASC
    ) AS prev_admission_date
  FROM admissions
)
SELECT
  patient_id,
  admission_id,
  admission_date,
  prev_admission_date,
  CAST(JULIANDAY(admission_date) - JULIANDAY(prev_admission_date) AS INTEGER) AS days_between
FROM adm_seq
WHERE prev_admission_date IS NOT NULL
ORDER BY patient_id ASC, admission_date ASC;`,
    solutionExplanation: 'Tracks readmission intervals per patient cleanly without self-joins.',
    orderMatters: true,
  },
  {
    id: 'hosp-h5',
    moduleId: 'mod-07-ctes-views',
    datasetId: 'hospital',
    topicTag: 'CTEs + Window',
    level: 'Advanced',
    title: 'Province Share of Total Patient Population (%)',
    problemStatement: 'Join province_names and patients to return province_name, patient_count, and pct_of_total (ROUND(patient_count * 100.0 / SUM(patient_count) OVER (), 1)). Order by patient_count DESC, province_name ASC.',
    businessContext: 'Regional healthcare demand allocation report.',
    relevantTables: ['province_names', 'patients'],
    expectedOutputDescription: '5 provinces summing to 100% of 18 patients.',
    starterSql: `-- Combine GROUP BY with SUM(...) OVER () window denominator\n`,
    hints: ['In SQL, COUNT(*) * 100.0 / SUM(COUNT(*)) OVER () works after GROUP BY, or wrap counts in a CTE first!'],
    solutionSql: `WITH prov_counts AS (
  SELECT
    pn.province_name,
    COUNT(p.patient_id) AS patient_count
  FROM province_names AS pn
  LEFT JOIN patients AS p ON pn.province_id = p.province_id
  GROUP BY pn.province_id, pn.province_name
)
SELECT
  province_name,
  patient_count,
  ROUND(patient_count * 100.0 / SUM(patient_count) OVER (), 1) AS pct_of_total
FROM prov_counts
ORDER BY patient_count DESC, province_name ASC;`,
    solutionExplanation: 'Uses a CTE for clean per-province counts and SUM() OVER () for the grand-total denominator.',
    orderMatters: true,
  },
  {
    id: 'hosp-h6',
    moduleId: 'mod-08-window-functions',
    datasetId: 'hospital',
    topicTag: 'Top-N + Dates',
    level: 'Advanced',
    title: 'Longest Inpatient Stay per Specialty',
    problemStatement: 'For discharged admissions (discharge_date IS NOT NULL), compute stay_days = CAST(JULIANDAY(discharge_date) - JULIANDAY(admission_date) AS INTEGER), then rank within each doctor specialty using DENSE_RANK() OVER (PARTITION BY specialty ORDER BY stay_days DESC) and return specialty, doctor_name, diagnosis, and stay_days for rank 1 stays. Order by stay_days DESC, specialty ASC.',
    businessContext: 'Clinical length-of-stay outlier review by specialty.',
    relevantTables: ['admissions', 'doctors'],
    expectedOutputDescription: 'Top length-of-stay case(s) per medical specialty.',
    starterSql: `-- Compute stay_days and DENSE_RANK() inside a CTE\n`,
    hints: [
      'Filter WHERE a.discharge_date IS NOT NULL.',
      'Partition DENSE_RANK() by d.specialty ORDER BY stay_days DESC.'
    ],
    solutionSql: `WITH stays AS (
  SELECT
    d.specialty,
    d.first_name || ' ' || d.last_name AS doctor_name,
    a.diagnosis,
    CAST(JULIANDAY(a.discharge_date) - JULIANDAY(a.admission_date) AS INTEGER) AS stay_days
  FROM admissions AS a
  INNER JOIN doctors AS d ON a.attending_doctor_id = d.doctor_id
  WHERE a.discharge_date IS NOT NULL
),
ranked AS (
  SELECT
    *,
    DENSE_RANK() OVER (PARTITION BY specialty ORDER BY stay_days DESC) AS rnk
  FROM stays
)
SELECT specialty, doctor_name, diagnosis, stay_days
FROM ranked
WHERE rnk = 1
ORDER BY stay_days DESC, specialty ASC;`,
    solutionExplanation: 'Calculates exact inpatient duration via JULIANDAY and extracts the longest stay per specialty.',
    orderMatters: true,
  },
];
