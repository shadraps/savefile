import { supabase } from "./supabase"
import type { Follow, Game, GamePage, Profile, Review, User } from "./types"

// Base URL of the backend. Set VITE_API_URL in .env (local) or in Vercel settings (deployed).
export const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const { data: { session } } = await supabase.auth.getSession()

  const headers = new Headers(options?.headers)
  headers.set('Content-Type', 'application/json')
  
  if (session) headers.set('Authorization', `Bearer ${session.access_token}`)

  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers,
  })

  const data = await res.json()

  if (!res.ok) throw new Error(data.error || `Request failed: ${res.status}`)

  return data
}

export async function getFollowing(): Promise<User[]> {
  const { following } = await request<{ following: User[] }>('/api/following')
  return following
}

export async function getFollowingReviews(): Promise<Review[]> {
  const { reviews } = await request<{ reviews: Review[] }>('/api/following/reviews')
  return reviews
}

export async function createUser(username: string, displayName: string): Promise<void> {
  await request('/api/users', {
    method: 'POST',
    body: JSON.stringify({ username, displayName }),
  })
}

export async function getProfile(username: string): Promise<Profile> {
  const { user, reviews, followingCount, followerCount } = await request<{ user: User, reviews: Review[], followingCount: number, followerCount: number}>(`/api/users/${username}`)
  return { user, reviews, followingCount, followerCount }
}

export async function getSearch(query: string): Promise<Game[]> {
  const { results } = await request<{ results: Game[] }>(`/api/games/search/${query}`)
  return results
}

export async function getGame(gameId: string): Promise<GamePage> {
  const { game, reviews } = await request<{ game: Game, reviews: Review[]}>(`/api/games/${gameId}`)
  return { game, reviews }
}

export async function postReview(authorDisplayName: string, authorUsername: string, gameName: string, score: number, review: string): Promise<Review> {
  const data = await request<{ review: Review }>('/api/games', {
    method: 'POST',
    body: JSON.stringify({
      author_display_name: authorDisplayName,
      author_username: authorUsername,
      game_name: gameName,
      score: score,
      review: review,
    }),
  })
  return data.review
}

export async function follow(followingId: string): Promise<void> {
  await request<{ follow: Follow }>('/api/following', {
    method: 'POST',
    body: JSON.stringify({ followingId: followingId })
  })
}

export async function unfollow(followingId: string): Promise<void> {
  await request('/api/following', {
    method: 'DELETE',
    body: JSON.stringify({ followingId }),
  })
}
