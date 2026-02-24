'use client'

import React, { useState, useRef, useEffect } from 'react'
import { callAIAgent, extractText } from '@/lib/aiAgent'
import { cn } from '@/lib/utils'
import {
  MdDashboard, MdCampaign, MdMonitor, MdAnalytics, MdSettings,
  MdPhone, MdPhoneDisabled, MdMic, MdMicOff, MdSend, MdClose,
  MdAdd, MdUploadFile, MdCheckCircle, MdPause, MdPlayArrow,
  MdChevronLeft, MdChevronRight, MdSearch,
  MdArrowForward, MdArrowBack, MdDownload,
  MdPeople, MdTrendingUp, MdCallMade, MdCallReceived,
  MdDoNotDisturb, MdDelete,
  MdVisibility, MdSmartToy, MdRecordVoiceOver, MdGraphicEq
} from 'react-icons/md'
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts'

// ---- THEME ----
const THEME_VARS: React.CSSProperties & Record<string, string> = {
  '--background': '220 15% 97%',
  '--foreground': '220 20% 15%',
  '--card': '0 0% 100%',
  '--card-foreground': '220 20% 15%',
  '--primary': '220 75% 50%',
  '--primary-foreground': '0 0% 100%',
  '--secondary': '220 12% 92%',
  '--secondary-foreground': '220 20% 20%',
  '--accent': '160 65% 40%',
  '--accent-foreground': '0 0% 100%',
  '--destructive': '0 70% 50%',
  '--muted': '220 10% 90%',
  '--muted-foreground': '220 12% 50%',
  '--border': '220 15% 88%',
  '--input': '220 12% 82%',
  '--ring': '220 75% 50%',
  '--radius': '0.125rem',
  '--chart-1': '220 75% 50%',
  '--chart-2': '160 65% 40%',
  '--chart-3': '280 55% 55%',
  '--chart-4': '35 80% 50%',
  '--chart-5': '0 70% 50%',
  '--sidebar-background': '220 14% 95%',
  '--sidebar-foreground': '220 20% 15%',
  '--sidebar-border': '220 14% 90%',
  '--sidebar-primary': '220 75% 50%',
}

const CHART_COLORS = ['hsl(220,75%,50%)', 'hsl(160,65%,40%)', 'hsl(280,55%,55%)', 'hsl(35,80%,50%)', 'hsl(0,70%,50%)']

// ---- AGENT IDS ----
const VOICE_AGENT_ID = '699de1f007f7f258fefe98ae'
const CONFIG_AGENT_ID = '699de1dcda7f40ceb5e06c20'
const ANALYTICS_AGENT_ID = '699de1dd493c2edf43e0e7fc'

// ---- DEMO DATA ----
const DEMO_CAMPAIGNS = [
  { id: 'C001', name: 'Q1 SaaS Outreach', status: 'Active', totalNumbers: 5200, connected: 1847, meetings: 142, connectRate: 35.5, created: '2026-01-15', callingWindow: '9:00-17:00 EST' },
  { id: 'C002', name: 'Enterprise Renewal', status: 'Completed', totalNumbers: 1800, connected: 923, meetings: 89, connectRate: 51.3, created: '2026-01-08', callingWindow: '10:00-16:00 CST' },
  { id: 'C003', name: 'SMB Spring Push', status: 'Scheduled', totalNumbers: 8400, connected: 0, meetings: 0, connectRate: 0, created: '2026-02-20', callingWindow: '8:00-18:00 PST' },
  { id: 'C004', name: 'Healthcare Vertical', status: 'Paused', totalNumbers: 3100, connected: 487, meetings: 31, connectRate: 15.7, created: '2026-02-01', callingWindow: '9:00-15:00 EST' },
  { id: 'C005', name: 'FinTech Demo Blitz', status: 'Active', totalNumbers: 4600, connected: 1203, meetings: 97, connectRate: 26.2, created: '2026-02-10', callingWindow: '10:00-17:00 CST' },
]

const DEMO_ACTIVE_CALLS = [
  { id: 'AC1', phone: '(***) ***-4521', status: 'Connected', duration: '2:14', prospect: 'John M.' },
  { id: 'AC2', phone: '(***) ***-8903', status: 'Ringing', duration: '0:08', prospect: 'Sarah K.' },
  { id: 'AC3', phone: '(***) ***-1267', status: 'Connected', duration: '4:01', prospect: 'Mike T.' },
  { id: 'AC4', phone: '(***) ***-5590', status: 'AMD Detected', duration: '0:22', prospect: 'Lisa R.' },
]

const DEMO_CALL_DETAILS = [
  { id: 'CD1', phone: '(***) ***-4521', prospect: 'John Martinez', duration: '3:42', outcome: 'Meeting Booked', sentiment: 'Positive', attempt: 1, date: '2026-02-24 10:15' },
  { id: 'CD2', phone: '(***) ***-8903', prospect: 'Sarah Kim', duration: '1:15', outcome: 'No Interest', sentiment: 'Neutral', attempt: 1, date: '2026-02-24 10:18' },
  { id: 'CD3', phone: '(***) ***-1267', prospect: 'Mike Thompson', duration: '4:55', outcome: 'Follow-Up', sentiment: 'Positive', attempt: 2, date: '2026-02-24 10:22' },
  { id: 'CD4', phone: '(***) ***-5590', prospect: 'Lisa Roberts', duration: '0:22', outcome: 'AMD/Voicemail', sentiment: 'N/A', attempt: 1, date: '2026-02-24 10:25' },
  { id: 'CD5', phone: '(***) ***-7734', prospect: 'David Chen', duration: '2:58', outcome: 'Opt-Out', sentiment: 'Negative', attempt: 1, date: '2026-02-24 10:30' },
  { id: 'CD6', phone: '(***) ***-2201', prospect: 'Amy Walsh', duration: '5:00', outcome: 'Meeting Booked', sentiment: 'Positive', attempt: 3, date: '2026-02-24 10:35' },
]

const DEMO_CONNECT_RATE_DATA = [
  { day: 'Mon', rate: 32, meetings: 18 }, { day: 'Tue', rate: 38, meetings: 24 },
  { day: 'Wed', rate: 35, meetings: 21 }, { day: 'Thu', rate: 41, meetings: 28 },
  { day: 'Fri', rate: 29, meetings: 15 }, { day: 'Sat', rate: 12, meetings: 4 },
  { day: 'Sun', rate: 8, meetings: 2 },
]

const DEMO_RETRY_DATA = [
  { label: 'Attempt 1', connectRate: 28, meetings: 45 },
  { label: 'Attempt 2', connectRate: 18, meetings: 22 },
  { label: 'Attempt 3', connectRate: 12, meetings: 11 },
]

const DEMO_OBJECTIONS = [
  { type: 'Not Interested', count: 342, pct: 38 },
  { type: 'Bad Timing', count: 198, pct: 22 },
  { type: 'Already Has Solution', count: 153, pct: 17 },
  { type: 'Budget Concerns', count: 108, pct: 12 },
  { type: 'Need to Consult', count: 99, pct: 11 },
]

const DEMO_SENTIMENT = [
  { name: 'Positive', value: 42 }, { name: 'Neutral', value: 35 },
  { name: 'Negative', value: 15 }, { name: 'N/A', value: 8 },
]

const DEMO_HEATMAP: number[][] = [
  [5, 8, 12, 18, 25, 32, 38, 41, 39, 35, 28, 22, 18, 15, 10, 6, 3, 1, 0, 0, 0, 0, 0, 2],
  [4, 7, 11, 17, 24, 31, 37, 42, 40, 36, 30, 24, 20, 16, 11, 7, 4, 2, 0, 0, 0, 0, 0, 1],
  [6, 9, 14, 20, 28, 35, 40, 44, 42, 38, 32, 26, 22, 18, 13, 8, 5, 2, 0, 0, 0, 0, 0, 3],
  [5, 8, 13, 19, 26, 33, 39, 43, 41, 37, 31, 25, 21, 17, 12, 7, 4, 1, 0, 0, 0, 0, 0, 2],
  [3, 6, 10, 15, 22, 29, 34, 38, 36, 32, 26, 20, 16, 13, 9, 5, 3, 1, 0, 0, 0, 0, 0, 1],
  [1, 2, 4, 6, 8, 12, 15, 18, 16, 14, 11, 8, 6, 4, 3, 2, 1, 0, 0, 0, 0, 0, 0, 0],
  [0, 1, 2, 3, 5, 8, 10, 12, 11, 9, 7, 5, 4, 3, 2, 1, 0, 0, 0, 0, 0, 0, 0, 0],
]
const DAYS_OF_WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

const DEMO_DNC_LOG = [
  { phone: '(***) ***-1234', source: 'Federal DNC', scrubDate: '2026-02-24', campaign: 'Q1 SaaS Outreach' },
  { phone: '(***) ***-5678', source: 'State DNC - CA', scrubDate: '2026-02-24', campaign: 'Q1 SaaS Outreach' },
  { phone: '(***) ***-9012', source: 'Internal List', scrubDate: '2026-02-23', campaign: 'FinTech Demo Blitz' },
]

const DEMO_FUNNEL = [
  { stage: 'Script Started', value: 100 },
  { stage: 'Intro Complete', value: 85 },
  { stage: 'Pitch Delivered', value: 62 },
  { stage: 'Objection Handled', value: 41 },
  { stage: 'Meeting Request', value: 22 },
  { stage: 'Meeting Booked', value: 14 },
]

// ---- MARKDOWN RENDERER ----
function formatInline(text: string): React.ReactNode {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : <React.Fragment key={i}>{part}</React.Fragment>
      )}
    </>
  )
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{formatInline(line)}</p>
      })}
    </div>
  )
}

// ---- ERROR BOUNDARY ----
class InlineErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-primary text-primary-foreground rounded-sm text-sm">Try again</button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ---- SHARED INLINE COMPONENTS ----

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    Active: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    Completed: 'bg-blue-100 text-blue-700 border-blue-200',
    Scheduled: 'bg-amber-100 text-amber-700 border-amber-200',
    Paused: 'bg-red-100 text-red-700 border-red-200',
    Connected: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    Ringing: 'bg-amber-100 text-amber-700 border-amber-200',
    'AMD Detected': 'bg-gray-100 text-gray-600 border-gray-200',
  }
  const cls = map[status] ?? 'bg-gray-100 text-gray-600 border-gray-200'
  return (
    <span className={cn('inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium rounded-sm border', cls)}>
      {status === 'Active' && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />}
      {status}
    </span>
  )
}

function MetricCard({ label, value, icon, sub, accent }: { label: string; value: string | number; icon: React.ReactNode; sub?: string; accent?: boolean }) {
  return (
    <div className={cn('rounded-sm border border-border p-4 flex items-start gap-3', accent ? 'bg-blue-50/50' : 'bg-card')}>
      <div className={cn('p-2 rounded-sm', accent ? 'bg-blue-100 text-blue-600' : 'bg-secondary text-muted-foreground')}>{icon}</div>
      <div className="min-w-0 flex-1">
        <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">{label}</p>
        <p className="text-2xl font-semibold text-foreground mt-0.5">{value}</p>
        {sub && <p className="text-xs text-muted-foreground mt-1">{sub}</p>}
      </div>
    </div>
  )
}

function SkeletonCard() {
  return (
    <div className="rounded-sm border border-border p-4 bg-card animate-pulse">
      <div className="h-3 w-20 bg-muted rounded mb-3" />
      <div className="h-7 w-16 bg-muted rounded mb-2" />
      <div className="h-2 w-24 bg-muted rounded" />
    </div>
  )
}

// ---- CHAT DRAWER ----
interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
  metadata?: { category?: string; confidence?: number }
}

function ChatDrawer({ open, onClose, agentId, agentName }: { open: boolean; onClose: () => void; agentId: string; agentName: string }) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  const handleSend = async () => {
    if (!input.trim() || loading) return
    const userMsg = input.trim()
    setInput('')
    setMessages(prev => [...prev, { role: 'user', content: userMsg }])
    setLoading(true)
    setError('')

    try {
      const result = await callAIAgent(userMsg, agentId)
      if (result.success) {
        const responseText = result?.response?.result?.response || extractText(result.response)
        const metadata = result?.response?.result?.metadata
        setMessages(prev => [...prev, {
          role: 'assistant',
          content: responseText || 'No response received.',
          metadata: metadata ? { category: metadata?.category, confidence: metadata?.confidence } : undefined
        }])
      } else {
        setError(result?.error || 'Failed to get response')
        setMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, I encountered an error. Please try again.' }])
      }
    } catch {
      setError('Network error')
      setMessages(prev => [...prev, { role: 'assistant', content: 'Network error occurred.' }])
    } finally {
      setLoading(false)
    }
  }

  if (!open) return null

  return (
    <div className="fixed inset-y-0 right-0 w-full max-w-md bg-card border-l border-border shadow-2xl z-50 flex flex-col">
      <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-blue-50">
        <div className="flex items-center gap-2">
          <MdSmartToy className="text-blue-600" size={20} />
          <span className="font-semibold text-sm text-foreground">{agentName}</span>
        </div>
        <button onClick={onClose} className="p-1 rounded-sm hover:bg-secondary text-muted-foreground"><MdClose size={20} /></button>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.length === 0 && (
          <div className="text-center py-8">
            <MdSmartToy className="mx-auto text-muted-foreground mb-2" size={32} />
            <p className="text-sm text-muted-foreground">Ask me anything about {agentName.toLowerCase().includes('config') ? 'campaign configuration, scripts, and best practices' : 'campaign performance and analytics'}.</p>
          </div>
        )}
        {messages.map((msg, i) => (
          <div key={i} className={cn('flex', msg.role === 'user' ? 'justify-end' : 'justify-start')}>
            <div className={cn('max-w-[85%] rounded-sm px-3 py-2 text-sm', msg.role === 'user' ? 'bg-blue-600 text-white' : 'bg-secondary text-secondary-foreground')}>
              {msg.role === 'assistant' ? renderMarkdown(msg.content) : msg.content}
              {msg.metadata?.category && (
                <div className="mt-1 pt-1 border-t border-border/30 flex gap-2">
                  <span className="text-[10px] opacity-70">Category: {msg.metadata.category}</span>
                  {typeof msg.metadata.confidence === 'number' && <span className="text-[10px] opacity-70">Confidence: {(msg.metadata.confidence * 100).toFixed(0)}%</span>}
                </div>
              )}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-secondary rounded-sm px-3 py-2 text-sm text-muted-foreground animate-pulse">Thinking...</div>
          </div>
        )}
      </div>

      {error && <div className="px-4 py-2 text-xs text-red-600 bg-red-50 border-t border-red-100">{error}</div>}

      <div className="p-3 border-t border-border flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Type a message..."
          className="flex-1 border border-border rounded-sm px-3 py-2 text-sm bg-background text-foreground outline-none focus:ring-1 focus:ring-blue-400"
          disabled={loading}
        />
        <button onClick={handleSend} disabled={loading || !input.trim()} className="p-2 bg-blue-600 text-white rounded-sm hover:bg-blue-700 disabled:opacity-40">
          <MdSend size={18} />
        </button>
      </div>
    </div>
  )
}

// ---- SIDEBAR ----
type ScreenId = 'dashboard' | 'setup' | 'monitor' | 'analytics' | 'settings'

const NAV_ITEMS: { id: ScreenId; label: string; icon: React.ReactNode }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: <MdDashboard size={20} /> },
  { id: 'setup', label: 'Campaign Setup', icon: <MdCampaign size={20} /> },
  { id: 'monitor', label: 'Live Monitor', icon: <MdMonitor size={20} /> },
  { id: 'analytics', label: 'Analytics', icon: <MdAnalytics size={20} /> },
  { id: 'settings', label: 'Settings', icon: <MdSettings size={20} /> },
]

// ===== SCREEN 1: DASHBOARD =====
function DashboardScreen({ onNavigate, useSample }: { onNavigate: (s: ScreenId) => void; useSample: boolean }) {
  const [filter, setFilter] = useState('All')
  const campaigns = useSample ? DEMO_CAMPAIGNS : []
  const filtered = filter === 'All' ? campaigns : campaigns.filter(c => c.status === filter)
  const totalCampaigns = campaigns.length
  const activeNow = campaigns.filter(c => c.status === 'Active').length
  const meetingsThisWeek = campaigns.reduce((s, c) => s + c.meetings, 0)
  const overallConnectRate = campaigns.length > 0 ? (campaigns.reduce((s, c) => s + c.connectRate, 0) / campaigns.length).toFixed(1) : '0'

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-semibold text-foreground">Campaign Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Overview of all outbound campaigns</p>
        </div>
        <button onClick={() => onNavigate('setup')} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-sm text-sm font-medium hover:bg-blue-700 transition-colors">
          <MdAdd size={18} /> Create Campaign
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {useSample ? (
          <>
            <MetricCard label="Total Campaigns" value={totalCampaigns} icon={<MdCampaign size={20} />} sub={`${activeNow} active`} />
            <MetricCard label="Active Now" value={activeNow} icon={<MdPlayArrow size={20} />} accent sub="Currently dialing" />
            <MetricCard label="Meetings This Week" value={meetingsThisWeek} icon={<MdPeople size={20} />} sub="+18% vs last week" />
            <MetricCard label="Overall Connect Rate" value={`${overallConnectRate}%`} icon={<MdTrendingUp size={20} />} sub="Across all campaigns" />
          </>
        ) : (
          <>{[1, 2, 3, 4].map(i => <SkeletonCard key={i} />)}</>
        )}
      </div>

      <div className="rounded-sm border border-border bg-card">
        <div className="flex items-center gap-2 p-3 border-b border-border overflow-x-auto">
          {['All', 'Active', 'Scheduled', 'Completed', 'Paused'].map(f => (
            <button key={f} onClick={() => setFilter(f)} className={cn('px-3 py-1 text-xs font-medium rounded-sm transition-colors whitespace-nowrap', filter === f ? 'bg-blue-600 text-white' : 'bg-secondary text-secondary-foreground hover:bg-muted')}>
              {f}
            </button>
          ))}
        </div>

        {!useSample ? (
          <div className="p-12 text-center">
            <MdCampaign className="mx-auto text-muted-foreground mb-3" size={48} />
            <h3 className="font-semibold text-foreground mb-1">No campaigns yet</h3>
            <p className="text-sm text-muted-foreground mb-4">Create your first outbound campaign to get started. Toggle &quot;Sample Data&quot; to see a demo.</p>
            <button onClick={() => onNavigate('setup')} className="px-4 py-2 bg-blue-600 text-white rounded-sm text-sm font-medium hover:bg-blue-700">
              <MdAdd className="inline mr-1" size={16} /> Create Campaign
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-gray-50">
                  <th className="text-left px-4 py-2 text-xs font-medium text-muted-foreground uppercase">Name</th>
                  <th className="text-left px-4 py-2 text-xs font-medium text-muted-foreground uppercase">Status</th>
                  <th className="text-right px-4 py-2 text-xs font-medium text-muted-foreground uppercase">Numbers</th>
                  <th className="text-right px-4 py-2 text-xs font-medium text-muted-foreground uppercase">Connected</th>
                  <th className="text-right px-4 py-2 text-xs font-medium text-muted-foreground uppercase">Meetings</th>
                  <th className="text-right px-4 py-2 text-xs font-medium text-muted-foreground uppercase">Connect %</th>
                  <th className="text-left px-4 py-2 text-xs font-medium text-muted-foreground uppercase">Created</th>
                  <th className="text-center px-4 py-2 text-xs font-medium text-muted-foreground uppercase">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(c => (
                  <tr key={c.id} className="border-b border-border hover:bg-gray-50/50 transition-colors">
                    <td className="px-4 py-3 font-medium text-foreground">{c.name}</td>
                    <td className="px-4 py-3"><StatusBadge status={c.status} /></td>
                    <td className="px-4 py-3 text-right text-foreground">{c.totalNumbers.toLocaleString()}</td>
                    <td className="px-4 py-3 text-right text-foreground">{c.connected.toLocaleString()}</td>
                    <td className="px-4 py-3 text-right text-foreground">{c.meetings}</td>
                    <td className="px-4 py-3 text-right text-foreground font-medium">{c.connectRate}%</td>
                    <td className="px-4 py-3 text-muted-foreground">{c.created}</td>
                    <td className="px-4 py-3 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <button className="p-1 rounded-sm hover:bg-secondary text-muted-foreground" title="View"><MdVisibility size={16} /></button>
                        {c.status === 'Active' && <button className="p-1 rounded-sm hover:bg-secondary text-amber-600" title="Pause"><MdPause size={16} /></button>}
                        {c.status === 'Paused' && <button className="p-1 rounded-sm hover:bg-secondary text-emerald-600" title="Resume"><MdPlayArrow size={16} /></button>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

// ===== SCREEN 2: CAMPAIGN SETUP =====
function CampaignSetupScreen({ useSample }: { useSample: boolean }) {
  const [step, setStep] = useState(0)
  const [configDrawerOpen, setConfigDrawerOpen] = useState(false)
  const steps = ['Upload CSV', 'Map Fields', 'DNC Review', 'Configure Calling', 'Configure AI Agent', 'Review & Launch']

  const [campaignName, setCampaignName] = useState(useSample ? 'West Coast Tech Push' : '')
  const [callingStart, setCallingStart] = useState(useSample ? '09:00' : '')
  const [callingEnd, setCallingEnd] = useState(useSample ? '17:00' : '')
  const [timezone, setTimezone] = useState('EST')
  const [cpm, setCpm] = useState(20)
  const [ringDuration, setRingDuration] = useState(30)
  const [maxCallDuration, setMaxCallDuration] = useState(300)
  const [amdAction, setAmdAction] = useState('hangup')
  const [callingDays, setCallingDays] = useState<string[]>(useSample ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'] : [])
  const [retryIntervals, setRetryIntervals] = useState(useSample ? '60,120,240' : '')
  const [callScript, setCallScript] = useState(useSample ? 'Hi {{first_name}}, this is Alex from Acme Solutions. I noticed {{company}} has been growing rapidly - we help teams like yours automate outbound sales. Do you have two minutes to hear how we could help?' : '')
  const [bookingLink, setBookingLink] = useState(useSample ? 'https://calendly.com/acme-sales/demo' : '')
  const [objectionStyle, setObjectionStyle] = useState('gentle')
  const [uploadedFile, setUploadedFile] = useState<string | null>(useSample ? 'west_coast_leads.csv' : null)

  const csvFields = ['first_name', 'last_name', 'email', 'phone', 'company', 'title', 'industry']
  const systemFields = ['First Name', 'Last Name', 'Email', 'Phone Number', 'Company', 'Job Title', 'Industry']
  const [fieldMap, setFieldMap] = useState<Record<string, string>>(
    useSample ? Object.fromEntries(csvFields.map((f, i) => [f, systemFields[i]])) : {}
  )
  const personalizationTokens = ['{{first_name}}', '{{last_name}}', '{{company}}', '{{title}}', '{{industry}}']

  const toggleDay = (d: string) => {
    setCallingDays(prev => prev.includes(d) ? prev.filter(x => x !== d) : [...prev, d])
  }

  const handleFileSelect = () => {
    setUploadedFile('uploaded_leads.csv')
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-foreground">Campaign Setup</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Configure and launch a new outbound campaign</p>
      </div>

      {/* Stepper */}
      <div className="flex items-center gap-1 overflow-x-auto pb-2">
        {steps.map((s, i) => (
          <div key={i} className="flex items-center">
            <button onClick={() => setStep(i)} className={cn('flex items-center gap-1.5 px-3 py-1.5 rounded-sm text-xs font-medium whitespace-nowrap transition-colors', i === step ? 'bg-blue-600 text-white' : i < step ? 'bg-emerald-100 text-emerald-700' : 'bg-secondary text-muted-foreground')}>
              <span className={cn('w-5 h-5 flex items-center justify-center rounded-full text-[10px] font-bold', i === step ? 'bg-white text-blue-600' : i < step ? 'bg-emerald-500 text-white' : 'bg-muted text-muted-foreground')}>
                {i < step ? <MdCheckCircle size={14} /> : i + 1}
              </span>
              <span className="hidden sm:inline">{s}</span>
            </button>
            {i < steps.length - 1 && <MdChevronRight className="text-muted-foreground mx-1 flex-shrink-0" size={16} />}
          </div>
        ))}
      </div>

      {/* Step Content */}
      <div className="rounded-sm border border-border bg-card p-6">
        {/* Step 0: Upload CSV */}
        {step === 0 && (
          <div className="space-y-4">
            <h2 className="font-semibold text-foreground">Upload Lead List</h2>
            <div onClick={handleFileSelect} className="border-2 border-dashed border-border rounded-sm p-12 text-center cursor-pointer hover:border-blue-400 hover:bg-blue-50/30 transition-colors">
              <MdUploadFile className="mx-auto text-muted-foreground mb-3" size={48} />
              <p className="text-sm font-medium text-foreground">Drop your CSV file here or click to browse</p>
              <p className="text-xs text-muted-foreground mt-1">Supports .csv files up to 50MB</p>
            </div>
            {uploadedFile && (
              <div className="rounded-sm border border-emerald-200 p-4 bg-emerald-50">
                <div className="flex items-center gap-2 mb-3">
                  <MdCheckCircle className="text-emerald-600" size={20} />
                  <span className="font-medium text-sm text-emerald-800">{uploadedFile}</span>
                </div>
                {useSample && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
                    <div><span className="text-muted-foreground">Total rows:</span> <span className="font-medium text-foreground">6,842</span></div>
                    <div><span className="text-muted-foreground">Valid:</span> <span className="font-medium text-emerald-700">6,531</span></div>
                    <div><span className="text-muted-foreground">Invalid:</span> <span className="font-medium text-red-600">203</span></div>
                    <div><span className="text-muted-foreground">Duplicates:</span> <span className="font-medium text-amber-600">108</span></div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Step 1: Map Fields */}
        {step === 1 && (
          <div className="space-y-4">
            <h2 className="font-semibold text-foreground">Map CSV Fields</h2>
            <p className="text-sm text-muted-foreground">Map your CSV columns to system fields</p>
            <div className="space-y-3">
              {csvFields.map(field => (
                <div key={field} className="flex items-center gap-4">
                  <div className="w-40 text-sm font-medium text-foreground bg-secondary px-3 py-2 rounded-sm">{field}</div>
                  <MdArrowForward className="text-muted-foreground flex-shrink-0" size={16} />
                  <select value={fieldMap[field] ?? ''} onChange={(e) => setFieldMap(prev => ({ ...prev, [field]: e.target.value }))} className="flex-1 border border-border rounded-sm px-3 py-2 text-sm bg-background text-foreground">
                    <option value="">-- Select --</option>
                    {systemFields.map(sf => <option key={sf} value={sf}>{sf}</option>)}
                  </select>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Step 2: DNC Review */}
        {step === 2 && (
          <div className="space-y-4">
            <h2 className="font-semibold text-foreground">DNC Scrub Results</h2>
            {useSample ? (
              <div className="rounded-sm border border-amber-200 p-6 bg-amber-50">
                <div className="flex items-center gap-3 mb-4">
                  <MdDoNotDisturb className="text-amber-600" size={24} />
                  <div>
                    <p className="font-semibold text-foreground">DNC Scrub Complete</p>
                    <p className="text-xs text-muted-foreground">Processed at 2026-02-24 08:30:00 EST</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
                  <div><span className="text-muted-foreground">Suppressed (Federal):</span> <span className="font-medium text-foreground">147</span></div>
                  <div><span className="text-muted-foreground">Suppressed (State):</span> <span className="font-medium text-foreground">83</span></div>
                  <div><span className="text-muted-foreground">Internal List:</span> <span className="font-medium text-foreground">29</span></div>
                  <div><span className="text-muted-foreground">Total Suppressed:</span> <span className="font-semibold text-red-600">259</span></div>
                  <div><span className="text-muted-foreground">Remaining Valid:</span> <span className="font-semibold text-emerald-700">6,272</span></div>
                  <div><span className="text-muted-foreground">Audit ID:</span> <span className="font-mono text-xs text-muted-foreground">DNC-2026-0224-001</span></div>
                </div>
              </div>
            ) : (
              <div className="text-center py-12 text-muted-foreground text-sm">Upload a CSV first to run DNC scrub. Enable Sample Data to see results.</div>
            )}
          </div>
        )}

        {/* Step 3: Configure Calling */}
        {step === 3 && (
          <div className="space-y-5">
            <h2 className="font-semibold text-foreground">Calling Configuration</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1 uppercase">Campaign Name</label>
                <input value={campaignName} onChange={(e) => setCampaignName(e.target.value)} className="w-full border border-border rounded-sm px-3 py-2 text-sm bg-background text-foreground" placeholder="e.g. Q1 SaaS Outreach" />
              </div>
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1 uppercase">Timezone</label>
                <select value={timezone} onChange={(e) => setTimezone(e.target.value)} className="w-full border border-border rounded-sm px-3 py-2 text-sm bg-background text-foreground">
                  {['EST', 'CST', 'MST', 'PST', 'UTC'].map(tz => <option key={tz}>{tz}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1 uppercase">Calling Window Start</label>
                <input type="time" value={callingStart} onChange={(e) => setCallingStart(e.target.value)} className="w-full border border-border rounded-sm px-3 py-2 text-sm bg-background text-foreground" />
              </div>
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1 uppercase">Calling Window End</label>
                <input type="time" value={callingEnd} onChange={(e) => setCallingEnd(e.target.value)} className="w-full border border-border rounded-sm px-3 py-2 text-sm bg-background text-foreground" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-2 uppercase">Calling Days</label>
              <div className="flex flex-wrap gap-2">
                {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => (
                  <button key={d} onClick={() => toggleDay(d)} className={cn('px-3 py-1.5 text-xs font-medium rounded-sm border transition-colors', callingDays.includes(d) ? 'bg-blue-600 text-white border-blue-600' : 'bg-background text-muted-foreground border-border hover:bg-secondary')}>
                    {d}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1 uppercase">Calls Per Minute (CPM): {cpm}</label>
                <input type="range" min={10} max={30} value={cpm} onChange={(e) => setCpm(Number(e.target.value))} className="w-full" />
                <div className="flex justify-between text-[10px] text-muted-foreground"><span>10</span><span>30</span></div>
              </div>
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1 uppercase">Ring Duration (sec)</label>
                <input type="number" value={ringDuration} onChange={(e) => setRingDuration(Number(e.target.value))} className="w-full border border-border rounded-sm px-3 py-2 text-sm bg-background text-foreground" />
              </div>
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1 uppercase">Max Call Duration (sec)</label>
                <input type="number" value={maxCallDuration} onChange={(e) => setMaxCallDuration(Number(e.target.value))} className="w-full border border-border rounded-sm px-3 py-2 text-sm bg-background text-foreground" />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1 uppercase">AMD Action</label>
                <select value={amdAction} onChange={(e) => setAmdAction(e.target.value)} className="w-full border border-border rounded-sm px-3 py-2 text-sm bg-background text-foreground">
                  <option value="hangup">Hang Up</option>
                  <option value="leave_voicemail">Leave Voicemail</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1 uppercase">Retry Intervals (min, comma-separated)</label>
                <input value={retryIntervals} onChange={(e) => setRetryIntervals(e.target.value)} className="w-full border border-border rounded-sm px-3 py-2 text-sm bg-background text-foreground" placeholder="e.g. 60,120,240" />
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Configure AI Agent */}
        {step === 4 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h2 className="font-semibold text-foreground">AI Agent Configuration</h2>
              <button onClick={() => setConfigDrawerOpen(true)} className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 text-white rounded-sm text-xs font-medium hover:bg-blue-700 transition-colors">
                <MdSmartToy size={16} /> Ask AI Assistant
              </button>
            </div>
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1 uppercase">Call Script / Persona</label>
              <textarea value={callScript} onChange={(e) => setCallScript(e.target.value)} rows={8} className="w-full border border-border rounded-sm px-3 py-2 text-sm bg-background text-foreground font-mono leading-relaxed" placeholder="Write your AI agent's call script here..." />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-2 uppercase">Personalization Tokens</label>
              <div className="flex flex-wrap gap-2">
                {personalizationTokens.map(token => (
                  <button key={token} onClick={() => setCallScript(prev => prev + ' ' + token)} className="px-2.5 py-1 bg-secondary text-secondary-foreground rounded-sm text-xs font-mono border border-border hover:bg-muted transition-colors">
                    {token}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1 uppercase">Objection Handling Style</label>
                <select value={objectionStyle} onChange={(e) => setObjectionStyle(e.target.value)} className="w-full border border-border rounded-sm px-3 py-2 text-sm bg-background text-foreground">
                  <option value="gentle">Gentle (one persistence attempt)</option>
                  <option value="assertive">Assertive (two persistence attempts)</option>
                  <option value="empathetic">Empathetic (acknowledge + reframe)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1 uppercase">Booking Link URL</label>
                <input value={bookingLink} onChange={(e) => setBookingLink(e.target.value)} className="w-full border border-border rounded-sm px-3 py-2 text-sm bg-background text-foreground" placeholder="https://calendly.com/..." />
              </div>
            </div>
          </div>
        )}

        {/* Step 5: Review & Launch */}
        {step === 5 && (
          <div className="space-y-4">
            <h2 className="font-semibold text-foreground">Review & Launch</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div className="space-y-2 rounded-sm border border-border p-4">
                <h3 className="text-xs uppercase text-muted-foreground font-semibold mb-2">Campaign Details</h3>
                <div className="flex justify-between"><span className="text-muted-foreground">Name:</span><span className="font-medium text-foreground">{campaignName || '--'}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">File:</span><span className="font-medium text-foreground">{uploadedFile || '--'}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Window:</span><span className="font-medium text-foreground">{callingStart || '--'} - {callingEnd || '--'} {timezone}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Days:</span><span className="font-medium text-foreground">{callingDays.length > 0 ? callingDays.join(', ') : '--'}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">CPM:</span><span className="font-medium text-foreground">{cpm}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Ring Duration:</span><span className="font-medium text-foreground">{ringDuration}s</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Max Call:</span><span className="font-medium text-foreground">{maxCallDuration}s</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">AMD:</span><span className="font-medium text-foreground">{amdAction}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Retry:</span><span className="font-medium text-foreground">{retryIntervals || '--'}</span></div>
              </div>
              <div className="space-y-2 rounded-sm border border-border p-4">
                <h3 className="text-xs uppercase text-muted-foreground font-semibold mb-2">AI Agent</h3>
                <div className="flex justify-between"><span className="text-muted-foreground">Objection Style:</span><span className="font-medium text-foreground capitalize">{objectionStyle}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Booking Link:</span><span className="font-medium text-foreground truncate max-w-[200px]">{bookingLink || '--'}</span></div>
                <div className="mt-2">
                  <span className="text-muted-foreground text-xs">Script Preview:</span>
                  <p className="text-xs mt-1 bg-secondary p-2 rounded-sm font-mono text-foreground leading-relaxed">{callScript ? (callScript.length > 200 ? callScript.slice(0, 200) + '...' : callScript) : '--'}</p>
                </div>
              </div>
            </div>
            <div className="flex gap-3 pt-2">
              <button className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-sm text-sm font-medium hover:bg-blue-700 transition-colors">Launch Now</button>
              <button className="flex-1 px-4 py-2.5 bg-secondary text-secondary-foreground rounded-sm text-sm font-medium hover:bg-muted border border-border transition-colors">Schedule for Later</button>
            </div>
          </div>
        )}
      </div>

      {/* Step navigation */}
      <div className="flex justify-between">
        <button onClick={() => setStep(Math.max(0, step - 1))} disabled={step === 0} className="flex items-center gap-1 px-4 py-2 bg-secondary text-secondary-foreground rounded-sm text-sm font-medium disabled:opacity-40 hover:bg-muted transition-colors">
          <MdArrowBack size={16} /> Previous
        </button>
        <button onClick={() => setStep(Math.min(steps.length - 1, step + 1))} disabled={step === steps.length - 1} className="flex items-center gap-1 px-4 py-2 bg-blue-600 text-white rounded-sm text-sm font-medium disabled:opacity-40 hover:bg-blue-700 transition-colors">
          Next <MdArrowForward size={16} />
        </button>
      </div>

      <ChatDrawer open={configDrawerOpen} onClose={() => setConfigDrawerOpen(false)} agentId={CONFIG_AGENT_ID} agentName="Campaign Configuration Agent" />
    </div>
  )
}

// ===== SCREEN 3: LIVE MONITOR =====
function LiveMonitorScreen({ useSample }: { useSample: boolean }) {
  const [voiceConnected, setVoiceConnected] = useState(false)
  const [voiceTranscript, setVoiceTranscript] = useState<string[]>([])
  const [isListening, setIsListening] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [callStatus, setCallStatus] = useState<'idle' | 'connecting' | 'active' | 'ended'>('idle')
  const wsRef = useRef<WebSocket | null>(null)
  const audioContextRef = useRef<AudioContext | null>(null)
  const processorRef = useRef<ScriptProcessorNode | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const nextPlayTimeRef = useRef(0)
  const sampleRateRef = useRef(24000)
  const isMutedRef = useRef(false)

  useEffect(() => {
    isMutedRef.current = isMuted
  }, [isMuted])

  const [campaignPaused, setCampaignPaused] = useState(false)

  const startVoiceCall = async () => {
    setCallStatus('connecting')
    setVoiceTranscript([])
    try {
      const res = await fetch('https://voice-sip.studio.lyzr.ai/session/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ agentId: VOICE_AGENT_ID })
      })
      const data = await res.json()
      sampleRateRef.current = data?.audioConfig?.sampleRate || 24000

      const ws = new WebSocket(data.wsUrl)
      wsRef.current = ws

      const audioCtx = new AudioContext({ sampleRate: sampleRateRef.current })
      audioContextRef.current = audioCtx
      nextPlayTimeRef.current = audioCtx.currentTime

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data)
          if (msg.type === 'audio' && msg.audio) {
            const raw = atob(msg.audio)
            const arr = new Uint8Array(raw.length)
            for (let i = 0; i < raw.length; i++) arr[i] = raw.charCodeAt(i)
            const pcm16 = new Int16Array(arr.buffer)
            const float32 = new Float32Array(pcm16.length)
            for (let i = 0; i < pcm16.length; i++) float32[i] = pcm16[i] / 32768

            const buffer = audioCtx.createBuffer(1, float32.length, sampleRateRef.current)
            buffer.copyToChannel(float32, 0)
            const source = audioCtx.createBufferSource()
            source.buffer = buffer
            source.connect(audioCtx.destination)

            const now = audioCtx.currentTime
            const startTime = Math.max(now, nextPlayTimeRef.current)
            source.start(startTime)
            nextPlayTimeRef.current = startTime + buffer.duration
          } else if (msg.type === 'transcript') {
            const text = msg.text || msg.transcript || ''
            if (text) setVoiceTranscript(prev => [...prev, text])
          } else if (msg.type === 'clear') {
            nextPlayTimeRef.current = audioCtx.currentTime
          } else if (msg.type === 'error') {
            setVoiceTranscript(prev => [...prev, '[Error: ' + (msg.message || 'Unknown') + ']'])
          }
        } catch {
          // ignore parse errors
        }
      }

      ws.onopen = async () => {
        setVoiceConnected(true)
        setCallStatus('active')
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: { sampleRate: sampleRateRef.current, channelCount: 1, echoCancellation: true, noiseSuppression: true }
        })
        streamRef.current = stream
        const source = audioCtx.createMediaStreamSource(stream)
        const processor = audioCtx.createScriptProcessor(4096, 1, 1)
        processorRef.current = processor

        const silentGain = audioCtx.createGain()
        silentGain.gain.value = 0
        silentGain.connect(audioCtx.destination)

        source.connect(processor)
        processor.connect(silentGain)

        processor.onaudioprocess = (e) => {
          if (ws.readyState !== WebSocket.OPEN || isMutedRef.current) return
          const input = e.inputBuffer.getChannelData(0)
          const pcm16 = new Int16Array(input.length)
          for (let i = 0; i < input.length; i++) {
            const s = Math.max(-1, Math.min(1, input[i]))
            pcm16[i] = s < 0 ? s * 0x8000 : s * 0x7FFF
          }
          const bytes = new Uint8Array(pcm16.buffer)
          let binary = ''
          for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i])
          const b64 = btoa(binary)
          ws.send(JSON.stringify({ type: 'audio', audio: b64, sampleRate: sampleRateRef.current }))
        }
        setIsListening(true)
      }

      ws.onclose = () => {
        setVoiceConnected(false)
        setIsListening(false)
        setCallStatus('ended')
      }

      ws.onerror = () => {
        setCallStatus('idle')
        setVoiceConnected(false)
      }
    } catch (err) {
      console.error('Voice call failed:', err)
      setCallStatus('idle')
    }
  }

  const endVoiceCall = () => {
    wsRef.current?.close()
    processorRef.current?.disconnect()
    streamRef.current?.getTracks().forEach(t => t.stop())
    audioContextRef.current?.close()
    wsRef.current = null
    audioContextRef.current = null
    processorRef.current = null
    streamRef.current = null
    setVoiceConnected(false)
    setIsListening(false)
    setCallStatus('ended')
    nextPlayTimeRef.current = 0
  }

  useEffect(() => {
    return () => {
      wsRef.current?.close()
      processorRef.current?.disconnect()
      streamRef.current?.getTracks().forEach(t => t.stop())
      audioContextRef.current?.close()
    }
  }, [])

  const queueCompletion = useSample ? 67 : 0
  const eta = useSample ? '1h 42m' : '--'

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-semibold text-foreground">Live Campaign Monitor</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{useSample ? 'Q1 SaaS Outreach - Active' : 'No active campaign'}</p>
        </div>
        {useSample && (
          <button onClick={() => setCampaignPaused(p => !p)} className={cn('flex items-center gap-2 px-4 py-2 rounded-sm text-sm font-medium transition-colors', campaignPaused ? 'bg-emerald-600 text-white hover:bg-emerald-700' : 'bg-amber-500 text-white hover:bg-amber-600')}>
            {campaignPaused ? <><MdPlayArrow size={18} /> Resume Campaign</> : <><MdPause size={18} /> Pause Campaign</>}
          </button>
        )}
      </div>

      {/* Top Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <MetricCard label="Dialled" value={useSample ? '3,412' : '0'} icon={<MdCallMade size={18} />} />
        <MetricCard label="Connected" value={useSample ? '1,847' : '0'} icon={<MdCallReceived size={18} />} accent />
        <MetricCard label="No Answer" value={useSample ? '982' : '0'} icon={<MdPhoneDisabled size={18} />} />
        <MetricCard label="Meetings" value={useSample ? '142' : '0'} icon={<MdPeople size={18} />} accent />
        <MetricCard label="Opt-Outs" value={useSample ? '47' : '0'} icon={<MdDoNotDisturb size={18} />} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Active Calls */}
        <div className="lg:col-span-2 rounded-sm border border-border bg-card">
          <div className="px-4 py-3 border-b border-border flex items-center justify-between">
            <h3 className="font-semibold text-sm text-foreground">Active Calls</h3>
            <span className="text-xs text-muted-foreground">{useSample ? '4 calls in progress' : 'No active calls'}</span>
          </div>
          {useSample ? (
            <div className="divide-y divide-border">
              {DEMO_ACTIVE_CALLS.map(call => (
                <div key={call.id} className="flex items-center justify-between px-4 py-3 hover:bg-gray-50/50 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className={cn('w-2 h-2 rounded-full flex-shrink-0', call.status === 'Connected' ? 'bg-emerald-500 animate-pulse' : call.status === 'Ringing' ? 'bg-amber-500 animate-pulse' : 'bg-gray-400')} />
                    <div>
                      <p className="text-sm font-medium text-foreground">{call.prospect}</p>
                      <p className="text-xs text-muted-foreground">{call.phone}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <StatusBadge status={call.status} />
                    <span className="text-xs font-mono text-muted-foreground">{call.duration}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center text-sm text-muted-foreground">No active calls. Enable Sample Data to see demo calls.</div>
          )}
        </div>

        {/* Queue Progress */}
        <div className="rounded-sm border border-border bg-card p-4">
          <h3 className="font-semibold text-sm text-foreground mb-4">Queue Progress</h3>
          <div className="flex items-center justify-center mb-4">
            <div className="relative w-32 h-32">
              <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 120 120">
                <circle cx="60" cy="60" r="52" fill="none" stroke="hsl(220,10%,90%)" strokeWidth="10" />
                <circle cx="60" cy="60" r="52" fill="none" stroke="hsl(220,75%,50%)" strokeWidth="10" strokeDasharray={`${2 * Math.PI * 52}`} strokeDashoffset={`${2 * Math.PI * 52 * (1 - queueCompletion / 100)}`} strokeLinecap="round" />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <p className="text-2xl font-bold text-foreground">{queueCompletion}%</p>
                  <p className="text-[10px] text-muted-foreground uppercase">Complete</p>
                </div>
              </div>
            </div>
          </div>
          <div className="text-center text-sm text-muted-foreground">
            <p>ETA: <span className="font-medium text-foreground">{eta}</span></p>
          </div>
        </div>
      </div>

      {/* Voice Agent Section */}
      <div className="rounded-sm border border-border bg-card">
        <div className="px-4 py-3 border-b border-border flex items-center gap-2">
          <MdRecordVoiceOver className="text-blue-600" size={20} />
          <h3 className="font-semibold text-sm text-foreground">Sales Voice Agent - Test Call</h3>
        </div>
        <div className="p-4 space-y-4">
          <p className="text-xs text-muted-foreground">Test the AI sales agent voice call. The agent will introduce itself, follow your configured script, handle objections, and attempt to book meetings.</p>
          <div className="flex items-center gap-3 flex-wrap">
            {(callStatus === 'idle' || callStatus === 'ended') && (
              <button onClick={startVoiceCall} className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 text-white rounded-sm text-sm font-medium hover:bg-emerald-700 transition-colors">
                <MdPhone size={18} /> Start Test Call
              </button>
            )}
            {callStatus === 'connecting' && (
              <button disabled className="flex items-center gap-2 px-5 py-2.5 bg-amber-500 text-white rounded-sm text-sm font-medium opacity-80">
                <MdGraphicEq className="animate-pulse" size={18} /> Connecting...
              </button>
            )}
            {callStatus === 'active' && (
              <>
                <button onClick={endVoiceCall} className="flex items-center gap-2 px-5 py-2.5 bg-red-600 text-white rounded-sm text-sm font-medium hover:bg-red-700 transition-colors">
                  <MdPhoneDisabled size={18} /> End Call
                </button>
                <button onClick={() => setIsMuted(m => !m)} className={cn('flex items-center gap-1.5 px-3 py-2.5 rounded-sm text-sm font-medium border transition-colors', isMuted ? 'bg-red-100 text-red-700 border-red-200' : 'bg-secondary text-secondary-foreground border-border hover:bg-muted')}>
                  {isMuted ? <MdMicOff size={18} /> : <MdMic size={18} />} {isMuted ? 'Unmute' : 'Mute'}
                </button>
              </>
            )}
            {voiceConnected && (
              <div className="flex items-center gap-1.5 text-xs text-emerald-600">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Connected
              </div>
            )}
            {callStatus === 'ended' && !voiceConnected && (
              <span className="text-xs text-muted-foreground">Call ended</span>
            )}
          </div>

          {/* Transcript */}
          <div className="rounded-sm border border-border bg-background p-3 max-h-48 overflow-y-auto">
            <p className="text-xs font-medium text-muted-foreground uppercase mb-2">Live Transcript</p>
            {voiceTranscript.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                {callStatus === 'active' ? 'Listening... speak to see transcript here.' : 'Start a test call to begin conversation with the AI agent.'}
              </p>
            ) : (
              <div className="space-y-1">
                {voiceTranscript.map((t, i) => (
                  <p key={i} className="text-sm text-foreground">{t}</p>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

// ===== SCREEN 4: ANALYTICS =====
function AnalyticsScreen({ useSample }: { useSample: boolean }) {
  const [tab, setTab] = useState('summary')
  const [analyticsDrawerOpen, setAnalyticsDrawerOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const tabs = ['Summary', 'Call Details', 'Retry Analysis', 'AI Performance', 'Heatmap', 'DNC Audit']
  const tabKeys = ['summary', 'calls', 'retry', 'ai', 'heatmap', 'dnc']

  const filteredCalls = useSample ? DEMO_CALL_DETAILS.filter(c =>
    c.prospect.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.outcome.toLowerCase().includes(searchQuery.toLowerCase())
  ) : []

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-semibold text-foreground">Analytics & Reports</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Campaign performance insights</p>
        </div>
        <button onClick={() => setAnalyticsDrawerOpen(true)} className="flex items-center gap-1.5 px-3 py-2 bg-blue-600 text-white rounded-sm text-xs font-medium hover:bg-blue-700 transition-colors">
          <MdSmartToy size={16} /> Ask About Results
        </button>
      </div>

      {/* Tab bar */}
      <div className="flex gap-1 overflow-x-auto pb-1">
        {tabs.map((t, i) => (
          <button key={tabKeys[i]} onClick={() => setTab(tabKeys[i])} className={cn('px-3 py-1.5 text-xs font-medium rounded-sm whitespace-nowrap transition-colors', tab === tabKeys[i] ? 'bg-blue-600 text-white' : 'bg-secondary text-secondary-foreground hover:bg-muted')}>
            {t}
          </button>
        ))}
      </div>

      <div className="rounded-sm border border-border bg-card p-4 min-h-[400px]">
        {/* SUMMARY */}
        {tab === 'summary' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <MetricCard label="Total Calls" value={useSample ? '12,480' : '0'} icon={<MdCallMade size={18} />} />
              <MetricCard label="Connect Rate" value={useSample ? '35.2%' : '0%'} icon={<MdTrendingUp size={18} />} accent />
              <MetricCard label="Meetings Booked" value={useSample ? '359' : '0'} icon={<MdPeople size={18} />} accent />
              <MetricCard label="Conversion" value={useSample ? '8.2%' : '0%'} icon={<MdAnalytics size={18} />} />
            </div>
            {useSample ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div>
                  <h4 className="text-sm font-semibold text-foreground mb-3">Connect Rate by Day</h4>
                  <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={DEMO_CONNECT_RATE_DATA}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(220,15%,88%)" />
                      <XAxis dataKey="day" tick={{ fontSize: 12, fill: 'hsl(220,12%,50%)' }} />
                      <YAxis tick={{ fontSize: 12, fill: 'hsl(220,12%,50%)' }} />
                      <Tooltip contentStyle={{ borderRadius: '2px', border: '1px solid hsl(220,15%,88%)', fontSize: '12px' }} />
                      <Bar dataKey="rate" fill={CHART_COLORS[0]} name="Connect %" radius={[2, 2, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-foreground mb-3">Meetings by Day</h4>
                  <ResponsiveContainer width="100%" height={250}>
                    <LineChart data={DEMO_CONNECT_RATE_DATA}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(220,15%,88%)" />
                      <XAxis dataKey="day" tick={{ fontSize: 12, fill: 'hsl(220,12%,50%)' }} />
                      <YAxis tick={{ fontSize: 12, fill: 'hsl(220,12%,50%)' }} />
                      <Tooltip contentStyle={{ borderRadius: '2px', border: '1px solid hsl(220,15%,88%)', fontSize: '12px' }} />
                      <Line type="monotone" dataKey="meetings" stroke={CHART_COLORS[1]} strokeWidth={2} dot={{ r: 4 }} name="Meetings" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            ) : (
              <div className="py-12 text-center text-sm text-muted-foreground">Enable Sample Data to view analytics charts.</div>
            )}
          </div>
        )}

        {/* CALL DETAILS */}
        {tab === 'calls' && (
          <div className="space-y-4">
            <div className="flex items-center gap-3 flex-wrap">
              <div className="relative flex-1 min-w-[200px] max-w-sm">
                <MdSearch className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                <input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search calls..." className="w-full border border-border rounded-sm pl-8 pr-3 py-2 text-sm bg-background text-foreground" />
              </div>
              <button className="flex items-center gap-1 px-3 py-2 bg-secondary text-secondary-foreground rounded-sm text-xs font-medium border border-border hover:bg-muted transition-colors">
                <MdDownload size={14} /> Export CSV
              </button>
            </div>
            {useSample ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-gray-50">
                      <th className="text-left px-3 py-2 text-xs font-medium text-muted-foreground uppercase">Prospect</th>
                      <th className="text-left px-3 py-2 text-xs font-medium text-muted-foreground uppercase">Phone</th>
                      <th className="text-left px-3 py-2 text-xs font-medium text-muted-foreground uppercase">Duration</th>
                      <th className="text-left px-3 py-2 text-xs font-medium text-muted-foreground uppercase">Outcome</th>
                      <th className="text-left px-3 py-2 text-xs font-medium text-muted-foreground uppercase">Sentiment</th>
                      <th className="text-center px-3 py-2 text-xs font-medium text-muted-foreground uppercase">Attempt</th>
                      <th className="text-left px-3 py-2 text-xs font-medium text-muted-foreground uppercase">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredCalls.map(c => (
                      <tr key={c.id} className="border-b border-border hover:bg-gray-50/50 transition-colors">
                        <td className="px-3 py-2.5 font-medium text-foreground">{c.prospect}</td>
                        <td className="px-3 py-2.5 text-muted-foreground font-mono text-xs">{c.phone}</td>
                        <td className="px-3 py-2.5 text-foreground">{c.duration}</td>
                        <td className="px-3 py-2.5">
                          <span className={cn('inline-block px-2 py-0.5 text-xs rounded-sm font-medium', c.outcome === 'Meeting Booked' ? 'bg-emerald-100 text-emerald-700' : c.outcome === 'Opt-Out' ? 'bg-red-100 text-red-700' : c.outcome === 'Follow-Up' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600')}>
                            {c.outcome}
                          </span>
                        </td>
                        <td className="px-3 py-2.5">
                          <span className={cn('text-xs font-medium', c.sentiment === 'Positive' ? 'text-emerald-600' : c.sentiment === 'Negative' ? 'text-red-600' : 'text-muted-foreground')}>
                            {c.sentiment}
                          </span>
                        </td>
                        <td className="px-3 py-2.5 text-center text-foreground">{c.attempt}</td>
                        <td className="px-3 py-2.5 text-muted-foreground text-xs">{c.date}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {filteredCalls.length === 0 && (
                  <div className="py-8 text-center text-sm text-muted-foreground">No matching calls found.</div>
                )}
              </div>
            ) : (
              <div className="py-12 text-center text-sm text-muted-foreground">No call data. Enable Sample Data.</div>
            )}
          </div>
        )}

        {/* RETRY ANALYSIS */}
        {tab === 'retry' && (
          <div className="space-y-4">
            <h3 className="font-semibold text-foreground text-sm">Retry Effectiveness</h3>
            {useSample ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div>
                  <ResponsiveContainer width="100%" height={280}>
                    <BarChart data={DEMO_RETRY_DATA} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(220,15%,88%)" />
                      <XAxis type="number" tick={{ fontSize: 12, fill: 'hsl(220,12%,50%)' }} />
                      <YAxis dataKey="label" type="category" width={80} tick={{ fontSize: 12, fill: 'hsl(220,12%,50%)' }} />
                      <Tooltip contentStyle={{ borderRadius: '2px', border: '1px solid hsl(220,15%,88%)', fontSize: '12px' }} />
                      <Bar dataKey="connectRate" fill={CHART_COLORS[0]} name="Connect %" radius={[0, 2, 2, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-3">
                  {DEMO_RETRY_DATA.map((r, i) => (
                    <div key={i} className="rounded-sm border border-border p-3 flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-foreground">{r.label}</p>
                        <p className="text-xs text-muted-foreground">{r.meetings} meetings booked</p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-foreground">{r.connectRate}%</p>
                        <p className="text-xs text-muted-foreground">connect rate</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="py-12 text-center text-sm text-muted-foreground">No retry data. Enable Sample Data.</div>
            )}
          </div>
        )}

        {/* AI PERFORMANCE */}
        {tab === 'ai' && (
          <div className="space-y-6">
            {useSample ? (
              <>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div>
                    <h4 className="text-sm font-semibold text-foreground mb-3">Objection Breakdown</h4>
                    <ResponsiveContainer width="100%" height={280}>
                      <BarChart data={DEMO_OBJECTIONS} layout="vertical">
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(220,15%,88%)" />
                        <XAxis type="number" tick={{ fontSize: 12, fill: 'hsl(220,12%,50%)' }} />
                        <YAxis dataKey="type" type="category" width={130} tick={{ fontSize: 11, fill: 'hsl(220,12%,50%)' }} />
                        <Tooltip contentStyle={{ borderRadius: '2px', border: '1px solid hsl(220,15%,88%)', fontSize: '12px' }} />
                        <Bar dataKey="count" fill={CHART_COLORS[2]} name="Count" radius={[0, 2, 2, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-foreground mb-3">Sentiment Distribution</h4>
                    <ResponsiveContainer width="100%" height={280}>
                      <PieChart>
                        <Pie data={DEMO_SENTIMENT} cx="50%" cy="50%" outerRadius={100} innerRadius={50} dataKey="value" label={({ name, value }: { name: string; value: number }) => `${name}: ${value}%`} labelLine={true}>
                          {DEMO_SENTIMENT.map((_, i) => (
                            <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip contentStyle={{ borderRadius: '2px', border: '1px solid hsl(220,15%,88%)', fontSize: '12px' }} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-foreground mb-3">Script Completion Funnel</h4>
                  <div className="space-y-2">
                    {DEMO_FUNNEL.map((stage, i) => (
                      <div key={i} className="flex items-center gap-3">
                        <span className="text-xs text-muted-foreground w-32 text-right flex-shrink-0">{stage.stage}</span>
                        <div className="flex-1 bg-muted rounded-sm h-7 relative overflow-hidden">
                          <div className="absolute inset-y-0 left-0 rounded-sm flex items-center px-2" style={{ width: `${stage.value}%`, backgroundColor: CHART_COLORS[i % CHART_COLORS.length] }}>
                            <span className="text-xs font-medium text-white">{stage.value}%</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <div className="py-12 text-center text-sm text-muted-foreground">No AI performance data. Enable Sample Data.</div>
            )}
          </div>
        )}

        {/* HEATMAP */}
        {tab === 'heatmap' && (
          <div className="space-y-4">
            <h3 className="font-semibold text-foreground text-sm">Connect Rate Heatmap (Hour x Day of Week)</h3>
            {useSample ? (
              <div className="overflow-x-auto">
                <div className="min-w-[700px]">
                  <div className="flex items-end mb-1">
                    <div className="w-12" />
                    {Array.from({ length: 24 }, (_, h) => (
                      <div key={h} className="flex-1 text-center text-[9px] text-muted-foreground">{h}</div>
                    ))}
                  </div>
                  {DAYS_OF_WEEK.map((day, di) => (
                    <div key={day} className="flex items-center">
                      <div className="w-12 text-xs font-medium text-muted-foreground pr-2 text-right">{day}</div>
                      {Array.isArray(DEMO_HEATMAP[di]) && DEMO_HEATMAP[di].map((val, hi) => {
                        const intensity = Math.min(val / 44, 1)
                        const bg = intensity === 0 ? 'hsl(220,10%,94%)' : `hsla(220,75%,50%,${0.1 + intensity * 0.8})`
                        return (
                          <div key={hi} className="flex-1 aspect-square m-px rounded-[1px] flex items-center justify-center" style={{ backgroundColor: bg }} title={`${day} ${hi}:00 - ${val}%`}>
                            <span className={cn('text-[8px] font-medium', intensity > 0.5 ? 'text-white' : 'text-muted-foreground')}>{val > 0 ? val : ''}</span>
                          </div>
                        )
                      })}
                    </div>
                  ))}
                  <div className="flex items-center gap-2 mt-3 justify-end">
                    <span className="text-[10px] text-muted-foreground">Low</span>
                    <div className="flex gap-px">
                      {[0.1, 0.3, 0.5, 0.7, 0.9].map((o, i) => (
                        <div key={i} className="w-4 h-3 rounded-[1px]" style={{ backgroundColor: `hsla(220,75%,50%,${o})` }} />
                      ))}
                    </div>
                    <span className="text-[10px] text-muted-foreground">High</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="py-12 text-center text-sm text-muted-foreground">No heatmap data. Enable Sample Data.</div>
            )}
          </div>
        )}

        {/* DNC AUDIT */}
        {tab === 'dnc' && (
          <div className="space-y-4">
            <h3 className="font-semibold text-foreground text-sm">DNC Scrub Audit Log</h3>
            {useSample ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-gray-50">
                      <th className="text-left px-3 py-2 text-xs font-medium text-muted-foreground uppercase">Phone</th>
                      <th className="text-left px-3 py-2 text-xs font-medium text-muted-foreground uppercase">Source</th>
                      <th className="text-left px-3 py-2 text-xs font-medium text-muted-foreground uppercase">Scrub Date</th>
                      <th className="text-left px-3 py-2 text-xs font-medium text-muted-foreground uppercase">Campaign</th>
                    </tr>
                  </thead>
                  <tbody>
                    {DEMO_DNC_LOG.map((d, i) => (
                      <tr key={i} className="border-b border-border hover:bg-gray-50/50 transition-colors">
                        <td className="px-3 py-2.5 font-mono text-xs text-foreground">{d.phone}</td>
                        <td className="px-3 py-2.5 text-foreground">{d.source}</td>
                        <td className="px-3 py-2.5 text-muted-foreground">{d.scrubDate}</td>
                        <td className="px-3 py-2.5 text-foreground">{d.campaign}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="py-12 text-center text-sm text-muted-foreground">No DNC audit records. Enable Sample Data.</div>
            )}
          </div>
        )}
      </div>

      <ChatDrawer open={analyticsDrawerOpen} onClose={() => setAnalyticsDrawerOpen(false)} agentId={ANALYTICS_AGENT_ID} agentName="Campaign Analytics Agent" />
    </div>
  )
}

// ===== SCREEN 5: SETTINGS =====
function SettingsScreen({ useSample }: { useSample: boolean }) {
  const [twilioSid, setTwilioSid] = useState(useSample ? 'AC1234567890abcdef1234567890abcd' : '')
  const [twilioToken, setTwilioToken] = useState(useSample ? 'your-auth-token-here' : '')
  const [callerPool, setCallerPool] = useState(useSample ? '+14155551234, +14155555678, +14155559012' : '')
  const [dncProvider, setDncProvider] = useState(useSample ? 'Gryphon' : '')
  const [defaultWindowStart, setDefaultWindowStart] = useState(useSample ? '09:00' : '')
  const [defaultWindowEnd, setDefaultWindowEnd] = useState(useSample ? '17:00' : '')
  const [defaultRetry, setDefaultRetry] = useState(useSample ? '60,120,240' : '')
  const [recordingRetention, setRecordingRetention] = useState(useSample ? '90' : '')
  const [suppressionSearch, setSuppressionSearch] = useState('')
  const [newSuppression, setNewSuppression] = useState('')
  const [suppressionList, setSuppressionList] = useState<string[]>(useSample ? ['+14155550001', '+14155550002', '+14155550003'] : [])
  const [saveMsg, setSaveMsg] = useState('')

  const filteredSuppression = suppressionList.filter(p => p.includes(suppressionSearch))

  const addSuppression = () => {
    if (newSuppression.trim() && !suppressionList.includes(newSuppression.trim())) {
      setSuppressionList(prev => [...prev, newSuppression.trim()])
      setNewSuppression('')
    }
  }

  const removeSuppression = (phone: string) => {
    setSuppressionList(prev => prev.filter(p => p !== phone))
  }

  const handleSave = () => {
    setSaveMsg('Settings saved successfully.')
    setTimeout(() => setSaveMsg(''), 3000)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-foreground">Settings</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Platform configuration and defaults</p>
      </div>

      {/* Twilio */}
      <div className="rounded-sm border border-border bg-card p-5 space-y-4">
        <h2 className="font-semibold text-foreground text-sm flex items-center gap-2"><MdPhone size={18} className="text-blue-600" /> Twilio Configuration</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-muted-foreground mb-1 uppercase">Account SID</label>
            <input value={twilioSid} onChange={(e) => setTwilioSid(e.target.value)} className="w-full border border-border rounded-sm px-3 py-2 text-sm bg-background text-foreground font-mono" placeholder="ACxxxxxxxxxx" />
          </div>
          <div>
            <label className="block text-xs font-medium text-muted-foreground mb-1 uppercase">Auth Token</label>
            <input type="password" value={twilioToken} onChange={(e) => setTwilioToken(e.target.value)} className="w-full border border-border rounded-sm px-3 py-2 text-sm bg-background text-foreground" placeholder="Enter auth token" />
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium text-muted-foreground mb-1 uppercase">Caller ID Pool (comma-separated)</label>
          <input value={callerPool} onChange={(e) => setCallerPool(e.target.value)} className="w-full border border-border rounded-sm px-3 py-2 text-sm bg-background text-foreground" placeholder="+1415555xxxx, +1415555yyyy" />
        </div>
      </div>

      {/* DNC Provider */}
      <div className="rounded-sm border border-border bg-card p-5 space-y-4">
        <h2 className="font-semibold text-foreground text-sm flex items-center gap-2"><MdDoNotDisturb size={18} className="text-blue-600" /> DNC Provider Settings</h2>
        <div>
          <label className="block text-xs font-medium text-muted-foreground mb-1 uppercase">Provider</label>
          <select value={dncProvider} onChange={(e) => setDncProvider(e.target.value)} className="w-full border border-border rounded-sm px-3 py-2 text-sm bg-background text-foreground max-w-xs">
            <option value="">Select Provider</option>
            <option value="Gryphon">Gryphon</option>
            <option value="Contact Center Compliance">Contact Center Compliance</option>
            <option value="DNC.com">DNC.com</option>
          </select>
        </div>
      </div>

      {/* Defaults */}
      <div className="rounded-sm border border-border bg-card p-5 space-y-4">
        <h2 className="font-semibold text-foreground text-sm flex items-center gap-2"><MdSettings size={18} className="text-blue-600" /> Defaults</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-muted-foreground mb-1 uppercase">Default Window Start</label>
            <input type="time" value={defaultWindowStart} onChange={(e) => setDefaultWindowStart(e.target.value)} className="w-full border border-border rounded-sm px-3 py-2 text-sm bg-background text-foreground" />
          </div>
          <div>
            <label className="block text-xs font-medium text-muted-foreground mb-1 uppercase">Default Window End</label>
            <input type="time" value={defaultWindowEnd} onChange={(e) => setDefaultWindowEnd(e.target.value)} className="w-full border border-border rounded-sm px-3 py-2 text-sm bg-background text-foreground" />
          </div>
          <div>
            <label className="block text-xs font-medium text-muted-foreground mb-1 uppercase">Default Retry Intervals (min)</label>
            <input value={defaultRetry} onChange={(e) => setDefaultRetry(e.target.value)} className="w-full border border-border rounded-sm px-3 py-2 text-sm bg-background text-foreground" placeholder="60,120,240" />
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium text-muted-foreground mb-1 uppercase">Recording Retention (days)</label>
          <input type="number" value={recordingRetention} onChange={(e) => setRecordingRetention(e.target.value)} className="w-full max-w-xs border border-border rounded-sm px-3 py-2 text-sm bg-background text-foreground" />
        </div>
      </div>

      {/* Internal Suppression */}
      <div className="rounded-sm border border-border bg-card p-5 space-y-4">
        <h2 className="font-semibold text-foreground text-sm flex items-center gap-2"><MdDoNotDisturb size={18} className="text-blue-600" /> Internal Suppression List</h2>
        <div className="flex gap-2 flex-wrap">
          <div className="relative flex-1 min-w-[180px] max-w-sm">
            <MdSearch className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
            <input value={suppressionSearch} onChange={(e) => setSuppressionSearch(e.target.value)} placeholder="Search phone numbers..." className="w-full border border-border rounded-sm pl-8 pr-3 py-2 text-sm bg-background text-foreground" />
          </div>
          <div className="flex gap-2">
            <input value={newSuppression} onChange={(e) => setNewSuppression(e.target.value)} placeholder="+1XXXXXXXXXX" className="border border-border rounded-sm px-3 py-2 text-sm bg-background text-foreground w-40" onKeyDown={(e) => e.key === 'Enter' && addSuppression()} />
            <button onClick={addSuppression} className="px-3 py-2 bg-blue-600 text-white rounded-sm text-xs font-medium hover:bg-blue-700 transition-colors">
              <MdAdd size={16} />
            </button>
          </div>
        </div>
        {filteredSuppression.length > 0 ? (
          <div className="divide-y divide-border border border-border rounded-sm max-h-48 overflow-y-auto">
            {filteredSuppression.map(phone => (
              <div key={phone} className="flex items-center justify-between px-3 py-2 text-sm hover:bg-gray-50/50 transition-colors">
                <span className="font-mono text-foreground">{phone}</span>
                <button onClick={() => removeSuppression(phone)} className="text-red-500 hover:text-red-700 p-1"><MdDelete size={16} /></button>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground text-center py-4">{suppressionList.length === 0 ? 'No suppressed numbers.' : 'No matches found.'}</p>
        )}
      </div>

      <div className="flex items-center justify-end gap-3">
        {saveMsg && <span className="text-sm text-emerald-600">{saveMsg}</span>}
        <button onClick={handleSave} className="px-6 py-2 bg-blue-600 text-white rounded-sm text-sm font-medium hover:bg-blue-700 transition-colors">Save Settings</button>
      </div>
    </div>
  )
}

// ===== AGENT INFO PANEL =====
function AgentInfoPanel({ activeAgentId }: { activeAgentId: string | null }) {
  const agents = [
    { id: VOICE_AGENT_ID, name: 'Sales Voice Agent', purpose: 'Live outbound voice calls', type: 'voice' as const },
    { id: CONFIG_AGENT_ID, name: 'Campaign Configuration Agent', purpose: 'Script & setup assistance', type: 'json' as const },
    { id: ANALYTICS_AGENT_ID, name: 'Campaign Analytics Agent', purpose: 'Performance insights', type: 'json' as const },
  ]
  return (
    <div className="rounded-sm border border-border bg-card p-4 mt-6">
      <h3 className="text-xs font-semibold text-muted-foreground uppercase mb-3">AI Agents</h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {agents.map(a => (
          <div key={a.id} className="flex items-center gap-2 text-sm border border-border rounded-sm px-3 py-2">
            <span className={cn('w-2 h-2 rounded-full flex-shrink-0', activeAgentId === a.id ? 'bg-emerald-500 animate-pulse' : 'bg-gray-300')} />
            <div className="min-w-0 flex-1">
              <p className="font-medium text-foreground text-xs">{a.name}</p>
              <p className="text-[10px] text-muted-foreground truncate">{a.purpose}</p>
            </div>
            <span className={cn('text-[10px] px-1.5 py-0.5 rounded-sm font-medium flex-shrink-0', a.type === 'voice' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700')}>{a.type}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

// ===== MAIN PAGE =====
export default function Page() {
  const [screen, setScreen] = useState<ScreenId>('dashboard')
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [useSample, setUseSample] = useState(false)
  const [activeAgentId] = useState<string | null>(null)

  return (
    <InlineErrorBoundary>
      <div style={THEME_VARS} className="min-h-screen bg-background text-foreground font-sans flex">
        {/* Sidebar */}
        <aside className={cn('flex-shrink-0 border-r border-border flex flex-col transition-all duration-200', sidebarCollapsed ? 'w-14' : 'w-56')} style={{ backgroundColor: 'hsl(220,14%,95%)' }}>
          {/* Logo area */}
          <div className="flex items-center gap-2 px-3 py-4 border-b border-border min-h-[56px]">
            <MdCampaign className="text-blue-600 flex-shrink-0" size={24} />
            {!sidebarCollapsed && <span className="font-semibold text-foreground text-sm tracking-tight">VoiceBot Platform</span>}
          </div>

          {/* Nav */}
          <nav className="flex-1 py-2 space-y-0.5 px-2">
            {NAV_ITEMS.map(item => (
              <button key={item.id} onClick={() => setScreen(item.id)} className={cn('w-full flex items-center gap-2.5 px-2.5 py-2 rounded-sm text-sm font-medium transition-colors', screen === item.id ? 'bg-blue-100 text-blue-700' : 'text-muted-foreground hover:bg-gray-200 hover:text-foreground')}>
                {item.icon}
                {!sidebarCollapsed && <span>{item.label}</span>}
              </button>
            ))}
          </nav>

          {/* Collapse toggle */}
          <div className="p-2 border-t border-border">
            <button onClick={() => setSidebarCollapsed(c => !c)} className="w-full flex items-center justify-center py-1.5 rounded-sm text-muted-foreground hover:bg-gray-200 transition-colors">
              {sidebarCollapsed ? <MdChevronRight size={20} /> : <MdChevronLeft size={20} />}
            </button>
          </div>
        </aside>

        {/* Main content */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Header */}
          <header className="flex items-center justify-between px-6 py-3 border-b border-border bg-card min-h-[56px]">
            <div className="flex items-center gap-3">
              <h2 className="font-semibold text-foreground text-sm">{NAV_ITEMS.find(n => n.id === screen)?.label ?? 'Dashboard'}</h2>
              {useSample && (
                <span className="flex items-center gap-1 text-xs text-emerald-600">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  2 campaigns active
                </span>
              )}
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground">Sample Data</span>
                <button onClick={() => setUseSample(s => !s)} className={cn('relative w-10 h-5 rounded-full transition-colors', useSample ? 'bg-blue-600' : 'bg-gray-300')}>
                  <span className={cn('absolute top-0.5 w-4 h-4 rounded-full bg-white shadow-sm transition-transform', useSample ? 'left-[22px]' : 'left-0.5')} />
                </button>
              </div>
            </div>
          </header>

          {/* Content */}
          <main className="flex-1 overflow-y-auto p-6">
            {screen === 'dashboard' && <DashboardScreen onNavigate={setScreen} useSample={useSample} />}
            {screen === 'setup' && <CampaignSetupScreen useSample={useSample} />}
            {screen === 'monitor' && <LiveMonitorScreen useSample={useSample} />}
            {screen === 'analytics' && <AnalyticsScreen useSample={useSample} />}
            {screen === 'settings' && <SettingsScreen useSample={useSample} />}

            <AgentInfoPanel activeAgentId={activeAgentId} />
          </main>
        </div>
      </div>
    </InlineErrorBoundary>
  )
}
