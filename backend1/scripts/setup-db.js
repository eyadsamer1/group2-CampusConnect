// Convenience script: runs campusconnect_schema.sql against whatever
// database the current .env points at. Equivalent to piping the file into
// psql yourself — this just saves you a command.
//
// Usage: npm run db:setup   (make sure .env exists and the target database
// already exists — this script creates tables inside it, not the database
// itself; create the database first with `createdb campusconnect` or via
// pgAdmin, same as Milestone 1).

require("dotenv").config();
const fs = require("fs");
const path = require("path");
const { Pool } = require("pg");

async function main() {
  const sqlPath = path.join(__dirname, "..", "campusconnect_schema.sql");
  const sql = fs.readFileSync(sqlPath, "utf8");

  const pool = process.env.DATABASE_URL
    ? new Pool({ connectionString: process.env.DATABASE_URL })
    : new Pool({
        host: process.env.PGHOST,
        port: process.env.PGPORT ? Number(process.env.PGPORT) : 5432,
        database: process.env.PGDATABASE,
        user: process.env.PGUSER,
        password: process.env.PGPASSWORD,
      });

  console.log("Running campusconnect_schema.sql against the configured database...");
  await pool.query(sql);
  console.log("Done. Tables created and seeded.");
  await pool.end();
}

main().catch((err) => {
  console.error("Failed to set up the database:", err.message);
  process.exit(1);
});
