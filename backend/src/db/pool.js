// Single shared PostgreSQL connection pool for the whole app.
// Every query goes through here so it's the one place that would need to
// change if the DB driver or connection strategy ever changes.

const { Pool } = require("pg");

// If DATABASE_URL is set, it takes priority (common for hosted Postgres).
// Otherwise we fall back to the discrete PGHOST/PGPORT/etc vars, which `pg`
// also reads from process.env automatically — passing them explicitly here
// just makes the source of truth visible in one place.
const pool = process.env.DATABASE_URL
  ? new Pool({ connectionString: process.env.DATABASE_URL })
  : new Pool({
      host: process.env.PGHOST,
      port: process.env.PGPORT ? Number(process.env.PGPORT) : 5432,
      database: process.env.PGDATABASE,
      user: process.env.PGUSER,
      password: process.env.PGPASSWORD,
    });

pool.on("error", (err) => {
  // A background/idle client error should not crash the whole process.
  console.error("Unexpected error on idle PostgreSQL client", err);
});

module.exports = {
  query: (text, params) => pool.query(text, params),
  getClient: () => pool.connect(),
  pool,
};
