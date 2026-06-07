import { useState } from 'react'
import { supabase } from '../supabaseClient'

const MAX_CHARS = 280

export default function PostForm({ userId, onPosted }) {
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(false)

  const remaining = MAX_CHARS - content.length
  const isOverLimit = remaining < 0
  const isNearLimit = remaining <= 20 && !isOverLimit

  async function handleSubmit(e) {
    e.preventDefault()
    if (!content.trim() || isOverLimit) return

    setLoading(true)
    const { error } = await supabase
      .from('posts')
      .insert({ user_id: userId, content: content.trim() })

    if (!error) {
      setContent('')
      onPosted()
    }
    setLoading(false)
  }

  return (
    <div className="post-form-container">
      <form onSubmit={handleSubmit}>
        <textarea
          placeholder="いまどうしてる？"
          value={content}
          onChange={e => setContent(e.target.value)}
          maxLength={MAX_CHARS + 10}
        />
        <div className="post-form-footer">
          <span className={`char-count ${isNearLimit ? 'near-limit' : ''} ${isOverLimit ? 'over-limit' : ''}`}>
            {remaining}
          </span>
          <button
            type="submit"
            className="btn-primary"
            disabled={loading || !content.trim() || isOverLimit}
          >
            {loading ? '投稿中...' : 'つぶやく'}
          </button>
        </div>
      </form>
    </div>
  )
}
