import type { User } from '@supabase/supabase-js'
import { type Request, Router, type Response } from 'express'
import { supabase } from '../supabase.ts'

const router = Router()

async function getFollowingUsers(res: Response) {
  const user: User = res.locals.user
  if (!user) {
    res.status(401).json({ error: 'Login required.' })
    return null
  }

  const username: string = user.user_metadata.username

  const { data: profile, error: profileError } = await supabase
    .from('users')
    .select('id')
    .eq('username', username)
    .maybeSingle()

  if (profileError) {
    res.status(500).json({ error: profileError.message })
    return null
  }

  if (!profile) {
    res.status(404).json({ error: 'User not found' })
    return null
  }

  const { data: follows, error: followsError } = await supabase
    .from('follows')
    .select('following_id')
    .eq('follower_id', profile.id)

  if (followsError) {
    res.status(500).json({ error: followsError.message })
    return null
  }

  if (!follows?.length) return []

  const { data: users, error: usersError } = await supabase
    .from('users')
    .select('*')
    .in('id', follows.map((follow) => follow.following_id))
    .order('display_name', { ascending: true })
    .order('username', { ascending: true })

  if (usersError) {
    res.status(500).json({ error: usersError.message })
    return null
  }

  return users ?? []
}

router.get('/', async (_req, res) => {
  const following = await getFollowingUsers(res)
  
  if (!following) return

  return res.json({ following })
})

router.get('/reviews', async (_req, res) => {
  const following = await getFollowingUsers(res)
  
  if (!following) return
  if (!following.length) return res.json({ reviews: [] })

  const { data: reviews, error } = await supabase
    .from('reviews')
    .select('*')
    .in('author_username', following.map((user) => user.username))
    .order('created_at', { ascending: false })
    .order('id', { ascending: false })
    .limit(100)

  if (error) return res.status(500).json({ error: error.message })

  return res.json({ reviews: reviews ?? [] })
})

router.post('/', async(req: Request, res: Response) =>{
  const { followingId } = req.body

  const { data, error } = await supabase
    .from('users')
    .select('id')
    .eq('username', res.locals.user.user_metadata.username)
    .maybeSingle()

  if (error) return res.status(500).json({ error: error.message })

  const followerId = data?.id

  await supabase
    .from('follows')
    .insert({ follower_id: followerId, following_id: followingId })
    .then(({ error }) => {
      if (error) return res.status(500).json({ error: error.message })

      return res.status(201).json({ message: 'Followed successfully' })
    })
})

router.delete('/', async (req: Request, res: Response) => {
  const { followingId } = req.body

  const { data: profile, error: profileError } = await supabase
    .from('users')
    .select('id')
    .eq('username', res.locals.user.user_metadata.username)
    .maybeSingle()

  if (profileError) return res.status(500).json({ error: profileError.message })
  if (!profile) return res.status(404).json({ error: 'User not found' })

  const { error } = await supabase
    .from('follows')
    .delete()
    .eq('follower_id', profile.id)
    .eq('following_id', followingId)

  if (error) return res.status(500).json({ error: error.message })

  return res.json({ message: 'Unfollowed successfully' })
})

export default router
