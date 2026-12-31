-- Art Radar — artist self-registration
-- Run this in the Supabase SQL Editor after the existing schema is in place.
-- Safe to re-run.

BEGIN;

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
  TO authenticated
  WITH CHECK (
    user_id = auth.uid()
    AND approval_status = 'pending'
  );

DROP POLICY IF EXISTS "Artists can manage own profile" ON artists;
DROP POLICY IF EXISTS "Artists can update own profile" ON artists;
CREATE POLICY "Artists can update own profile"
  ON artists FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Existing artist-admin accounts created before self-registration may have
-- admin_profiles.artist_id set and artists.user_id still null. Keep that path
-- only for rows a super admin assigned; clients can no longer insert those rows.
DROP POLICY IF EXISTS "Assigned artist admins can update linked profile" ON artists;
CREATE POLICY "Assigned artist admins can update linked profile"
  ON artists FOR UPDATE
  TO authenticated
  USING (
    user_id IS NULL
    AND EXISTS (
      SELECT 1 FROM admin_profiles
      WHERE admin_profiles.id = auth.uid()
        AND admin_profiles.role = 'artist'
        AND admin_profiles.artist_id = artists.id
    )
  )
  WITH CHECK (
    user_id IS NULL
    AND EXISTS (
      SELECT 1 FROM admin_profiles
      WHERE admin_profiles.id = auth.uid()
        AND admin_profiles.role = 'artist'
        AND admin_profiles.artist_id = artists.id
    )
  );

-- Registration creates the artist admin_profiles row with the service role.
-- Do not allow clients to insert their own admin_profiles row: a signed-in user
-- could otherwise set an arbitrary artist_id and edit someone else's profile.
DROP POLICY IF EXISTS "Artists can insert own artist role" ON admin_profiles;

-- ---------------------------------------------------------------------------
-- Storage: artists may upload images into artist-images/artist/<their-id>/
-- ---------------------------------------------------------------------------

DROP POLICY IF EXISTS "Artists upload own images" ON storage.objects;
CREATE POLICY "Artists upload own images"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'artist-images'
    AND (storage.foldername(storage.objects.name))[1] = 'artist'
    AND EXISTS (
      SELECT 1 FROM public.artists
      WHERE user_id = auth.uid()
        AND id::text = (storage.foldername(storage.objects.name))[2]
    )
  );

DROP POLICY IF EXISTS "Artists update own images" ON storage.objects;
CREATE POLICY "Artists update own images"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'artist-images'
    AND (storage.foldername(storage.objects.name))[1] = 'artist'
    AND EXISTS (
      SELECT 1 FROM public.artists
      WHERE user_id = auth.uid()
        AND id::text = (storage.foldername(storage.objects.name))[2]
    )
  );

-- ---------------------------------------------------------------------------
-- Artworks / portfolio
-- Self-submitted artists must keep at least 5 artworks.
-- Images live in artist-images/artist-artworks/<artist-id>/
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS artist_artworks (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  artist_id uuid NOT NULL REFERENCES artists(id) ON DELETE CASCADE,
  title text NOT NULL,
  year int,
  medium text,
  dimensions text,
  image_url text NOT NULL,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_artist_artworks_artist_id ON artist_artworks (artist_id);
CREATE INDEX IF NOT EXISTS idx_artist_artworks_sort ON artist_artworks (artist_id, sort_order);

ALTER TABLE artist_artworks ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can read artworks of approved artists" ON artist_artworks;
CREATE POLICY "Public can read artworks of approved artists"
  ON artist_artworks FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM artists
      WHERE artists.id = artist_artworks.artist_id
        AND (
          artists.approval_status = 'approved'
          OR artists.user_id = auth.uid()
          OR public.is_super_admin()
        )
    )
  );

DROP POLICY IF EXISTS "Artists insert own artworks" ON artist_artworks;
CREATE POLICY "Artists insert own artworks"
  ON artist_artworks FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM artists
      WHERE artists.id = artist_artworks.artist_id
        AND artists.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Artists update own artworks" ON artist_artworks;
CREATE POLICY "Artists update own artworks"
  ON artist_artworks FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM artists
      WHERE artists.id = artist_artworks.artist_id
        AND artists.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM artists
      WHERE artists.id = artist_artworks.artist_id
        AND artists.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Artists delete own artworks" ON artist_artworks;
CREATE POLICY "Artists delete own artworks"
  ON artist_artworks FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM artists
      WHERE artists.id = artist_artworks.artist_id
        AND artists.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Super admins manage artworks" ON artist_artworks;
CREATE POLICY "Super admins manage artworks"
  ON artist_artworks FOR ALL
  TO authenticated
  USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

CREATE OR REPLACE FUNCTION public.protect_artist_artwork_minimum()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  remaining int;
  owner_id uuid;
BEGIN
  SELECT user_id INTO owner_id FROM artists WHERE id = OLD.artist_id;
  IF owner_id IS NULL OR public.is_super_admin() OR auth.uid() IS NULL THEN
    RETURN OLD;
  END IF;

  SELECT count(*) INTO remaining
  FROM artist_artworks
  WHERE artist_id = OLD.artist_id
    AND id <> OLD.id;

  IF remaining < 5 THEN
    RAISE EXCEPTION 'Artists must keep at least 5 artworks';
  END IF;

  RETURN OLD;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_artist_artwork_minimum ON artist_artworks;
CREATE TRIGGER trg_protect_artist_artwork_minimum
  BEFORE DELETE ON artist_artworks
  FOR EACH ROW
  EXECUTE PROCEDURE public.protect_artist_artwork_minimum();

DROP POLICY IF EXISTS "Artists upload own artwork images" ON storage.objects;
CREATE POLICY "Artists upload own artwork images"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'artist-images'
    AND (storage.foldername(storage.objects.name))[1] = 'artist-artworks'
    AND EXISTS (
      SELECT 1 FROM public.artists
      WHERE user_id = auth.uid()
        AND id::text = (storage.foldername(storage.objects.name))[2]
    )
  );

DROP POLICY IF EXISTS "Artists update own artwork images" ON storage.objects;
CREATE POLICY "Artists update own artwork images"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'artist-images'
    AND (storage.foldername(storage.objects.name))[1] = 'artist-artworks'
    AND EXISTS (
      SELECT 1 FROM public.artists
      WHERE user_id = auth.uid()
        AND id::text = (storage.foldername(storage.objects.name))[2]
    )
  );

DROP POLICY IF EXISTS "Artists delete own artwork images" ON storage.objects;
CREATE POLICY "Artists delete own artwork images"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'artist-images'
    AND (storage.foldername(storage.objects.name))[1] = 'artist-artworks'
    AND EXISTS (
      SELECT 1 FROM public.artists
      WHERE user_id = auth.uid()
        AND id::text = (storage.foldername(storage.objects.name))[2]
    )
  );

-- ---------------------------------------------------------------------------
-- RAG: skip pending/rejected artists if the optional RAG schema is installed.
-- to_jsonb keeps this safe when approval_status is read from the artists row.
-- ---------------------------------------------------------------------------

DO $$
BEGIN
  IF to_regprocedure('public.refresh_rag_document(text,uuid)') IS NOT NULL THEN
    EXECUTE $fn$
      CREATE OR REPLACE FUNCTION public.refresh_rag_document(p_source_type text, p_source_id uuid)
      RETURNS void
      LANGUAGE plpgsql
      SECURITY DEFINER
      SET search_path = public
      AS $body$
      DECLARE
        v_title text;
        v_url text;
        v_content text;
      BEGIN
        IF p_source_type = 'gallery' THEN
          SELECT
            g.name,
            '/galleries/' || g.slug,
            concat_ws(E'\n',
              'Gallery: ' || g.name,
              CASE WHEN g.area IS NULL THEN NULL ELSE 'Area: ' || g.area END,
              CASE WHEN g.type IS NULL THEN NULL ELSE 'Type: ' || g.type END,
              CASE WHEN g.address IS NULL THEN NULL ELSE 'Address: ' || g.address END,
              CASE WHEN g.website IS NULL THEN NULL ELSE 'Website: ' || g.website END,
              CASE WHEN g.instagram IS NULL THEN NULL ELSE 'Instagram: ' || g.instagram END,
              CASE WHEN g.description IS NULL THEN NULL ELSE 'Description: ' || g.description END
            )
          INTO v_title, v_url, v_content
          FROM galleries g
          WHERE g.id = p_source_id;
        ELSIF p_source_type = 'event' THEN
          SELECT
            e.title,
            '/events/' || e.slug,
            concat_ws(E'\n',
              'Event: ' || e.title,
              CASE WHEN e.event_type IS NULL THEN NULL ELSE 'Type: ' || e.event_type END,
              CASE WHEN e.start_date IS NULL THEN NULL ELSE 'Start: ' || e.start_date::text END,
              CASE WHEN e.end_date IS NULL THEN NULL ELSE 'End: ' || e.end_date::text END,
              CASE WHEN e.location IS NULL THEN NULL ELSE 'Location: ' || e.location END,
              CASE WHEN e.ticket_info IS NULL THEN NULL ELSE 'Tickets: ' || e.ticket_info END,
              CASE WHEN e.description IS NULL THEN NULL ELSE 'Description: ' || e.description END
            )
          INTO v_title, v_url, v_content
          FROM events e
          WHERE e.id = p_source_id;
        ELSIF p_source_type = 'artist' THEN
          SELECT
            a.name,
            '/artists/' || a.slug,
            concat_ws(E'\n',
              'Artist: ' || a.name,
              CASE WHEN a.nationality IS NULL THEN NULL ELSE 'Nationality: ' || a.nationality END,
              CASE WHEN a.city IS NULL THEN NULL ELSE 'City: ' || a.city END,
              CASE WHEN a.website IS NULL THEN NULL ELSE 'Website: ' || a.website END,
              CASE WHEN a.instagram IS NULL THEN NULL ELSE 'Instagram: ' || a.instagram END,
              CASE WHEN a.bio IS NULL THEN NULL ELSE 'Bio: ' || a.bio END
            )
          INTO v_title, v_url, v_content
          FROM artists a
          WHERE a.id = p_source_id
            AND COALESCE(to_jsonb(a) ->> 'approval_status', 'approved') = 'approved';
        ELSIF p_source_type = 'news' THEN
          SELECT
            n.title,
            '/news/' || n.slug,
            concat_ws(E'\n',
              'News: ' || n.title,
              CASE WHEN n.publish_date IS NULL THEN NULL ELSE 'Publish date: ' || n.publish_date::text END,
              CASE WHEN n.content IS NULL THEN NULL ELSE 'Content: ' || n.content END
            )
          INTO v_title, v_url, v_content
          FROM news n
          WHERE n.id = p_source_id;
        ELSE
          RAISE EXCEPTION 'Unknown source_type %', p_source_type;
        END IF;

        IF v_title IS NULL THEN
          DELETE FROM rag_documents WHERE source_type = p_source_type AND source_id = p_source_id;
          RETURN;
        END IF;

        INSERT INTO rag_documents (source_type, source_id, title, url, content, updated_at)
        VALUES (p_source_type, p_source_id, v_title, v_url, v_content, now())
        ON CONFLICT (source_type, source_id)
        DO UPDATE SET title = excluded.title, url = excluded.url, content = excluded.content, updated_at = now();
      END;
      $body$;
    $fn$;
  END IF;

  IF to_regclass('public.rag_documents') IS NOT NULL THEN
    DELETE FROM rag_documents
    WHERE source_type = 'artist'
      AND source_id IN (
        SELECT id FROM artists
        WHERE COALESCE(approval_status, 'approved') <> 'approved'
      );
  END IF;
END $$;


-- Trigger functions do not need to be callable through the API.
REVOKE EXECUTE ON FUNCTION public.protect_artist_admin_fields() FROM public, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.protect_artist_artwork_minimum() FROM public, anon, authenticated;

COMMIT;
