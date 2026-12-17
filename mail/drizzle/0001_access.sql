ALTER TABLE boxes ADD COLUMN writer TEXT;
--> statement-breakpoint
CREATE TABLE invites (
  digest TEXT NOT NULL PRIMARY KEY,
  owner INTEGER NOT NULL DEFAULT 0,
  expires INTEGER NOT NULL,
  device TEXT UNIQUE
);
--> statement-breakpoint
CREATE TABLE daily (
  day INTEGER NOT NULL PRIMARY KEY,
  requests INTEGER NOT NULL
);
