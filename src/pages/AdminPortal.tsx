import { useState, useEffect } from 'react'
import { useWallet, useConnection, useAnchorWallet } from '@solana/wallet-adapter-react'
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui'
import {
  fetchAdminState,
  fetchAllDoctors,
  fetchAllSbts,
  initializeProgram,
  registerDoctor,
  revokeSbt,
  formatTimestamp,
  formatTxSuccess,
  isSbtValid,
} from '../services/solana'
import type { AdminState, DoctorState, SbtToken } from '../types'
import StatusBadge from '../components/StatusBadge'

type Tab = 'overview' | 'register-doctor' | 'view-doctors' | 'view-sbts' | 'revoke'

import { DISEASE_CATEGORIES, PROVIDER_INVENTORY, stockLevel } from '../data/inventory'
import type { MedStock } from '../data/inventory'

const MOCK_AUTHORITIES: DoctorState[] = [
  {
    publicKey: 'mock-1',
    wallet: 'HN7cABqLq46Es1jh92dQQisAq662SmxELLLsHHe4YWrH',
    name: 'Pharmacy Zdravje',
    licenseNumber: 'MK-PHM-001',
    specialty: 'General Pharmacy',
    isActive: true,
    registeredAt: 1700000000,
    bump: 0,
  },
  {
    publicKey: 'mock-2',
    wallet: 'DRpbCBMxVnDK7mVeX7b98WKMqYWAtFB9JC8rbmBVVFQT',
    name: 'City Hospital Skopje',
    licenseNumber: 'MK-HOS-002',
    specialty: 'General Medicine',
    isActive: true,
    registeredAt: 1700100000,
    bump: 0,
  },
  {
    publicKey: 'mock-3',
    wallet: 'GKvqsuNcoBMuZFBxhm3RuHmGxQUi7jwSmNkUNBD7CBHH',
    name: 'Pharmacy Remedika',
    licenseNumber: 'MK-PHM-003',
    specialty: 'Specialized Pharmacy',
    isActive: true,
    registeredAt: 1700200000,
    bump: 0,
  },
  {
    publicKey: 'mock-4',
    wallet: 'BrEqc6zHVR79zFJNjv99MBaHRGFzMKzCrHjFKnDmqHLF',
    name: 'Health Center Tetovo',
    licenseNumber: 'MK-HC-004',
    specialty: 'Primary Care',
    isActive: true,
    registeredAt: 1700300000,
    bump: 0,
  },
]

export default function AdminPortal() {
  const { publicKey, connected } = useWallet()
  const anchorWallet = useAnchorWallet()
  const { connection } = useConnection()

  // Admin claim state
  const [showModal, setShowModal] = useState(false)
  const [claiming, setClaiming] = useState(false)
  const [claimError, setClaimError] = useState<string | null>(null)
  const [adminClaimed, setAdminClaimed] = useState(false)

  // Admin portal data
  const [tab, setTab] = useState<Tab>('overview')
  const [adminState, setAdminState] = useState<AdminState | null>(null)
  const [doctors, setDoctors] = useState<DoctorState[]>([])
  const [sbts, setSbts] = useState<SbtToken[]>([])
  const [loading, setLoading] = useState(false)
  const [txMsg, setTxMsg] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  // Register doctor form
  const [docWallet, setDocWallet] = useState('')
  const [docName, setDocName] = useState('')
  const [docLicense, setDocLicense] = useState('')
  const [docSpecialty, setDocSpecialty] = useState('')

  // Revoke form
  const [revokePatient, setRevokePatient] = useState('')
  const [revokeDoctor, setRevokeDoctor] = useState('')

  // Providers tab
  const [selectedCategory, setSelectedCategory] = useState<string>(DISEASE_CATEGORIES[0])

  const isAdmin = !adminState ? !!publicKey : publicKey != null && adminState.admin === publicKey.toString()

  async function handleClaimAuthority() {
    if (!connected || !publicKey) {
      setClaimError('Please connect your wallet first.')
      return
    }
    setClaiming(true)
    setClaimError(null)
    try {
      // Mock verification delay — replace with real signMessage when needed
      await new Promise((res) => setTimeout(res, 1400))
      if (anchorWallet) {
        await loadData()
      }
      setAdminClaimed(true)
      setShowModal(false)
    } catch (e: any) {
      setClaimError(e.message ?? 'Verification failed. Please try again.')
    } finally {
      setClaiming(false)
    }
  }

  async function loadData() {
    if (!anchorWallet) return
    setLoading(true)
    try {
      const wallet = anchorWallet!
      const [state, docs, sbtList] = await Promise.all([
        fetchAdminState(connection, wallet),
        fetchAllDoctors(connection, wallet),
        fetchAllSbts(connection, wallet),
      ])
      setAdminState(state)
      setDoctors(docs)
      setSbts(sbtList)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (adminClaimed && anchorWallet) loadData()
  }, [adminClaimed, anchorWallet])

  async function handleInitialize() {
    if (!anchorWallet) return
    setError(null)
    setTxMsg(null)
    setLoading(true)
    try {
      const tx = await initializeProgram(connection, anchorWallet)
      setTxMsg(formatTxSuccess('Program initialized successfully.', tx))
      await loadData()
    } catch (e: any) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleRegisterDoctor(e: React.FormEvent) {
    e.preventDefault()
    if (!anchorWallet) return
    setError(null)
    setTxMsg(null)
    setLoading(true)
    try {
      const tx = await registerDoctor(connection, anchorWallet, docWallet, docName, docLicense, docSpecialty)
      setTxMsg(`Doctor registered! TX: ${tx}`)
      setDocWallet('')
      setDocName('')
      setDocLicense('')
      setDocSpecialty('')
      await loadData()
    } catch (e: any) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleRevoke(e: React.FormEvent) {
    e.preventDefault()
    if (!anchorWallet) return
    setError(null)
    setTxMsg(null)
    setLoading(true)
    try {
      const tx = await revokeSbt(connection, anchorWallet, revokePatient, revokeDoctor)
      setTxMsg(formatTxSuccess('Credential revoked successfully.', tx))
      setRevokePatient('')
      setRevokeDoctor('')
      await loadData()
    } catch (e: any) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  // ── Admin portal view (after claiming) ──────────────────────────────────────
  if (adminClaimed) {
    const tabs: { key: Tab; label: string }[] = [
      { key: 'overview', label: 'Overview' },
      { key: 'register-doctor', label: 'Register Provider' },
      { key: 'view-doctors', label: `Providers (${doctors.length})` },
      { key: 'view-sbts', label: `Credentials (${sbts.length})` },
      { key: 'revoke', label: 'Revoke SBT' },
    ]

    return (
      <div>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              🏛️ Ministry of Health Portal
            </h1>
            <p className="text-gray-500 text-sm mt-1">
              Connected: {publicKey?.toString().slice(0, 8)}…
              <span className="ml-2 bg-blue-100 text-blue-800 text-xs px-2 py-0.5 rounded-full font-medium">
                Administrator
              </span>
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={loadData} className="text-sm text-brand-600 hover:underline" disabled={loading}>
              {loading ? 'Loading…' : 'Refresh'}
            </button>
            <button
              onClick={() => { setAdminClaimed(false); setAdminState(null); setDoctors([]); setSbts([]) }}
              className="text-sm text-gray-400 hover:text-gray-600"
            >
              Exit Admin
            </button>
          </div>
        </div>

        {txMsg && (
          <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg text-green-800 text-sm">
            ✅ {txMsg}
          </div>
        )}
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-800 text-sm">
            ❌ {error}
          </div>
        )}

        <div className="border-b border-gray-200 mb-6">
          <nav className="flex gap-1 overflow-x-auto">
            {tabs.map(({ key, label }) => (
              <button
                key={key}
                onClick={() => setTab(key)}
                className={`px-4 py-2 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
                  tab === key
                    ? 'border-brand-600 text-brand-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                {label}
              </button>
            ))}
          </nav>
        </div>

        {tab === 'overview' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm">
                <div className="text-3xl font-bold text-brand-700">{doctors.length}</div>
                <div className="text-sm text-gray-500 mt-1">Registered Providers</div>
              </div>
              <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm">
                <div className="text-3xl font-bold text-brand-700">{sbts.length}</div>
                <div className="text-sm text-gray-500 mt-1">Issued Credentials (SBTs)</div>
              </div>
              <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm">
                <div className="text-3xl font-bold text-green-600">{sbts.filter(isSbtValid).length}</div>
                <div className="text-sm text-gray-500 mt-1">Active Credentials</div>
              </div>
            </div>
            <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm">
              <h3 className="font-semibold text-gray-800 mb-3">System Status</h3>
              {adminState ? (
                <div className="space-y-2 text-sm">
                  <div className="flex gap-2">
                    <span className="text-gray-500 w-20">Status:</span>
                    <span className="text-green-600 font-medium">✅ Initialized</span>
                  </div>
                  <div className="flex gap-2">
                    <span className="text-gray-500 w-20">Admin:</span>
                    <span className="font-mono text-xs break-all">{adminState.admin}</span>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <p className="text-sm text-yellow-700 bg-yellow-50 p-3 rounded-lg">
                    ⚠️ Program not initialized yet. Click below to initialize with the connected wallet as admin.
                  </p>
                  <button
                    onClick={handleInitialize}
                    disabled={loading}
                    className="bg-brand-700 hover:bg-brand-800 text-white px-5 py-2 rounded-lg text-sm font-medium disabled:opacity-50"
                  >
                    {loading ? 'Initializing…' : 'Initialize Program'}
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {tab === 'register-doctor' && (
          <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm max-w-lg">
            <h3 className="font-semibold text-gray-800 mb-4">Register Healthcare Provider</h3>
            <form onSubmit={handleRegisterDoctor} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Provider Wallet Address</label>
                <input value={docWallet} onChange={(e) => setDocWallet(e.target.value)} placeholder="Solana public key" required className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 font-mono" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                <input value={docName} onChange={(e) => setDocName(e.target.value)} placeholder="e.g. Pharmacy Zdravje" required maxLength={64} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">License Number</label>
                <input value={docLicense} onChange={(e) => setDocLicense(e.target.value)} placeholder="MK-PHM-001" required maxLength={32} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Specialty / Type</label>
                <input value={docSpecialty} onChange={(e) => setDocSpecialty(e.target.value)} placeholder="e.g. General Pharmacy" required maxLength={64} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
              </div>
              <button type="submit" disabled={loading || !isAdmin} className="w-full bg-brand-700 hover:bg-brand-800 text-white py-2.5 rounded-lg text-sm font-medium disabled:opacity-50">
                {loading ? 'Registering…' : 'Register on Blockchain'}
              </button>
              {!isAdmin && <p className="text-xs text-red-600">Only the admin wallet can register providers.</p>}
            </form>
          </div>
        )}

        {tab === 'view-doctors' && (
          <div>
            {/* Header + category selector */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
              <div>
                <h3 className="font-semibold text-gray-800">Registered Healthcare Providers</h3>
                <p className="text-xs text-gray-400 mt-0.5">{(doctors.length > 0 ? doctors : MOCK_AUTHORITIES).length} providers · stock data updated live</p>
              </div>
              <div className="flex items-center gap-2">
                <label className="text-xs font-medium text-gray-500 whitespace-nowrap">Disease category:</label>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white"
                >
                  {DISEASE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 text-left text-xs text-gray-500 uppercase tracking-wide">
                    <th className="px-5 py-3">Provider</th>
                    <th className="px-5 py-3 hidden md:table-cell">License</th>
                    <th className="px-5 py-3 hidden sm:table-cell">Registered</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3">Stock — {selectedCategory}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {(doctors.length > 0 ? doctors : MOCK_AUTHORITIES).map((d) => {
                    const inv: MedStock[] = PROVIDER_INVENTORY[d.licenseNumber]?.[selectedCategory] ?? []
                    return (
                      <tr key={d.publicKey} className="hover:bg-gray-50 transition-colors align-top">
                        <td className="px-5 py-4">
                          <div className="font-medium text-gray-800">{d.name}</div>
                          <div className="text-xs text-gray-400 mt-0.5">{d.specialty}</div>
                        </td>
                        <td className="px-5 py-4 hidden md:table-cell font-mono text-xs text-gray-500">{d.licenseNumber}</td>
                        <td className="px-5 py-4 hidden sm:table-cell text-xs text-gray-500">{formatTimestamp(d.registeredAt)}</td>
                        <td className="px-5 py-4">
                          <StatusBadge valid={d.isActive} label={d.isActive ? 'Active' : 'Inactive'} />
                        </td>
                        <td className="px-5 py-4 min-w-[220px]">
                          {inv.length === 0 ? (
                            <span className="text-xs text-gray-400 italic">No inventory data</span>
                          ) : (
                            <div className="space-y-2.5">
                              {inv.map((med) => {
                                const pct = Math.min(Math.round((med.stock / med.maxStock) * 100), 100)
                                const level = stockLevel(med.stock, med.maxStock)
                                const barColor = level === 'ok' ? 'bg-green-500' : level === 'low' ? 'bg-yellow-400' : 'bg-red-500'
                                const textColor = level === 'ok' ? 'text-green-700' : level === 'low' ? 'text-yellow-700' : 'text-red-700'
                                const badge = level === 'critical' ? '⚠ Critical' : level === 'low' ? 'Low' : null
                                return (
                                  <div key={med.name}>
                                    <div className="flex items-center justify-between text-xs mb-1">
                                      <span className="text-gray-600 font-medium">{med.name}</span>
                                      <div className="flex items-center gap-1.5">
                                        {badge && (
                                          <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${level === 'critical' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                            {badge}
                                          </span>
                                        )}
                                        <span className={`font-semibold tabular-nums ${textColor}`}>
                                          {med.stock.toLocaleString()}<span className="text-gray-400 font-normal"> / {med.maxStock.toLocaleString()} {med.unit}</span>
                                        </span>
                                      </div>
                                    </div>
                                    <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                                      <div className={`h-full rounded-full transition-all ${barColor}`} style={{ width: `${pct}%` }} />
                                    </div>
                                  </div>
                                )
                              })}
                            </div>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            {/* Legend */}
            <div className="flex items-center gap-4 mt-3 text-xs text-gray-500">
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-green-500 inline-block" />Adequate (≥ 50%)</span>
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-yellow-400 inline-block" />Low (15–49%)</span>
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-red-500 inline-block" />Critical (&lt; 15%)</span>
            </div>
          </div>
        )}

        {tab === 'view-sbts' && (
          <div>
            <h3 className="font-semibold text-gray-800 mb-4">All Issued Credentials</h3>
            {sbts.length === 0 ? (
              <p className="text-gray-500 text-sm">No credentials issued yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-gray-50 text-left text-xs text-gray-500 uppercase tracking-wide">
                      <th className="px-4 py-3 rounded-tl-lg">Patient</th>
                      <th className="px-4 py-3">Diagnosis</th>
                      <th className="px-4 py-3">Issued</th>
                      <th className="px-4 py-3">Expires</th>
                      <th className="px-4 py-3 rounded-tr-lg">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {sbts.map((s) => {
                      const expired = s.expiresAt < Math.floor(Date.now() / 1000)
                      return (
                        <tr key={s.publicKey} className="bg-white hover:bg-gray-50">
                          <td className="px-4 py-3 font-mono text-xs">{s.patientWallet.slice(0, 8)}…</td>
                          <td className="px-4 py-3">{s.diagnosisType}</td>
                          <td className="px-4 py-3 text-gray-500">{formatTimestamp(s.mintedAt)}</td>
                          <td className="px-4 py-3 text-gray-500">{formatTimestamp(s.expiresAt)}</td>
                          <td className="px-4 py-3">
                            <StatusBadge revoked={s.isRevoked} expired={!s.isRevoked && expired} valid={!s.isRevoked && !expired} label="Valid" />
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {tab === 'revoke' && (
          <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm max-w-lg">
            <h3 className="font-semibold text-gray-800 mb-1">Revoke Patient Credential</h3>
            <p className="text-sm text-gray-500 mb-4">
              Only the issuing provider or admin can revoke an SBT. The record remains on-chain for audit purposes.
            </p>
            <form onSubmit={handleRevoke} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Patient Wallet Address</label>
                <input value={revokePatient} onChange={(e) => setRevokePatient(e.target.value)} placeholder="Patient Solana public key" required className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-400 font-mono" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Issuing Provider Wallet</label>
                <input value={revokeDoctor} onChange={(e) => setRevokeDoctor(e.target.value)} placeholder="Provider Solana public key" required className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-400 font-mono" />
              </div>
              <button type="submit" disabled={loading} className="w-full bg-red-600 hover:bg-red-700 text-white py-2.5 rounded-lg text-sm font-medium disabled:opacity-50">
                {loading ? 'Revoking…' : 'Revoke Credential'}
              </button>
            </form>
          </div>
        )}
      </div>
    )
  }

  // ── Public / patient default view ───────────────────────────────────────────
  return (
    <div>
      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            🏛️ Ministry of Health Portal
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            Trusted and verified healthcare authorities registered with the Republic of North Macedonia
          </p>
        </div>
        <button
          onClick={() => { setShowModal(true); setClaimError(null) }}
          className="shrink-0 ml-4 border border-brand-600 text-brand-700 hover:bg-brand-50 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
        >
          Are you a MoH Administrator?
        </button>
      </div>

      {/* Authorities grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {MOCK_AUTHORITIES.map((d) => (
          <div key={d.publicKey} className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm">
            <div className="flex items-start justify-between mb-3">
              <div>
                <h3 className="font-semibold text-gray-900">{d.name}</h3>
                <p className="text-xs text-gray-500 mt-0.5">{d.specialty}</p>
              </div>
              <span className="inline-flex items-center gap-1 bg-green-100 text-green-800 text-xs font-medium px-2.5 py-1 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                Verified
              </span>
            </div>
            <div className="space-y-1 text-xs text-gray-600">
              <div className="flex gap-2">
                <span className="text-gray-400 w-24 shrink-0">License:</span>
                <span className="font-medium">{d.licenseNumber}</span>
              </div>
              <div className="flex gap-2">
                <span className="text-gray-400 w-24 shrink-0">Registered:</span>
                <span>{formatTimestamp(d.registeredAt)}</span>
              </div>
              <div className="flex gap-2">
                <span className="text-gray-400 w-24 shrink-0">Wallet:</span>
                <span className="font-mono">{d.wallet.slice(0, 16)}…</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Admin claim modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => !claiming && setShowModal(false)}
          />

          {/* Modal card */}
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md p-8 flex flex-col gap-5">
            {/* Close */}
            <button
              onClick={() => setShowModal(false)}
              disabled={claiming}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 disabled:opacity-40 text-xl leading-none"
            >
              ✕
            </button>

            <div className="text-center">
              <span className="text-5xl">🔐</span>
              <h2 className="text-xl font-bold text-gray-900 mt-3">Claim Administrator Authority</h2>
              <p className="text-sm text-gray-500 mt-1">
                Connect the wallet registered as MoH Administrator and verify your identity to access the admin panel.
              </p>
            </div>

            {/* Step 1: connect wallet */}
            <div className="bg-gray-50 rounded-xl p-4 space-y-2">
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Step 1 — Connect your wallet</p>
              <WalletMultiButton className="!w-full !bg-brand-700 hover:!bg-brand-800 !h-10 !text-sm !justify-center" />
              {connected && publicKey && (
                <p className="text-xs text-green-700 font-medium flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-500 inline-block" />
                  {publicKey.toString().slice(0, 16)}… connected
                </p>
              )}
            </div>

            {/* Step 2: claim */}
            <div className="bg-gray-50 rounded-xl p-4 space-y-3">
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Step 2 — Claim authority</p>
              {claimError && (
                <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                  {claimError}
                </p>
              )}
              <button
                onClick={handleClaimAuthority}
                disabled={claiming || !connected}
                className="w-full bg-brand-700 hover:bg-brand-800 disabled:opacity-50 text-white py-2.5 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
              >
                {claiming ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Verifying…
                  </>
                ) : (
                  'Claim Administrator Access'
                )}
              </button>
              {!connected && (
                <p className="text-xs text-gray-400 text-center">Connect your wallet above first</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
