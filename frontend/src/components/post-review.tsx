import { useId, useRef, useState, type SubmitEvent } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { postReview } from '@/api'
import { supabase } from '@/supabase'
import type { Review } from '@/types'

export default function PostReview({ gameName, onPosted }: { gameName: string; onPosted: (review: Review) => void }) {
  const id = useId()
  const submitting = useRef(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [posted, setPosted] = useState(false)

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()

    if (submitting.current) return

    const form = event.currentTarget
    const values = new FormData(form)
    const review = String(values.get('review') ?? '').trim()
    const scoreValue = String(values.get('score') ?? '').trim()
    const score = Number(scoreValue)

    setError(null)
    setPosted(false)

    if (!review) {
      setError('Write a review before posting.')
      
      return
    }

    if (!scoreValue || !Number.isInteger(score) || score < 1 || score > 10) {
      setError('Enter a whole-number score from 1 to 10.')
      
      return
    }

    submitting.current = true
    setPending(true)

    try {
      const { data: { user }, error: authError } = await supabase.auth.getUser()

      if (authError) throw authError
      if (!user) throw new Error('Log in to post a review.')

      const username = user.user_metadata.username
      const displayName = user.user_metadata.display_name

      const createdReview = await postReview(displayName, username, gameName, score, review)
      onPosted(createdReview)
      
      form.reset()
      setPosted(true)
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : 'Unable to post your review. Please try again.')
    } finally {
      submitting.current = false
      setPending(false)
    }
  }

  return (
    <Card>
      <CardContent>
        <form onSubmit={handleSubmit} aria-busy={pending} onChange={() => setPosted(false)}>
          <fieldset disabled={pending} className="min-w-0 space-y-5">
            <Field>
              <FieldLabel htmlFor={`${id}-review`}>Write your review</FieldLabel>
              <Textarea id={`${id}-review`} name="review" placeholder="What did you think of the game?" className="min-h-40" required />
            </Field>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <Field className="w-auto">
                <FieldLabel htmlFor={`${id}-score`}>Score</FieldLabel>
                <div className="flex items-center gap-2">
                  <Input id={`${id}-score`} name="score" type="number" min={1} max={10} step={1} placeholder="1–10" className="w-20" aria-describedby={`${id}-score-scale`} required />
                  <span id={`${id}-score-scale`} className="text-sm text-muted-foreground">/ 10</span>
                </div>
              </Field>
              <Button type="submit" disabled={pending} className="min-w-28">{pending ? 'Posting...' : 'Post'}</Button>
            </div>
            {error && <FieldError>{error}</FieldError>}
            {posted && <p role="status" className="text-sm text-muted-foreground">Review posted.</p>}
          </fieldset>
        </form>
      </CardContent>
    </Card>
  )
}
