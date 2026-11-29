import { getGame } from '@/api'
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
  },[])

  if (loading) return <div>Loading...</div>
  if (error) return <div>{error}</div>
  
  return (
    <>{game!.name}</>
  )
}