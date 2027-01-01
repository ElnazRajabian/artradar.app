-- Art Radar — optional artwork style for the taste quiz
-- Safe to re-run. Do NOT apply to the live database until the owner reviews this PR.
-- The app works without this column: it maps the existing `medium` field instead.

BEGIN;

ALTER TABLE artist_artworks
  ADD COLUMN IF NOT EXISTS style text;

COMMENT ON COLUMN artist_artworks.style IS
  'Optional taste style: painting, photography, sculpture, installation, video, mixed.';

COMMIT;
