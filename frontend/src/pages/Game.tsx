import type { Game, Review } from '@/types'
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

    return () => { ignore = true }
  },[])

  return (
    <>{gameId}</>
  )
}