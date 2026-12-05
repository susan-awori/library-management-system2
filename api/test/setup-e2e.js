if (process.env.TEST_DATABASE_URL) {
  const testDatabaseUrl = new URL(process.env.TEST_DATABASE_URL);
  const databaseName = decodeURIComponent(testDatabaseUrl.pathname).toLowerCase();
  if (!databaseName.includes('test') && !databaseName.includes('e2e')) {
    throw new Error('TEST_DATABASE_URL must point to a dedicated database with "test" or "e2e" in its name');
  }
  if (process.env.DATABASE_URL && process.env.DATABASE_URL === process.env.TEST_DATABASE_URL) {
    throw new Error('TEST_DATABASE_URL must be separate from DATABASE_URL');
  }
  process.env.DATABASE_URL = process.env.TEST_DATABASE_URL;
} else {
  console.warn('TEST_DATABASE_URL is not set; database-backed e2e tests will be skipped.');
}

process.env.JWT_SECRET = 'phase-seven-e2e-secret';
