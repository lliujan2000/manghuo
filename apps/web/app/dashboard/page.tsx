'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

interface Stats {
  totalDays: number
  avgMood: number
  avgScore: number
  moodDistribution: {
    great: number
    good: number
    okay: number
    bad: number
    terrible: number
  }
}

interface Record {
  id: string
  date: string
  checkinTime: string
  finishTime: string
  busyScore: number
  mood: string
  busyContent: string
}

export default function DashboardPage() {
  const router = useRouter()
  const [stats, setStats] = useState<Stats | null>(null)
  const [history, setHistory] = useState<Record[]>([])
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<any>(null)
  const [showShareModal, setShowShareModal] = useState(false)

  useEffect(() => {
    const token = localStorage.getItem('token')
    const userData = localStorage.getItem('user')
    if (!token) {
      router.push('/login')
      return
    }
    if (userData) {
      setUser(JSON.parse(userData))
    }
    fetchData()
  }, [router])

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token')
      
      const [statsRes, historyRes] = await Promise.all([
        fetch('http://localhost:3001/api/stats', {
          headers: { Authorization: `Bearer ${token}` }
        }),
        fetch('http://localhost:3001/api/history?limit=30', {
          headers: { Authorization: `Bearer ${token}` }
        })
      ])

      if (statsRes.ok) {
        setStats(await statsRes.json())
      }
      
      if (historyRes.ok) {
        const data = await historyRes.json()
        setHistory(data.records)
      }
    } catch (err) {
      console.error('Failed to fetch data:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    router.push('/login')
  }

  const [shareToken, setShareToken] = useState('')
  const [copied, setCopied] = useState(false)

  const handleShowShare = async () => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch('http://localhost:3001/api/share-token', {
        headers: { Authorization: `Bearer ${token}` }
      })
      if (response.ok) {
        const data = await response.json()
        setShareToken(data.shareToken)
      }
    } catch (err) {
      console.error('Failed to get share token:', err)
    }
  }

  const copyShareLink = () => {
    const link = `${window.location.origin}/share/${shareToken}`
    navigator.clipboard.writeText(link)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  useEffect(() => {
    if (showShareModal) {
      handleShowShare()
    }
  }, [showShareModal])

  const getMoodLabel = (mood: string) => {
    const labels: Record<string, string> = {
      great: '😄',
      good: '🙂',
      okay: '😐',
      bad: '😔',
      terrible: '😢'
    }
    return labels[mood] || '❓'
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-500">加载中...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow">
        <div className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-xl font-bold text-gray-900">忙活 - 统计</h1>
          <div className="flex gap-3">
            <a href="/record" className="text-indigo-600 hover:text-indigo-500">
              打卡
            </a>
            <button onClick={() => setShowShareModal(true)} className="text-indigo-600 hover:text-indigo-500">
              分享
            </button>
            <button onClick={handleLogout} className="text-gray-600 hover:text-gray-500">
              退出
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-sm text-gray-500">打卡天数</div>
            <div className="text-3xl font-bold text-indigo-600">{stats?.totalDays || 0}</div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-sm text-gray-500">平均忙碌度</div>
            <div className="text-3xl font-bold text-indigo-600">
              {stats?.avgScore ? stats.avgScore.toFixed(1) : '-'}
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-sm text-gray-500">平均心情</div>
            <div className="text-3xl font-bold text-indigo-600">
              {stats?.avgMood ? stats.avgMood.toFixed(1) : '-'}
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-sm text-gray-500">心情分布</div>
            <div className="flex gap-1 text-lg">
              <span>😄{stats?.moodDistribution.great || 0}</span>
              <span>🙂{stats?.moodDistribution.good || 0}</span>
              <span>😐{stats?.moodDistribution.okay || 0}</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold mb-4">打卡历史</h2>
          {history.length === 0 ? (
            <p className="text-gray-500 text-center py-8">暂无记录</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">日期</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">内容</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">忙碌度</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">心情</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">时长</th>
                  </tr>
                </thead>
                <tbody>
                  {history.map((record) => {
                    const checkin = new Date(record.checkinTime)
                    const finish = record.finishTime ? new Date(record.finishTime) : null
                    const duration = finish 
                      ? Math.round((finish.getTime() - checkin.getTime()) / 60000)
                      : null
                    
                    return (
                      <tr key={record.id} className="border-b hover:bg-gray-50">
                        <td className="py-3 px-4">
                          {new Date(record.date).toLocaleDateString('zh-CN')}
                        </td>
                        <td className="py-3 px-4 max-w-xs truncate" title={record.busyContent}>
                          {record.busyContent || '-'}
                        </td>
                        <td className="py-3 px-4">
                          <span className={`px-2 py-1 rounded text-sm ${
                            record.busyScore >= 7 ? 'bg-red-100 text-red-800' :
                            record.busyScore >= 4 ? 'bg-yellow-100 text-yellow-800' :
                            'bg-green-100 text-green-800'
                          }`}>
                            {record.busyScore}
                          </span>
                        </td>
                        <td className="py-3 px-4">{getMoodLabel(record.mood)}</td>
                        <td className="py-3 px-4">
                          {duration !== null ? `${duration}分钟` : '-'}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      {/* Share Modal */}
      {showShareModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">分享你的记录</h3>
              <button 
                onClick={() => setShowShareModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>
            <p className="text-sm text-gray-600 mb-4">
              复制以下链接分享你的忙碌记录（仅显示最近7天）
            </p>
            <div className="flex gap-2">
              <input 
                type="text" 
                readOnly 
                value={`${typeof window !== 'undefined' ? window.location.origin : ''}/share/${shareToken}`}
                className="flex-1 px-3 py-2 border rounded bg-gray-50 text-sm"
              />
              <button 
                onClick={copyShareLink}
                className="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700 text-sm"
              >
                {copied ? '已复制!' : '复制'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}