import { Router, type Request, type Response } from 'express'
import { RAWG_BASE_URL, RAWG_API_KEY, requireAuth } from '../index.ts'
import { supabase } from '../supabase.ts'

const router = Router()

router.get('/:gameId', async (req: Request, res: Response) => {
  const gameId: string = String(req.params.gameId)

  if (!RAWG_API_KEY) return res.status(500).json({ error: "RAWG_API_KEY is missing from the backend environment" })

  const url = new URL(`${RAWG_BASE_URL}/${encodeURIComponent(gameId)}`)
  url.searchParams.set('key', RAWG_API_KEY)

  try {
    const gameResponse = await fetch(url)

    if (!gameResponse.ok) return res.status(gameResponse.status).json({ error: `Failed to fetch game data: ${gameResponse.status}${gameResponse.statusText ? ` ${gameResponse.statusText}` : ''}` })
    
    const gameResponseJSON = await gameResponse.json()
    
    const reviews = await supabase
    .from('reviews')
    .select('*')
    .eq('game_name', gameResponseJSON.name)
    .order('created_at', { ascending: false })
    .order('review_id', {ascending: false})

    return res.json({
      game: gameResponseJSON,
      reviews: reviews.data ?? [],
    })
  } catch (error: unknown) {
    return res.status(502).json({ error: "Could not reach RAWG" })
  }
})

router.get('/search/:search', async (req: Request, res: Response) => {
  const search: string = String(req.params.search)

  if (!RAWG_API_KEY) return res.status(500).json({ error: "RAWG_API_KEY is missing from the backend environment" })
    
  const url: URL = new URL(`${RAWG_BASE_URL}`)
  url.searchParams.set('key', RAWG_API_KEY)
  url.searchParams.set('search', search)
  url.searchParams.set('page_size', '5')

  try {
    const response = await fetch(url)

    if (!response.ok) return res.status(response.status).json({ error: `Search failed: ${response.status}${response.statusText ? ` ${response.statusText}` : ''}`})
        
        return res.json(await response.json())
    } catch (error: unknown) {
        return res.status(502).json({ error: "Could not reach RAWG" })
    }
})

router.post('/', requireAuth, async (req: Request, res: Response) => {
  const user = res.locals.user
  const { user_id, author_display_name, author_username, game_name, score, review } = req.body
  
  await supabase
    .from('reviews')
    .insert({
      user_id: user_id,
      author_display_name: author_display_name,
      author_username: author_username,
      game_name: game_name,
      score: score,
      review: review
    })
    .then(({ error }) => {
      if (error) return res.status(500).json({ error: error.message })

      return res.status(201).json({ message: 'Review created successfully' })
    })
})

export default router
