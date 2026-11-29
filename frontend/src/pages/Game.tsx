import { getGame } from '@/api'
import { Card, CardContent } from '@/components/ui/card'
import { ReviewCard } from '@/components/review-card'
import PostReview from '@/components/post-review'
import type { Game, GamePage, Review } from '@/types'
import { useEffect, useState } from 'react'

export default function Game({ gameId } : { gameId: string }) {
  const [game, setGame] = useState<Game | null>(null)
  const [reviews, setReviews] = useState<Review[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)
  
  useEffect(() => {
    let ignore: boolean = false

    setLoading(true)
    setError(null)

    getGame(gameId)
      .then((gamePage: GamePage) => {
        if (ignore) return
        
        setGame(gamePage.game)
        setReviews(gamePage.reviews)
      })
      .catch((error: unknown) => {
        if (ignore) return

        setError(error instanceof Error ? error.message : 'Unable to load game')
      })
      .finally(() => {
        if (ignore) return

        setLoading(false)
      })

    return () => { ignore = true }
  }, [gameId])

  if (loading) return <p role="status" className="text-sm text-muted-foreground">Loading game…</p>
  if (error) return <p role="alert" className="text-sm text-destructive">{error}</p>
  if (!game) return <p className="text-sm text-muted-foreground">Game not found.</p>

  const platforms = game.platforms?.map(({ platform }) => platform?.name).filter(Boolean)
  
  return (
    <div className="grid items-start gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]">
      <aside aria-label="Game information" className="min-w-0">
        <Card>
          <CardContent className="gap-6">
            {game.background_image ? (
              <img
                src={game.background_image}
                alt={`${game.name || 'Game'} cover`}
                className="aspect-square w-full rounded-lg object-cover"
              />
            ) : (
              <div className="flex aspect-square items-center justify-center rounded-lg bg-muted text-muted-foreground">
                No image available
              </div>
            )}

            <h1 className="break-words text-2xl font-semibold tracking-tight">{game.name || 'Untitled game'}</h1>

            <dl className="space-y-4">
              <div className="space-y-1">
                <dt className="text-muted-foreground">Released</dt>
                <dd>{game.released ? <time dateTime={game.released}>{game.released}</time> : 'Not announced'}</dd>
              </div>
              <div className="space-y-1">
                <dt className="text-muted-foreground">ESRB rating</dt>
                <dd>{game.esrb_rating?.name || 'Not rated'}</dd>
              </div>
              <div className="space-y-1">
                <dt className="text-muted-foreground">Platforms</dt>
                <dd className="break-words">{platforms?.length ? platforms.join(', ') : 'Not available'}</dd>
              </div>
            </dl>
          </CardContent>
        </Card>
      </aside>

      <section aria-labelledby="reviews-title" className="min-w-0 space-y-5">
        <h2 id="reviews-title" className="text-2xl font-semibold tracking-tight">Reviews</h2>

        {game.name && (
          <PostReview
            gameName={game.name}
            onPosted={(review) => setReviews((current) => [review, ...current])}
          />
        )}

        {reviews.length > 0 ? (
          <ul className="space-y-4">
            {reviews.map((review) => (
              <li key={review.id}><ReviewCard review={review} /></li>
            ))}
          </ul>
        ) : (
          <div className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
            No reviews yet.
          </div>
        )}
      </section>
    </div>
  )
}
