import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Filter, FileText, Download, Printer, ChevronRight } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import db from '../../database/db'
import { formatCurrency, formatDate } from '../../utils/helpers'
import ProtectedRoute from '../../components/layout/ProtectedRoute'
import toast from 'react-hot-toast'
import Swal from 'sweetalert2'

const ReportsContent = () => {
  const [transactions, setTransactions] = useState([])
  const [members, setMembers] = useState([])
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [memberFilter, setMemberFilter] = useState('')
  const [typeFilter, setTypeFilter] = useState('')
  const [reportType, setReportType] = useState('all')

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    const txs = await db.transactions.toArray()
    const mems = await db.members.toArray()
    const sorted = [...txs].sort((a, b) => new Date(b.date) - new Date(a.date))
    setMembers(mems)

    const enriched = await Promise.all(
      sorted.map(async (t) => {
        const m = await db.members.get(t.memberId)
        return { ...t, memberName: m?.name || 'Tidak Diketahui', memberId: m?.memberId || '-' }
      })
    )
    setTransactions(enriched)
  }

  const filtered = transactions.filter((t) => {
    if (startDate && t.date < startDate) return false
    if (endDate && t.date > endDate) return false
    if (memberFilter && t.memberId !== memberFilter) return false
    if (typeFilter && t.type !== typeFilter) return false
    return true
  })

  const totalDeposit = filtered.filter((t) => t.type === 'setoran').reduce((s, t) => s + t.amount, 0)
  const totalWithdrawal = filtered.filter((t) => t.type === 'penarikan').reduce((s, t) => s + t.amount, 0)

  const handleExportExcel = () => {
    const csvContent = [
      ['Kode Transaksi', 'Anggota', 'Jenis', 'Nominal', 'Tanggal', 'Saldo Akhir', 'Keterangan'],
      ...filtered.map((t) => [
        t.transactionCode,
        t.memberName,
        t.type,
        t.amount,
        t.date,
        t.balanceAfter,
        t.description || '',
      ]),
    ]
      .map((row) => row.map((c) => `"${c}"`).join(','))
      .join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)
    link.setAttribute('href', url)
    link.setAttribute('download', `laporan-tabungan-${new Date().toISOString().slice(0, 10)}.csv`)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    toast.success('Laporan diexport ke CSV')
  }

  const handlePrint = () => {
    window.print()
  }

  const handleBackup = async () => {
    const users = await db.users.toArray()
    const members = await db.members.toArray()
    const accounts = await db.savingsAccounts.toArray()
    const txs = await db.transactions.toArray()
    const settings = await db.settings.toArray()

    const backup = {
      users,
      members,
      savingsAccounts: accounts,
      transactions: txs,
      settings,
      exportedAt: new Date().toISOString(),
    }

    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `backup-tabungan-${new Date().toISOString().slice(0, 10)}.json`
    link.click()
    toast.success('Backup data berhasil diunduh')
  }

  const handleRestore = async (e) => {
    const file = e.target.files[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = async (event) => {
      try {
        const data = JSON.parse(event.target.result)
        const confirm = await Swal.fire({
          title: 'Restore Data?',
          text: 'Data saat ini akan digantikan dengan data dari file backup.',
          icon: 'warning',
          showCancelButton: true,
          confirmButtonColor: '#2563EB',
          cancelButtonColor: '#6b7280',
          confirmButtonText: 'Ya, Restore',
        })
        if (!confirm.isConfirmed) return

        await db.users.clear()
        await db.members.clear()
        await db.savingsAccounts.clear()
        await db.transactions.clear()
        await db.activityLogs.clear()

        if (data.users) await db.users.bulkAdd(data.users)
        if (data.members) await db.members.bulkAdd(data.members)
        if (data.savingsAccounts) await db.savingsAccounts.bulkAdd(data.savingsAccounts)
        if (data.transactions) await db.transactions.bulkAdd(data.transactions)

        toast.success('Data berhasil direstore')
        loadData()
      } catch (err) {
        toast.error('File backup tidak valid')
      }
    }
    reader.readAsText(file)
  }

  const handleReset = async () => {
    const confirm = await Swal.fire({
      title: 'Reset Database?',
      text: 'Semua data akan dihapus dan dikembalikan ke data default.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc2626',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Ya, Reset',
    })
    if (!confirm.isConfirmed) return

    await db.users.clear()
    await db.members.clear()
    await db.savingsAccounts.clear()
    await db.transactions.clear()
    await db.activityLogs.clear()

    // Re-init defaults
    await db.users.bulkAdd([
      { username: 'admin', name: 'Administrator', role: 'admin', pin: 'admin123', createdAt: new Date().toISOString() },
      { username: 'petugas', name: 'Petugas Utama', role: 'petugas', pin: 'petugas123', createdAt: new Date().toISOString() },
    ])
    await db.settings.bulkAdd([
      { key: 'appName', value: 'Sistem Informasi Tabungan Digital' },
      { key: 'institutionName', value: 'Lembaga Tabungan Digital' },
    ])

    toast.success('Database berhasil direset')
    loadData()
  }

  return (
    <ProtectedRoute allowedRoles={['admin', 'petugas']}>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-text">Laporan Tabungan</h1>
            <p className="text-gray-600">Export, print, backup, dan restore data</p>
          </div>
        </div>

        <div className="card">
          <div className="p-6 border-b border-border flex flex-col md:flex-row md:items-center justify-between gap-4">
            <h2 className="text-lg font-bold text-text">Filter Laporan</h2>
            <div className="flex gap-3 flex-wrap">
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="input-field"
              />
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="input-field"
              />
              <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="input-field">
                <option value="">Semua Jenis</option>
                <option value="setoran">Setoran</option>
                <option value="penarikan">Penarikan</option>
              </select>
            </div>
          </div>

          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="card p-4">
                <p className="text-sm text-gray-600">Total Setoran</p>
                <p className="text-xl font-bold text-green-600">{formatCurrency(totalDeposit)}</p>
              </div>
              <div className="card p-4">
                <p className="text-sm text-gray-600">Total Penarikan</p>
                <p className="text-xl font-bold text-red-600">{formatCurrency(totalWithdrawal)}</p>
              </div>
              <div className="card p-4">
                <p className="text-sm text-gray-600">Saldo Bersih</p>
                <p className="text-xl font-bold text-text">{formatCurrency(totalDeposit - totalWithdrawal)}</p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-border">
                    <th className="pb-3 text-xs font-semibold text-gray-600 uppercase">Kode</th>
                    <th className="pb-3 text-xs font-semibold text-gray-600 uppercase">Anggota</th>
                    <th className="pb-3 text-xs font-semibold text-gray-600 uppercase hidden md:table-cell">Jenis</th>
                    <th className="pb-3 text-xs font-semibold text-gray-600 uppercase text-right">Nominal</th>
                    <th className="pb-3 text-xs font-semibold text-gray-600 uppercase hidden lg:table-cell">Tanggal</th>
                    <th className="pb-3 text-xs font-semibold text-gray-600 uppercase text-right">Saldo</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.length > 0 ? (
                    filtered.map((t) => (
                      <tr key={t.id} className="border-b border-border">
                        <td className="py-3 text-sm font-mono">{t.transactionCode}</td>
                        <td className="py-3 text-sm text-text">{t.memberName}</td>
                        <td className="py-3 text-sm hidden md:table-cell">
                          <span className={`text-xs font-medium ${t.type === 'setoran' ? 'text-green-600' : 'text-red-600'}`}>
                            {t.type === 'setoran' ? 'Setoran' : 'Penarikan'}
                          </span>
                        </td>
                        <td className="py-3 text-sm text-text text-right">{formatCurrency(t.amount)}</td>
                        <td className="py-3 text-sm text-gray-600 hidden lg:table-cell">{formatDate(t.date)}</td>
                        <td className="py-3 text-sm font-medium text-text text-right">{formatCurrency(t.balanceAfter)}</td>
                      </tr>
                    ))
                  ) : (
                    <tr><td colSpan="6" className="py-8 text-center text-gray-500">Tidak ada data</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="p-6 border-t border-border bg-gray-50">
            <h3 className="text-sm font-semibold text-gray-700 mb-4">Utilitas Data</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <button onClick={handleExportExcel} className="btn-outline flex items-center justify-center gap-2 py-3">
                <Download className="w-4 h-4" /> Export CSV
              </button>
              <button onClick={handlePrint} className="btn-outline flex items-center justify-center gap-2 py-3">
                <Printer className="w-4 h-4" /> Cetak Laporan
              </button>
              <button onClick={handleBackup} className="btn-primary flex items-center justify-center gap-2 py-3">
                <FileText className="w-4 h-4" /> Backup Data
              </button>
              <div className="flex items-center justify-center py-3">
                <input type="file" accept=".json" onChange={handleRestore} className="hidden" id="restoreFile" />
                <label htmlFor="restoreFile" className="btn-outline flex items-center justify-center gap-2 py-3">
                  <ChevronRight className="w-4 h-4 rotate-180" /> Restore Data
                </label>
              </div>
              <button onClick={handleReset} className="text-red-600 flex items-center justify-center gap-2 py-3 text-sm hover:bg-red-50 rounded-xl transition-colors">
                Reset Database
              </button>
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  )
}

export default ReportsContent
