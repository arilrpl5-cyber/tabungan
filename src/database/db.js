import Dexie from 'dexie'

const db = new Dexie('SistemTabunganDigital')

db.version(1).stores({
  users: '++id, username, role, name, pin, createdAt',
  members: '++id, memberId, name, username, class, phone, address, joinDate, status',
  savingsAccounts: '++id, memberId, balance',
  transactions: '++id, transactionCode, memberId, type, amount, date, balanceAfter, description',
  activityLogs: '++id, userId, action, details, date',
  settings: '++id, key, value',
})

export default db

export const initDefaultData = async () => {
  const userCount = await db.users.count()
  if (userCount === 0) {
    await db.users.bulkAdd([
      {
        username: 'admin',
        name: 'Administrator',
        role: 'admin',
        pin: 'admin123',
        createdAt: new Date().toISOString(),
      },
      {
        username: 'petugas',
        name: 'Petugas Utama',
        role: 'petugas',
        pin: 'petugas123',
        createdAt: new Date().toISOString(),
      },
      {
        username: 'anggota',
        name: 'Anggota Contoh',
        role: 'anggota',
        pin: 'anggota123',
        createdAt: new Date().toISOString(),
      },
    ])
  }

  const settingsCount = await db.settings.count()
  if (settingsCount === 0) {
    await db.settings.bulkAdd([
      { key: 'appName', value: 'Sistem Informasi Tabungan Digital' },
      { key: 'institutionName', value: 'Lembaga Tabungan Digital' },
      { key: 'currency', value: 'IDR' },
      { key: 'currencyFormat', value: 'Rp' },
    ])
  }
}

export const generateTransactionCode = async () => {
  const date = new Date()
  const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '')
  const count = await db.transactions.count()
  return `TRX-${dateStr}-${String(count + 1).padStart(4, '0')}`
}

export const generateMemberId = async () => {
  const count = await db.members.count()
  return `ANGG-${String(count + 1).padStart(4, '0')}`
}
