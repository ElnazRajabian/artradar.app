-- Art Radar — optional artwork price and currency
-- Safe to re-run. Adds nullable columns only; existing artworks stay unchanged.

BEGIN;

ALTER TABLE artist_artworks
  ADD COLUMN IF NOT EXISTS price numeric(12, 2);

ALTER TABLE artist_artworks
  ADD COLUMN IF NOT EXISTS price_currency text;

COMMENT ON COLUMN artist_artworks.price IS
  'Optional artwork price. Null means no price is shown publicly.';

COMMENT ON COLUMN artist_artworks.price_currency IS
  'Currency for price: AED or USD. Null when no price is stored.';

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'artist_artworks_price_nonnegative'
      AND conrelid = 'public.artist_artworks'::regclass
  ) THEN
    ALTER TABLE artist_artworks
      ADD CONSTRAINT artist_artworks_price_nonnegative
      CHECK (price IS NULL OR price >= 0);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'artist_artworks_price_currency_check'
      AND conrelid = 'public.artist_artworks'::regclass
  ) THEN
    ALTER TABLE artist_artworks
      ADD CONSTRAINT artist_artworks_price_currency_check
      CHECK (price_currency IS NULL OR price_currency IN ('AED', 'USD'));
  END IF;
END $$;

COMMIT;
