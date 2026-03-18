'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'

interface SharedUser {
  id: string
  username: string | null
  avatar: string | null
  records: {
    date: string
    busyContent: string | null
    busyScore: number | null
    mood: string | null
    summary: string | null
  }[]
}

export default function SharePage() {
  const params = useParams()
  const router = useRouter()
  const token = params.token as string
  
  const [user, setUser] = useState<SharedUser | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!token) {
      setError('无效的分享链接')
      setLoading(false)
      return
    }
    fetchSharedData()
  }, [token])

  const fetchSharedData = async () => {
    try {
      const response = await fetch(`http://localhost:3001/api/share/${token}`)
      
      if (!response.ok) {
        throw new Error('分享不存在或已过期')
      }
      
      const data = await response.json()
      setUser(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : '加载失败')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-500">加载中...</div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">😕</div>
          <h1 className="text-xl font-semibold text-gray-900 mb-2">{error}</h1>
          <button 
            onClick={() => router.push('/login')}
            className="text-indigo-600 hover:text-indigo-500"
          >
            登录忙活
          </button>
        </div>
      </div>
    )
  }

  if (!user) return null

  const getMoodLabel = (mood: string | null) => {
    const labels: Record<string, string> = {
      great: '😄 很好',
      good: '🙂 不错',
      okay: '😐 一般',
      bad: '😔 不好',
      terrible: '😢 很糟'
    }
    return labels[mood || ''] || '未知'
  }

  const getScoreColor = (score: number | null) => {
    if (score === null) return 'bg-gray-200'
    if (score >= 7) return 'bg-red-500'
    if (score >= 4) return 'bg-yellow-500'
    return 'bg-green-500'
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <h1 className="text-xl font-bold text-gray-900">忙活 - 分享</h1>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8 space-y-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-center border-b pb-6 mb-6">
            <div className="text-2xl font-bold text-gray-900 mb-2">
              {user.username || '用户的'} 忙碌记录
            </div>
            <p className="text-sm text-gray-500">最近 {user.records.length} 天的记录</p>
          </div>

          {user.records.length === 0 ? (
            <p className="text-center text-gray-500 py-8">暂无记录</p>
          ) : (
            <div className="space-y-6">
              {user.records.map((record, index) => (
                <div key={index} className="border-b pb-6 last:border-0">
                  <div className="flex justify-between items-start mb-3">
                    <div className="text-lg font-semibold text-gray-900">
                      {new Date(record.date).toLocaleDateString('zh-CN', { 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric',
                        weekday: 'long'
                      })}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-1 rounded text-sm text-white ${getScoreColor(record.busyScore)}`}>
                        忙碌度: {record.busyScore || '-'}
                      </span>
                      <span className="text-lg">{getMoodLabel(record.mood)}</span>
                    </div>
                  </div>

                  {record.busyContent && (
                    <div className="mb-3">
                      <h3 className="text-sm font-medium text-gray-500 mb-1">今日忙碌</h3>
                      <p className="text-gray-900">{record.busyContent}</p>
                    </div>
                  )}

                  {record.summary && (
                    <div>
                      <h3 className="text-sm font-medium text-gray-500 mb-1">总结</h3>
                      <p className="text-gray-700">{record.summary}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          <div className="text-center pt-6 border-t mt-6">
            <a 
              href="/login" 
              className="text-indigo-600 hover:text-indigo-500"
            >
              加入忙活，记录你的每一天
            </a>
          </div>
        </div>
      </main>
    </div>
  )
}