DROP INDEX IF EXISTS "WaitlistEntry_userId_bookId_key";

CREATE UNIQUE INDEX "WaitlistEntry_active_userId_bookId_key"
ON "WaitlistEntry"("userId", "bookId")
WHERE "status" IN ('WAITING', 'NOTIFIED');

CREATE INDEX "WaitlistEntry_userId_bookId_status_idx"
ON "WaitlistEntry"("userId", "bookId", "status");
