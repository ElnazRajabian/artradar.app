-- Art Radar — artist self-registration
-- Run this in the Supabase SQL Editor after the existing schema is in place.
-- Safe to re-run.

-- ---------------------------------------------------------------------------
-- Columns on the existing artists table
-- Existing rows stay publicly visible (approval_status defaults to approved).
-- Self-submitted profiles are inserted as pending and stay hidden until approved.
-- ---------------------------------------------------------------------------

ALTER TABLE artists
  ADD COLUMN IF NOT EXISTS user_id uuid UNIQUE REFERENCES auth.users(id) ON DELETE SET NULL;

ALTER TABLE artists
  ADD COLUMN IF NOT EXISTS approval_status text NOT NULL DEFAULT 'approved';

ALTER TABLE artists
  DROP CONSTRAINT IF EXISTS artists_approval_status_check;

ALTER TABLE artists
  ADD CONSTRAINT artists_approval_status_check
  CHECK (approval_status IN ('pending', 'approved', 'rejected'));

UPDATE artists
SET approval_status = 'approved'
WHERE approval_status IS NULL;

CREATE INDEX IF NOT EXISTS idx_artists_approval_status ON artists (approval_status);
CREATE INDEX IF NOT EXISTS idx_artists_user_id ON artists (user_id);

-- ---------------------------------------------------------------------------
-- Prevent artists from approving themselves or changing admin-only fields
-- ---------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.protect_artist_admin_fields()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Service role (auth.uid() is null) and super admins keep the values they set.
  IF auth.uid() IS NULL OR public.is_super_admin() THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'INSERT' THEN
    NEW.approval_status := 'pending';
    NEW.is_verified := false;
    NEW.pro_subscription_active := false;
    NEW.pro_ends_at := NULL;
    NEW.stripe_customer_id := NULL;
    NEW.user_id := auth.uid();
    RETURN NEW;
  END IF;

  NEW.approval_status := OLD.approval_status;
  NEW.is_verified := OLD.is_verified;
  NEW.pro_subscription_active := OLD.pro_subscription_active;
  NEW.pro_ends_at := OLD.pro_ends_at;
  NEW.stripe_customer_id := OLD.stripe_customer_id;
  NEW.user_id := OLD.user_id;
  NEW.slug := OLD.slug;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_artist_admin_fields ON artists;
CREATE TRIGGER trg_protect_artist_admin_fields
  BEFORE INSERT OR UPDATE ON artists
  FOR EACH ROW
  EXECUTE PROCEDURE public.protect_artist_admin_fields();

-- Super-admin inserts from the existing admin panel should stay approved.
-- The trigger above forces pending for non-admin inserts. Super admins skip it.

-- ---------------------------------------------------------------------------
-- Row Level Security
-- Public pages currently read with the service role, so the app also filters
-- approval_status = approved. These policies protect anon/authenticated access.
-- ---------------------------------------------------------------------------

DROP POLICY IF EXISTS "Public can read artists" ON artists;
DROP POLICY IF EXISTS "Public can read approved artists" ON artists;
CREATE POLICY "Public can read approved artists"
  ON artists FOR SELECT
  USING (
    approval_status = 'approved'
    OR user_id = auth.uid()
    OR public.is_super_admin()
  );

DROP POLICY IF EXISTS "Artists can insert own pending profile" ON artists;
CREATE POLICY "Artists can insert own pending profile"
  ON artists FOR INSERT
  WITH CHECK (
    user_id = auth.uid()
    AND approval_status = 'pending'
  );

DROP POLICY IF EXISTS "Artists can manage own profile" ON artists;
DROP POLICY IF EXISTS "Artists can update own profile" ON artists;
CREATE POLICY "Artists can update own profile"
  ON artists FOR UPDATE
  USING (
    user_id = auth.uid()
    OR auth.uid() IN (
      SELECT id FROM admin_profiles WHERE artist_id = artists.id
    )
  )
  WITH CHECK (
    user_id = auth.uid()
    OR auth.uid() IN (
      SELECT id FROM admin_profiles WHERE artist_id = artists.id
    )
  );

-- Artists need to read their own admin_profiles row (already covered by
-- "Users can read own admin profile"). Allow a signed-in artist to insert
-- their own artist role row if the signup API is not used.
DROP POLICY IF EXISTS "Artists can insert own artist role" ON admin_profiles;
CREATE POLICY "Artists can insert own artist role"
  ON admin_profiles FOR INSERT
  WITH CHECK (
    auth.uid() = id
    AND role = 'artist'
  );

-- ---------------------------------------------------------------------------
-- Storage: artists may upload images into artist-images/artist/<their-id>/
-- ---------------------------------------------------------------------------

DROP POLICY IF EXISTS "Artists upload own images" ON storage.objects;
CREATE POLICY "Artists upload own images"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'artist-images'
    AND (storage.foldername(name))[1] = 'artist'
    AND EXISTS (
      SELECT 1 FROM public.artists
      WHERE user_id = auth.uid()
        AND id::text = (storage.foldername(name))[2]
    )
  );

DROP POLICY IF EXISTS "Artists update own images" ON storage.objects;
CREATE POLICY "Artists update own images"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'artist-images'
    AND (storage.foldername(name))[1] = 'artist'
    AND EXISTS (
      SELECT 1 FROM public.artists
      WHERE user_id = auth.uid()
        AND id::text = (storage.foldername(name))[2]
    )
  );
