interface PostgresError {
  code?: string;
  message?: string;
  details?: string;
}

/**
 * Map a Postgres write failure to a clean, actionable message + HTTP status.
 *
 * Raw driver errors leak schema internals and read as opaque 500s. Crucially,
 * "undefined table/column" almost always means the database is behind on
 * migrations, so we say that explicitly instead of dumping the SQL error.
 */
export function describeWriteError(
  error: PostgresError | null | undefined,
  entity = "record",
): { message: string; status: number } {
  const raw = error?.message ?? "";
  const code = error?.code ?? "";

  // 42P01 undefined_table / 42703 undefined_column -> schema is out of date
  if (code === "42P01" || /relation ".*" does not exist/i.test(raw)) {
    return {
      message: `This feature's database table is missing. The database is behind on migrations — run the latest Supabase migrations, then try again.`,
      status: 503,
    };
  }
  if (code === "42703" || /column ".*" does not exist/i.test(raw)) {
    return {
      message: `A required database column is missing. The database is behind on migrations — run the latest Supabase migrations, then try again.`,
      status: 503,
    };
  }

  // 23514 check_violation / 23502 not-null / 23503 FK / 23505 unique
  if (code === "23514" || /violates check constraint/i.test(raw)) {
    return { message: `That ${entity} has a value the database rejected. If this persists, the database may be behind on migrations.`, status: 400 };
  }
  if (code === "23502" || /violates not-null constraint/i.test(raw)) {
    return { message: `This ${entity} is missing a required value.`, status: 400 };
  }
  if (code === "23505" || /duplicate key value/i.test(raw)) {
    return { message: `A ${entity} with those details already exists.`, status: 409 };
  }
  if (code === "23503" || /violates foreign key constraint/i.test(raw)) {
    return { message: `That ${entity} references something that no longer exists.`, status: 409 };
  }

  return { message: `Unable to save this ${entity}. Please try again.`, status: 500 };
}
