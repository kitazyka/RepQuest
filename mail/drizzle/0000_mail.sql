CREATE TABLE boxes (
  id TEXT PRIMARY KEY NOT NULL,
  payload TEXT NOT NULL CHECK(length(payload) <= 24576),
  revision INTEGER NOT NULL,
  updated INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX boxes_age ON boxes(updated);
