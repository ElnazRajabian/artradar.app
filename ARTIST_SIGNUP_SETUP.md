# Artist self-registration setup

This working copy adds artist sign-up from the Artists section only. New profiles stay hidden until a super admin approves them. Sign-up requires at least 5 artworks.

Do not deploy this copy. Port the feature commits to the original Art Radar repo when you are ready.

## 1. Supabase SQL

In the Supabase SQL Editor, run:

```
supabase/artist-self-registration.sql
```

That migration:

- Adds `artists.user_id` and `artists.approval_status` (`pending` | `approved` | `rejected`)
- Marks existing artist rows as `approved`
- Lets the public read only approved profiles
- Lets a signed-in artist insert and update only their own profile
- Blocks artists from approving themselves or changing verified/PRO fields
- Lets artists upload profile images under `artist-images/artist/<artist-id>/`
- Creates `artist_artworks` (`title`, optional `year` / `medium` / `dimensions`, required `image_url`)
- Lets the public read artworks only for approved artists
- Lets an artist insert, update, and delete only their own artworks
- Blocks a self-registered artist from deleting artworks if fewer than 5 would remain
- Lets artists upload artwork images under `artist-images/artist-artworks/<artist-id>/`

Keep the existing `artist-images` bucket from `supabase/storage-setup.sql`.

If you already ran an earlier version of this file, run it again. The script is safe to re-run.

## 2. Supabase Auth

In Authentication → Providers → Email:

- Enable email sign-up
- For a smoother first version, you can disable “Confirm email”. The register API already creates the user with the service role and then signs them in.

No new Auth provider is required.

## 3. Vercel / environment variables

Use the existing project variables. Required for this feature:

| Variable | Where |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | already used |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | already used |
| `SUPABASE_SERVICE_ROLE_KEY` | already used by admin APIs; required so sign-up can create the auth user, pending artist row, artworks, and artist role |

Do not put real keys in git. Copy `.env.example` to `.env.local` and fill in placeholders.

Leave `ART_RADAR_MOCK` and `NEXT_PUBLIC_ART_RADAR_MOCK` unset in production.

## 4. Local mock run (no Supabase)

```
cp .env.example .env.local
```

Then set:

```
ART_RADAR_MOCK=1
NEXT_PUBLIC_ART_RADAR_MOCK=1
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

```
npm install
npm run dev
```

Demo accounts (mock only):

- Super admin: `admin@artradar.local` / `ArtRadarAdmin1!`
- Pending artist: `pending.artist@artradar.local` / `ArtistDemo1!`

Open `/artists` → **Create your artist profile**. Upload at least 5 artworks. After sign-up, the profile stays off the public list. Approve it at `/admin/login` → Super Admin → Artists, where the submitted works are shown for review.

Approved sample gallery: `/artists/ayman-zedani`.

## 5. After deploy (original site)

1. Run the SQL migration.
2. Confirm `SUPABASE_SERVICE_ROLE_KEY` is set on Vercel.
3. Confirm Email auth allows new users.
4. Submit a test profile from `/artists/join` with at least 5 artworks and approve it in `/admin`.
