import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'

function formatTime(isoString) {
  const date = new Date(isoString)
  const now = new Date()
  const diff = (now - date) / 1000

  if (diff < 60) return 'たった今'
  if (diff < 3600) return `${Math.floor(diff / 60)}分前`
  if (diff < 86400) return `${Math.floor(diff / 3600)}時間前`
  return date.toLocaleDateString('ja-JP', { month: 'short', day: 'numeric' })
}

function PostCard({ post, currentUserId, onDelete }) {
  const initial = (post.profiles?.username ?? '?')[0].toUpperCase()

  return (
    <div className="post-card">
      <div className="post-header">
        <div className="post-author">
          <div className="avatar">{initial}</div>
          <div>
            <div className="author-name">@{post.profiles?.username ?? '不明'}</div>
            <div className="post-time">{formatTime(post.created_at)}</div>
          </div>
        </div>
        {post.user_id === currentUserId && (
          <button className="btn-danger" onClick={() => onDelete(post.id)}>削除</button>
        )}
      </div>
      <p className="post-content">{post.content}</p>
    </div>
  )
}

export default function PostList({ currentUserId, refreshTrigger }) {
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)

  async function fetchPosts() {
    const { data } = await supabase
      .from('posts')
      .select('*, profiles(username)')
      .order('created_at', { ascending: false })
      .limit(50)
    setPosts(data ?? [])
    setLoading(false)
  }

  useEffect(() => {
    fetchPosts()
  }, [refreshTrigger])

  // リアルタイム更新
  useEffect(() => {
    const channel = supabase
      .channel('posts-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'posts' }, fetchPosts)
      .subscribe()
    return () => supabase.removeChannel(channel)
  }, [])

  async function handleDelete(postId) {
    await supabase.from('posts').delete().eq('id', postId)
    setPosts(prev => prev.filter(p => p.id !== postId))
  }

  if (loading) return <div className="loading">読み込み中...</div>

  if (posts.length === 0) return (
    <div className="empty-state">
      <div style={{ fontSize: 40 }}>🐦</div>
      <p>まだつぶやきがありません</p>
    </div>
  )

  return (
    <div className="posts-list">
      {posts.map(post => (
        <PostCard
          key={post.id}
          post={post}
          currentUserId={currentUserId}
          onDelete={handleDelete}
        />
      ))}
    </div>
  )
}
