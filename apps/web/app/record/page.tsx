'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

interface TodayRecord {
  id?: string
  checkinTime?: string
  finishTime?: string
  busyScore?: number
  mood?: string
  busyContent?: string
  summary?: string
  tomorrowPlan?: string
}

const moodOptions = [
  { value: 'great', label: '😄 很好', color: 'bg-green-100 border-green-300' },
  { value: 'good', label: '🙂 不错', color: 'bg-blue-100 border-blue-300' },
  { value: 'okay', label: '😐 一般', color: 'bg-yellow-100 border-yellow-300' },
  { value: 'bad', label: '😔 不好', color: 'bg-orange-100 border-orange-300' },
  { value: 'terrible', label: '😢 很糟', color: 'bg-red-100 border-red-300' },
]

export default function RecordPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [record, setRecord] = useState<TodayRecord | null>(null)
  const [isCheckedIn, setIsCheckedIn] = useState(false)
  const [isFinished, setIsFinished] = useState(false)
  
  const [busyContent, setBusyContent] = useState('')
  const [mood, setMood] = useState('')
  const [busyScore, setBusyScore] = useState(5)
  const [summary, setSummary] = useState('')
  const [tomorrowPlan, setTomorrowPlan] = useState('')

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) {
      router.push('/login')
      return
    }
    fetchTodayRecord()
  }, [router])

  const fetchTodayRecord = async () => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch('http://localhost:3001/api/today', {
        headers: { Authorization: `Bearer ${token}` }
      })
      
      if (response.ok) {
        const data = await response.json()
        if (data) {
          setRecord(data)
          setIsCheckedIn(true)
          setIsFinished(!!data.finishTime)
          setBusyContent(data.busyContent || '')
          setMood(data.mood || '')
          setBusyScore(data.busyScore || 5)
          setSummary(data.summary || '')
          setTomorrowPlan(data.tomorrowPlan || '')
        }
      }
    } catch (err) {
      console.error('Failed to fetch record:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleCheckin = async () => {
    setSubmitting(true)
    try {
      const token = localStorage.getItem('token')
      const response = await fetch('http://localhost:3001/api/checkin', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          busyContent,
          mood,
          busyScore,
          summary,
          tomorrowPlan
        })
      })

      if (!response.ok) {
        throw new Error('打卡失败')
      }

      const data = await response.json()
      setRecord(data)
      setIsCheckedIn(true)
    } catch (err) {
      alert(err instanceof Error ? err.message : '打卡失败')
    } finally {
      setSubmitting(false)
    }
  }

  const handleFinish = async () => {
    setSubmitting(true)
    try {
      const token = localStorage.getItem('token')
      const response = await fetch('http://localhost:3001/api/finish', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      })

      if (!response.ok) {
        throw new Error('提交失败')
      }

      setIsFinished(true)
      alert('今日已完成！')
    } catch (err) {
      alert(err instanceof Error ? err.message : '提交失败')
    } finally {
      setSubmitting(false)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    router.push('/login')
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
        <div className="max-w-4xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-xl font-bold text-gray-900">忙活 - 今日打卡</h1>
          <div className="flex gap-3">
            <a href="/dashboard" className="text-indigo-600 hover:text-indigo-500">
              统计
            </a>
            <button onClick={handleLogout} className="text-gray-600 hover:text-gray-500">
              退出
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-white rounded-lg shadow p-6 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">
              {new Date().toLocaleDateString('zh-CN', { 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric',
                weekday: 'long'
              })}
            </h2>
            <div className="flex gap-2">
              {isCheckedIn && !isFinished && (
                <span className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-sm">
                 工作中
                </span>
              )}
              {isFinished && (
                <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm">
                  ✅ 已完成
                </span>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              今天在忙什么？
            </label>
            <textarea
              value={busyContent}
              onChange={(e) => setBusyContent(e.target.value)}
              placeholder="记录今天主要在忙什么..."
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              忙碌程度 (1-10)
            </label>
            <div className="flex items-center gap-4">
              <input
                type="range"
                min="1"
                max="10"
                value={busyScore}
                onChange={(e) => setBusyScore(parseInt(e.target.value))}
                className="flex-1"
              />
              <span className="text-lg font-semibold text-indigo-600">{busyScore}</span>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              心情
            </label>
            <div className="flex flex-wrap gap-2">
              {moodOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setMood(option.value)}
                  className={`px-4 py-2 rounded-full border-2 transition ${
                    mood === option.value
                      ? 'border-indigo-500 ring-2 ring-indigo-200'
                      : 'border-transparent'
                  } ${option.color}`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              今日总结
            </label>
            <textarea
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="今天有什么收获？有什么不足？"
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              明日计划
            </label>
            <textarea
              value={tomorrowPlan}
              onChange={(e) => setTomorrowPlan(e.target.value)}
              placeholder="明天要做什么？"
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>

          <div className="flex gap-4 pt-4">
            {!isCheckedIn ? (
              <button
                onClick={handleCheckin}
                disabled={submitting}
                className="flex-1 bg-indigo-600 text-white py-3 px-6 rounded-md hover:bg-indigo-700 disabled:opacity-50 font-medium"
              >
                {submitting ? '提交中...' : '打卡上班'}
              </button>
            ) : !isFinished ? (
              <button
                onClick={handleFinish}
                disabled={submitting}
                className="flex-1 bg-green-600 text-white py-3 px-6 rounded-md hover:bg-green-700 disabled:opacity-50 font-medium"
              >
                {submitting ? '提交中...' : '完成今日'}
              </button>
            ) : null}
          </div>
        </div>
      </main>
    </div>
  )
}