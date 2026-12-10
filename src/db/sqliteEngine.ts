import initSqlJs, { Database, SqlJsStatic, SqlValue } from 'sql.js';
import { SCHEMA_SQL, SEED_SQL } from './dataset';
import { HOSPITAL_SCHEMA_SQL, HOSPITAL_SEED_SQL } from './hospitalDataset';

export type DatasetId = 'ecommerce' | 'hospital';

let sqlJsPromise: Promise<SqlJsStatic> | null = null;

export interface QueryResultTable {
  columns: string[];
  values: SqlValue[][];
}

export interface ExecutionOutput {
  results: QueryResultTable[];
  error: string | null;
  executionTimeMs: number;
  rowsModified: number;
}

export interface TableColumnMeta {
  cid: number;
  name: string;
  type: string;
  notnull: boolean;
  dflt_value: SqlValue;
  pk: boolean;
}

export interface TableSchemaMeta {
  name: string;
  type: 'table' | 'view';
  columns: TableColumnMeta[];
  rowCount: number;
}

export interface ValidationResult {
  passed: boolean;
  feedback: string;
  userResult?: QueryResultTable;
  expectedResult?: QueryResultTable;
  error?: string;
}

export async function getSqlJs(): Promise<SqlJsStatic> {
  if (!sqlJsPromise) {
    sqlJsPromise = initSqlJs({
      locateFile: () => '/sql-wasm.wasm',
    });
  }
  return sqlJsPromise;
}

export async function createSeededDatabase(datasetId: DatasetId = 'ecommerce'): Promise<Database> {
  const SQL = await getSqlJs();
  const db = new SQL.Database();
  if (datasetId === 'hospital') {
    db.run(HOSPITAL_SCHEMA_SQL);
    db.run(HOSPITAL_SEED_SQL);
  } else {
    db.run(SCHEMA_SQL);
    db.run(SEED_SQL);
  }
  return db;
}

export function executeSql(db: Database, sql: string): ExecutionOutput {
  const trimmed = sql.trim();
  if (!trimmed) {
    return {
      results: [],
      error: 'Please enter a SQL query before running.',
      executionTimeMs: 0,
      rowsModified: 0,
    };
  }

  const start = performance.now();
  try {
    const rawResults = db.exec(trimmed);
    const executionTimeMs = Math.round((performance.now() - start) * 100) / 100;
    const rowsModified = db.getRowsModified();
    return {
      results: rawResults.map((r) => ({
        columns: r.columns,
        values: r.values,
      })),
      error: null,
      executionTimeMs,
      rowsModified,
    };
  } catch (err) {
    const executionTimeMs = Math.round((performance.now() - start) * 100) / 100;
    return {
      results: [],
      error: err instanceof Error ? err.message : String(err),
      executionTimeMs,
      rowsModified: 0,
    };
  }
}

export function inspectDatabaseSchema(db: Database): TableSchemaMeta[] {
  const tablesRes = db.exec(
    `SELECT name, type FROM sqlite_master WHERE type IN ('table', 'view') AND name NOT LIKE 'sqlite_%' ORDER BY type DESC, name ASC;`
  );
  if (!tablesRes.length) return [];

  const metas: TableSchemaMeta[] = [];
  for (const row of tablesRes[0].values) {
    const name = String(row[0]);
    const type = String(row[1]) as 'table' | 'view';
    const colRes = db.exec(`PRAGMA table_info("${name.replace(/"/g, '""')}");`);
    const columns: TableColumnMeta[] = colRes.length
      ? colRes[0].values.map((c) => ({
          cid: Number(c[0]),
          name: String(c[1]),
          type: String(c[2] || 'TEXT'),
          notnull: Number(c[3]) === 1,
          dflt_value: c[4],
          pk: Number(c[5]) > 0,
        }))
      : [];

    let rowCount = 0;
    try {
      const countRes = db.exec(`SELECT COUNT(*) FROM "${name.replace(/"/g, '""')}";`);
      if (countRes.length && countRes[0].values.length) {
        rowCount = Number(countRes[0].values[0][0]);
      }
    } catch {
      rowCount = 0;
    }

    metas.push({ name, type, columns, rowCount });
  }

  return metas;
}

function normalizeCell(val: SqlValue): string {
  if (val === null || val === undefined) return '__NULL__';
  if (typeof val === 'number') {
    if (!Number.isFinite(val)) return String(val);
    return Number(val.toFixed(4)).toString();
  }
  if (val instanceof Uint8Array) {
    return `[BLOB:${val.length}]`;
  }
  const str = String(val).trim();
  const num = Number(str);
  if (str !== '' && !Number.isNaN(num) && /^-?\d+(\.\d+)?$/.test(str)) {
    return Number(num.toFixed(4)).toString();
  }
  return str;
}

function normalizeRow(row: SqlValue[]): string[] {
  return row.map(normalizeCell);
}

function rowsEqual(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    const numA = Number(a[i]);
    const numB = Number(b[i]);
    if (
      a[i] !== '__NULL__' &&
      b[i] !== '__NULL__' &&
      !Number.isNaN(numA) &&
      !Number.isNaN(numB)
    ) {
      if (Math.abs(numA - numB) > 0.011) return false;
    } else if (a[i] !== b[i]) {
      return false;
    }
  }
  return true;
}

export async function getExpectedPreview(
  solutionSql: string,
  datasetId: DatasetId = 'ecommerce'
): Promise<{ columns: string[]; sampleRows: SqlValue[][]; totalRows: number } | null> {
  let db: Database | null = null;
  try {
    db = await createSeededDatabase(datasetId);
    const exec = executeSql(db, solutionSql);
    if (exec.error || exec.results.length === 0) return null;
    const table = exec.results[exec.results.length - 1];
    return {
      columns: table.columns,
      sampleRows: table.values.slice(0, 3),
      totalRows: table.values.length,
    };
  } finally {
    db?.close();
  }
}

export async function validateExerciseQuery(
  userSql: string,
  solutionSql: string,
  options: { orderMatters?: boolean; ignoreColumnNames?: boolean; datasetId?: DatasetId } = {}
): Promise<ValidationResult> {
  const trimmed = userSql.trim();
  if (!trimmed) {
    return { passed: false, feedback: 'Write a SQL query before validating.' };
  }

  let userDb: Database | null = null;
  let solDb: Database | null = null;
  const ds = options.datasetId ?? 'ecommerce';

  try {
    userDb = await createSeededDatabase(ds);
    solDb = await createSeededDatabase(ds);

    const userExec = executeSql(userDb, trimmed);
    if (userExec.error) {
      return {
        passed: false,
        feedback: `SQL Error: ${userExec.error}`,
        error: userExec.error,
      };
    }

    const solExec = executeSql(solDb, solutionSql);
    if (solExec.error) {
      return {
        passed: false,
        feedback: `Reference query failed internally: ${solExec.error}`,
        error: solExec.error,
      };
    }

    if (userExec.results.length === 0) {
      return {
        passed: false,
        feedback:
          'Your query ran without returning a result table. Make sure your final statement is a SELECT query.',
      };
    }

    const userTable = userExec.results[userExec.results.length - 1];
    const expectedTable = solExec.results[solExec.results.length - 1];

    if (userTable.columns.length !== expectedTable.columns.length) {
      return {
        passed: false,
        feedback: `Column count mismatch: expected ${expectedTable.columns.length} column(s) (${expectedTable.columns.join(', ')}), but your query returned ${userTable.columns.length} column(s) (${userTable.columns.join(', ')}).`,
        userResult: userTable,
        expectedResult: expectedTable,
      };
    }

    if (userTable.values.length !== expectedTable.values.length) {
      return {
        passed: false,
        feedback: `Row count mismatch: expected ${expectedTable.values.length} row(s), but your query returned ${userTable.values.length} row(s). Check your WHERE, JOIN, or GROUP BY logic.`,
        userResult: userTable,
        expectedResult: expectedTable,
      };
    }

    const userRows = userTable.values.map(normalizeRow);
    const expectedRows = expectedTable.values.map(normalizeRow);

    if (options.orderMatters) {
      for (let i = 0; i < expectedRows.length; i++) {
        if (!rowsEqual(userRows[i], expectedRows[i])) {
          return {
            passed: false,
            feedback: `Row #${i + 1} differs from the expected ordered output. Check your ORDER BY, ranking, or filtering logic.`,
            userResult: userTable,
            expectedResult: expectedTable,
          };
        }
      }
    } else {
      const sortFn = (r1: string[], r2: string[]) =>
        r1.join('\u0001').localeCompare(r2.join('\u0001'));
      const sortedUser = [...userRows].sort(sortFn);
      const sortedExpected = [...expectedRows].sort(sortFn);
      for (let i = 0; i < sortedExpected.length; i++) {
        if (!rowsEqual(sortedUser[i], sortedExpected[i])) {
          return {
            passed: false,
            feedback: `Values do not match the expected dataset (difference found around row ${i + 1}). Inspect your aggregations, filters, or join conditions.`,
            userResult: userTable,
            expectedResult: expectedTable,
          };
        }
      }
    }

    // Flexible column name check: warn only if strict, otherwise accept different valid aliases
    const colMismatch =
      !options.ignoreColumnNames &&
      userTable.columns.some(
        (col, idx) => col.toLowerCase() !== expectedTable.columns[idx].toLowerCase()
      );

    return {
      passed: true,
      feedback: colMismatch
        ? `Passed! Your result set matches all ${expectedTable.values.length} row(s) and values (note: expected column names were ${expectedTable.columns.join(', ')}).`
        : `Correct! Returned exact matching output (${expectedTable.values.length} row${expectedTable.values.length === 1 ? '' : 's'}).`,
      userResult: userTable,
      expectedResult: expectedTable,
    };
  } finally {
    userDb?.close();
    solDb?.close();
  }
}
