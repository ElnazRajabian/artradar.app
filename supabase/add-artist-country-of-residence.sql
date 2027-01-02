-- Art Radar — optional country of residence for artist profiles
-- Safe to re-run. Adds a nullable column only; existing artists stay unchanged.

BEGIN;

ALTER TABLE artists
  ADD COLUMN IF NOT EXISTS country_of_residence text;

COMMENT ON COLUMN artists.country_of_residence IS
  'Country the artist currently lives in. Null for profiles created before this field existed.';

COMMIT;
