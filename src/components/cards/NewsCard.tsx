import Link from 'next/link'
import Image from 'next/image'
import type { NewsPost } from '@/types'
import { cn, formatDate, getPlaceholderImage } from '@/lib/utils'

interface NewsCardProps {
  post: NewsPost
  className?: string
  variant?: 'default' | 'featured'
}

export function NewsCard({ post, className, variant = 'default' }: NewsCardProps) {
  const imageSrc = post.cover_image_url || getPlaceholderImage('news', post.slug)

  if (variant === 'featured') {
    return (
      <Link href={`/news/${post.slug}`} className={cn('group block', className)}>
        <div className="relative rounded-xl overflow-hidden h-80">
          <Image src={imageSrc} alt={post.title} fill className="object-cover transition-transform duration-700 group-hover:scale-[1.04]" sizes="100vw" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink-950/90 via-ink-950/40 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-6">
            <p className="type-eyebrow text-primary mb-2">{formatDate(post.publish_date)}</p>
            <h2 className="type-h2 text-cream group-hover:text-primary transition-colors">
              {post.title}
            </h2>
          </div>
        </div>
      </Link>
    )
  }

  return (
    <Link href={`/news/${post.slug}`} className={cn('group block h-full', className)}>
      <article className="h-full flex flex-col">
        <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-ink-100">
          <Image
            src={imageSrc}
            alt={post.title}
            fill
            className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
        </div>
        <div className="pt-4 flex-1 flex flex-col gap-2">
          <p className="font-display text-sm font-bold uppercase tracking-[0.06em] text-primary">
            {formatDate(post.publish_date)}
          </p>
          <h3 className="type-card-title group-hover:text-primary transition-colors line-clamp-3">
            {post.title}
          </h3>
          {(post.related_gallery || post.related_artist || post.related_collaboration) && (
            <div className="flex flex-wrap gap-1.5 mt-auto pt-2">
              {post.related_gallery && (
                <span className="radar-pill">{post.related_gallery.name}</span>
              )}
              {post.related_artist && (
                <span className="radar-pill">{post.related_artist.name}</span>
              )}
              {post.related_collaboration && (
                <span className="radar-pill">{post.related_collaboration.title}</span>
              )}
            </div>
          )}
        </div>
      </article>
    </Link>
  )
}
