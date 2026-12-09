import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Filter, Printer, ChevronRight } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import db from '../../database/db'
import { formatCurrency, formatDate } from '../../utils/helpers'
import ProtectedRoute from '../../components/layout/ProtectedRoute'
import toast from 'react-hot-toast'

const TransactionsContent = () => {
  const [transactions, setTransactions] = useState([])
  const [filtered, setFiltered] = useState([])
  const [search, setSearch] = useState('')
  const [dateFilter, setDateFilter] = useState('')
  const [typeFilter, setTypeFilter] = useState('')
  const [memberFilter, setMemberFilter] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 10
  const [members, setMembers] = useState([])
  const [printTarget, setPrintTarget] = useState(null)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    const txs = await db.transactions.toArray()
    const sorted = [...txs].sort((a, b) => new Date(b.date) - new Date(a.date))
    const mems = await db.members.toArray()
    setMembers(mems)

    const enriched = await Promise.all(
      sorted.map(async (t) => {
        const m = await db.members.get(t.memberId)
        return { ...t, memberName: m?.name || 'Tidak Diketahui', memberId: m?.memberId || '-' }
      })
    )
    setTransactions(enriched)
    setFiltered(enriched)
  }

  useEffect(() => {
    let result = transactions
    if (search) {
      const s = search.toLowerCase()
      result = result.filter(
        (t) =>
          t.transactionCode.toLowerCase().includes(s) ||
          t.memberName.toLowerCase().includes(s) ||
          t.memberId.toLowerCase().includes(s) ||
          (t.description || '').toLowerCase().includes(s)
      )
    }
    if (dateFilter) {
      result = result.filter((t) => t.date === dateFilter)
    }
    if (typeFilter) {
      result = result.filter((t) => t.type === typeFilter)
    }
    if (memberFilter) {
      result = result.filter((t) => t.memberId === memberFilter)
    }
    setFiltered(result)
    setCurrentPage(1)
  }, [transactions, search, dateFilter, typeFilter, memberFilter])

  const printTransaction = (id) => {
    const t = transactions.find((x) => x.id === id)
    if (t) {
      setPrintTarget(t)
      window.print()
    }
  }

  const totalPages = Math.ceil(filtered.length / itemsPerPage)
  const paginated = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)

  const uniqueMembers = [...new Set(filtered.map((t) => t.memberId))]

  return (
    <ProtectedRoute allowedRoles={['admin', 'petugas', 'anggota']}>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-text">Riwayat Transaksi</h1>
            <p className="text-gray-600">Laporan semua transaksi setoran dan penarikan</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => window.print()}
              className="flex items-center gap-2 btn-outline"
            >
              <Printer className="w-4 h-4" /> Cetak Semua
            </button>
          </div>
        </div>

        <div className="card">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-border">
                  <th className="pb-3 text-xs font-semibold text-gray-600 uppercase">Kode Transaksi</th>
                  <th className="pb-3 text-xs font-semibold text-gray-600 uppercase">Anggota</th>
                  <th className="pb-3 text-xs font-semibold text-gray-600 uppercase hidden md:table-cell">Jenis</th>
                  <th className="pb-3 text-xs font-semibold text-gray-600 uppercase text-right">Nominal</th>
                  <th className="pb-3 text-xs font-semibold text-gray-600 uppercase hidden lg:table-cell">Tanggal</th>
                  <th className="pb-3 text-xs font-semibold text-gray-600 uppercase text-right">Saldo Akhir</th>
                  <th className="pb-3 text-xs font-semibold text-gray-600 uppercase text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {paginated.length > 0 ? (
                  paginated.map((t) => (
                    <tr key={t.id} className="border-b border-border hover:bg-gray-50 transition-colors">
                      <td className="py-3 text-sm font-mono text-text">{t.transactionCode}</td>
                      <td className="py-3 text-sm text-text">{t.memberName}</td>
                      <td className="py-3 text-sm hidden md:table-cell">
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${
                            t.type === 'setoran'
                              ? 'bg-green-100 text-green-700'
                              : 'bg-red-100 text-red-700'
                          }`}
                        >
                          {t.type === 'setoran' ? 'Setoran' : 'Penarikan'}
                        </span>
                      </td>
                      <td className="py-3 text-sm font-medium text-text text-right">
                        {t.type === 'setoran' ? '+' : '-'}{formatCurrency(t.amount)}
                      </td>
                      <td className="py-3 text-sm text-gray-600 hidden lg:table-cell">{formatDate(t.date)}</td>
                      <td className="py-3 text-sm font-medium text-text text-right">{formatCurrency(t.balanceAfter)}</td>
                      <td className="py-3 text-right">
                        <button
                          onClick={() => printTransaction(t.id)}
                          className="p-2 rounded-lg hover:bg-blue-50 text-blue-600"
                          title="Cetak Bukti"
                        >
                          <Printer className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" className="py-8 text-center text-gray-500 text-sm">
                      Tidak ada data transaksi
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-6 py-4 border-t border-border">
              <div className="text-sm text-gray-600">
                Halaman {currentPage} dari {totalPages}
              </div>
              <div className="flex gap-1">
                <button
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="btn-outline px-3"
                >
                  Sebelumnya
                </button>
                <button
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="btn-outline px-3"
                >
                  Berikutnya
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </ProtectedRoute>
  )
}

export default TransactionsContent
