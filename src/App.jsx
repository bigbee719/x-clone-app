import { useEffect, useState } from 'react'
import { supabase } from './supabaseClient'
import Auth from './components/Auth'
import PostForm from './components/PostForm'
import PostList from './components/PostList'

export default function App() {
  const [session, setSession] = useState(null)
  const [username, setUsername] = useState('')
  const [refreshTrigger, setRefreshTrigger] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // 現在のセッションを取得
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setLoading(false)
    })

    // ログイン/ログアウトの変化を監視
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
    })
    return () => subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!session) { setUsername(''); return }
    supabase
      .from('profiles')
      .select('username')
      .eq('id', session.user.id)
      .single()
      .then(({ data }) => setUsername(data?.username ?? ''))
  }, [session])

  async function handleLogout() {
    await supabase.auth.signOut()
  }

  if (loading) return <div className="loading">読み込み中...</div>
  if (!session) return <Auth />

  return (
    <div className="app">
      <header className="header">
        <h1>🐦 つぶやき</h1>
        <div className="header-user">
          {username && <span className="username-badge">@{username}</span>}
          <button className="btn-logout" onClick={handleLogout}>ログアウト</button>
        </div>
      </header>

      <PostForm
        userId={session.user.id}
        onPosted={() => setRefreshTrigger(n => n + 1)}
      />

      <PostList
        currentUserId={session.user.id}
        refreshTrigger={refreshTrigger}
      />
    </div>
  )
}
