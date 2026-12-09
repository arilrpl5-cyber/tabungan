import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  TrendingUp,
  TrendingDown,
  ArrowDown,
  ArrowUp,
  Users,
  Wallet,
  Activity,
  Clock,
  ChevronRight,
} from 'lucide-react'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from 'recharts'
import db from '../../database/db'
import { formatCurrency, formatDate } from '../../utils/helpers'
import ProtectedRoute from '../../components/layout/ProtectedRoute'
import { useFadeIn, useStaggerChildren } from '../../hooks/useGSAP'

const DashboardContent = () => {
  const [stats, setStats] = useState({
    totalBalance: 0,
    totalMembers: 0,
    totalDeposits: 0,
    totalWithdrawals: 0,
  })
  const headerRef = useFadeIn({ delay: 0.1 })
  const statsRef = useStaggerChildren({ delay: 0.2 })
  const chartRef = useFadeIn({ delay: 0.3 })
  const [chartData, setChartData] = useState([])
  const [recentTransactions, setRecentTransactions] = useState([])
  const [topMembers, setTopMembers] = useState([])

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    const members = await db.members.toArray()
    const transactions = await db.transactions.toArray()
    const accounts = await db.savingsAccounts.toArray()

    const totalBalance = accounts.reduce((sum, acc) => sum + (acc.balance || 0), 0)
    const totalDeposits = transactions
      .filter((t) => t.type === 'setoran')
      .reduce((sum, t) => sum + t.amount, 0)
    const totalWithdrawals = transactions
      .filter((t) => t.type === 'penarikan')
      .reduce((sum, t) => sum + t.amount, 0)

    setStats({
      totalBalance,
      totalMembers: members.length,
      totalDeposits,
      totalWithdrawals,
    })

    // Monthly chart data (last 6 months)
    const monthly = {}
    const now = new Date()
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const key = d.toISOString().slice(0, 7)
      monthly[key] = 0
    }
    transactions.forEach((t) => {
      const key = t.date.slice(0, 7)
      if (monthly[key] !== undefined) {
        monthly[key] += t.type === 'setoran' ? t.amount : -t.amount
      }
    })
    setChartData(Object.entries(monthly).map(([month, total]) => ({ month, total })))

    // Recent transactions
    const sorted = [...transactions].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5)
    const recentWithMembers = await Promise.all(
      sorted.map(async (t) => {
        const member = await db.members.get(t.memberId)
        return { ...t, memberName: member?.name || 'Tidak Diketahui' }
      })
    )
    setRecentTransactions(recentWithMembers)

    // Top members by balance
    const membersWithBalance = await Promise.all(
      accounts.map(async (acc) => {
        const member = await db.members.get(acc.memberId)
        return { ...acc, memberName: member?.name || 'Tidak Diketahui', balance: acc.balance || 0 }
      })
    )
    setTopMembers(membersWithBalance.sort((a, b) => b.balance - a.balance).slice(0, 5))
  }

  return (
    <div className="space-y-6">
      <div ref={headerRef} className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text">Dashboard</h1>
          <p className="text-gray-600">Selamat datang kembali ke sistem informasi tabungan</p>
        </div>
        <div className="flex gap-2">
          <Link to="/deposits" className="btn-primary">
            Setoran Baru
          </Link>
        </div>
      </div>

      {/* Stat Cards */}
      <div ref={statsRef} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Saldo</p>
              <p className="text-2xl font-bold text-text">{formatCurrency(stats.totalBalance)}</p>
            </div>
            <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center text-blue-600">
              <Wallet className="w-5 h-5" />
            </div>
          </div>
        </div>
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Jumlah Anggota</p>
              <p className="text-2xl font-bold text-text">{stats.totalMembers}</p>
            </div>
            <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center text-green-600">
              <Users className="w-5 h-5" />
            </div>
          </div>
        </div>
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Masuk</p>
              <p className="text-2xl font-bold text-text">{formatCurrency(stats.totalDeposits)}</p>
            </div>
            <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center text-green-600">
              <ArrowUp className="w-5 h-5" />
            </div>
          </div>
        </div>
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Keluar</p>
              <p className="text-2xl font-bold text-text">{formatCurrency(stats.totalWithdrawals)}</p>
            </div>
            <div className="w-10 h-10 rounded-lg bg-red-100 flex items-center justify-center text-red-600">
              <ArrowDown className="w-5 h-5" />
            </div>
          </div>
        </div>
      </div>

      <div ref={chartRef} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart */}
        <div className="lg:col-span-2 card">
          <h3 className="text-lg font-semibold text-text mb-4">Perkembangan Tabungan (6 Bulan)</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <defs>
                  <linearGradient id="colorPrimary" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748B' }} />
                <YAxis tickFormatter={(val) => formatCurrency(val).replace('Rp', '').trim()} tick={{ fontSize: 12, fill: '#64748B' }} />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="bg-white p-3 rounded-lg shadow-lg border border-border">
                          <p className="text-sm font-semibold text-text">{payload[0].payload.month}</p>
                          <p className="text-sm text-gray-600">{formatCurrency(payload[0].value)}</p>
                        </div>
                      )
                    }
                    return null
                  }}
                />
                <Line type="monotone" dataKey="total" stroke="#2563EB" strokeWidth={3} dot={{ fill: '#2563EB', strokeWidth: 2 }} fill="#2563EB" fillOpacity={0.1} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-text">Transaksi Terbaru</h3>
            <Link to="/transactions" className="text-sm text-primary hover:underline">
              Lihat Semua <ChevronRight className="w-3 h-3 inline ml-1" />
            </Link>
          </div>
          <div className="space-y-3">
            {recentTransactions.length > 0 ? (
              recentTransactions.map((t) => (
                <div key={t.id} className="flex items-center justify-between p-3 rounded-xl bg-gray-50 border border-border">
                  <div>
                    <p className="text-sm font-medium text-text">{t.memberName}</p>
                    <p className="text-xs text-gray-500">{formatDate(t.date)} • {t.transactionCode}</p>
                  </div>
                  <div className="text-right">
                    <p className={`text-sm font-medium ${t.type === 'setoran' ? 'text-green-600' : 'text-red-600'}`}>
                      {t.type === 'setoran' ? '+' : '-'}{formatCurrency(t.amount)}
                    </p>
                    <span className="text-xs text-gray-400">{t.type === 'setoran' ? 'Setoran' : 'Penarikan'}</span>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-6 text-gray-500 text-sm">Belum ada transaksi</div>
            )}
          </div>
        </div>
      </div>

      {/* Top Members */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-text">Anggota dengan Saldo Tertinggi</h3>
          <Link to="/members" className="text-sm text-primary hover:underline">
            Lihat Semua Anggota <ChevronRight className="w-3 h-3 inline ml-1" />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-border">
                <th className="pb-3 text-xs font-semibold text-gray-600 uppercase">Nama</th>
                <th className="pb-3 text-xs font-semibold text-gray-600 uppercase text-right">Saldo</th>
              </tr>
            </thead>
            <tbody>
              {topMembers.length > 0 ? (
                topMembers.map((m) => (
                  <tr key={m.id} className="border-b border-border hover:bg-gray-50 transition-colors">
                    <td className="py-3 text-sm text-text">{m.memberName}</td>
                    <td className="py-3 text-sm font-medium text-text text-right">{formatCurrency(m.balance)}</td>
                  </tr>
                ))
              ) : (
                <tr><td colSpan="2" className="py-6 text-center text-gray-500 text-sm">Belum ada anggota</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

const Dashboard = () => (
  <ProtectedRoute allowedRoles={['admin', 'petugas', 'anggota']}>
    <DashboardContent />
  </ProtectedRoute>
)

export default Dashboard
