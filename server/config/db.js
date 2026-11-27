const { Pool } = require("pg");

const poolConfig = {};

if (process.env.DATABASE_URL) {
  // Support Neon Cloud PostgreSQL via unified connection string
  poolConfig.connectionString = process.env.DATABASE_URL;

  // Neon requires SSL. Neon's certificates are signed by globally trusted CAs.
  // Validate SSL certificates securely (rejectUnauthorized: true) by default.
  if (process.env.DB_SSL === "false") {
    poolConfig.ssl = false;
  } else {
    poolConfig.ssl = {
      rejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED !== "false",
    };
  }
} else {
  // Local development fallback using discrete environment variables
  poolConfig.host = process.env.DB_HOST || "localhost";
  poolConfig.port = Number(process.env.DB_PORT) || 5432;
  poolConfig.database = process.env.DB_NAME || "careercraft_pk";
  poolConfig.user = process.env.DB_USER || "postgres";
  poolConfig.password = process.env.DB_PASSWORD;

  // Only configure SSL if explicitly enabled for discrete parameters
  if (process.env.DB_SSL === "true") {
    poolConfig.ssl = {
      rejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED !== "false",
    };
  }
}

const pool = new Pool(poolConfig);

module.exports = pool;
