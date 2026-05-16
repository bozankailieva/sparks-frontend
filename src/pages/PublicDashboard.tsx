import { useState, useEffect } from 'react'
import { useConnection, useAnchorWallet } from '@solana/wallet-adapter-react'
import { verifyPatient } from '../services/api'
import { fetchAllDoctors, fetchAllSbts, formatTimestamp, isSbtValid } from '../services/solana'
import { mockFetchAllDoctors, mockFetchAllSbts, seedDemoData } from '../services/mockChain'
import { DISEASE_CATEGORIES, PROVIDERS, PROVIDER_INVENTORY, stockLevel } from '../data/inventory'
import type { DoctorState, SbtToken, VerifyPatientResponse } from '../types'
import StatusBadge from '../components/StatusBadge'

interface DiagnosisInfo {
  icon: string
  description: string
  impact: string
  impactLevel: 'low' | 'moderate' | 'high'
  commonMeds: string[]
  prevalence: string
  monitoring: string
}

const DIAGNOSIS_INFO: Record<string, DiagnosisInfo> = {
  'Hypertension': {
    icon: '❤️',
    description: 'A chronic condition where blood pressure against artery walls is persistently elevated (≥140/90 mmHg).',
    impact: 'Major risk factor for heart attack, stroke, kidney failure, and vision loss if left untreated.',
    impactLevel: 'high',
    commonMeds: ['Lisinopril', 'Amlodipine', 'Losartan'],
    prevalence: 'Affects ~1.28 billion adults globally (WHO 2023)',
    monitoring: 'Regular BP checks, low-sodium diet, weight management',
  },
  'Type 2 Diabetes': {
    icon: '🩸',
    description: 'A metabolic disorder where the body cannot effectively use insulin, resulting in chronically elevated blood glucose.',
    impact: 'Long-term damage to nerves, kidneys, eyes, and cardiovascular system; leading cause of blindness and amputation.',
    impactLevel: 'high',
    commonMeds: ['Metformin', 'Insulin Glargine', 'Empagliflozin'],
    prevalence: 'Affects ~537 million adults globally (IDF 2023)',
    monitoring: 'HbA1c every 3 months, daily glucose monitoring, foot care',
  },
  'Chronic Asthma': {
    icon: '🫁',
    description: 'A chronic inflammatory respiratory disease causing recurrent episodes of wheezing, chest tightness, and breathlessness.',
    impact: 'Reduces exercise capacity and quality of life; severe attacks can be life-threatening without prompt treatment.',
    impactLevel: 'moderate',
    commonMeds: ['Salbutamol', 'Budesonide', 'Montelukast'],
    prevalence: 'Affects ~330 million people worldwide',
    monitoring: 'Peak flow diary, inhaler technique review, trigger avoidance',
  },
  'Anticoagulant Therapy': {
    icon: '💊',
    description: 'Ongoing treatment with blood-thinning agents to prevent pathological clot formation in high-risk patients.',
    impact: 'Prevents strokes, DVT, and pulmonary embolism; requires precise dosing to avoid bleeding complications.',
    impactLevel: 'high',
    commonMeds: ['Warfarin', 'Rivaroxaban', 'Apixaban'],
    prevalence: 'Used by ~2–3% of population; common in atrial fibrillation',
    monitoring: 'Regular INR / PT-INR tests, bleeding risk scoring',
  },
  'Seasonal Allergy': {
    icon: '🌿',
    description: 'Allergic rhinitis triggered by seasonal airborne allergens such as pollen, mold spores, or grass.',
    impact: 'Impacts sleep quality, daily productivity, and concentration; rarely causes serious complications.',
    impactLevel: 'low',
    commonMeds: ['Cetirizine', 'Loratadine', 'Fluticasone nasal spray'],
    prevalence: 'Affects ~400 million people globally',
    monitoring: 'Symptom diary, allergen skin testing, environmental controls',
  },
}

const IMPACT_STYLE: Record<string, string> = {
  low: 'bg-yellow-50 text-yellow-800 border-yellow-200',
  moderate: 'bg-orange-50 text-orange-800 border-orange-200',
  high: 'bg-red-50 text-red-800 border-red-200',
}

const IMPACT_DOT: Record<string, string> = {
  low: 'bg-yellow-400',
  moderate: 'bg-orange-400',
  high: 'bg-red-500',
}

export default function PublicDashboard() {
  const anchorWallet = useAnchorWallet()
  const { connection } = useConnection()

  const [doctors, setDoctors] = useState<DoctorState[]>([])
  const [sbts, setSbts] = useState<SbtToken[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Verify form
  const [verifyWallet, setVerifyWallet] = useState('')
  const [verifyResult, setVerifyResult] = useState<VerifyPatientResponse | null>(null)
  const [verifyLoading, setVerifyLoading] = useState(false)

  // Audit trail row tooltip
  const [tooltip, setTooltip] = useState<{ sbt: SbtToken; x: number; y: number } | null>(null)

  // Medical product availability selectors
  const [selectedProvider, setSelectedProvider] = useState(PROVIDERS[0].licenseNumber)
  const [selectedCategory, setSelectedCategory] = useState<string>(DISEASE_CATEGORIES[0])

  useEffect(() => {
    loadStats()
  }, [])

  async function loadStats() {
    setLoading(true)
    try {
      let docs: DoctorState[]
      let sbtList: SbtToken[]

      if (anchorWallet) {
        // Real or mock-chain via wallet
        ;[docs, sbtList] = await Promise.all([
          fetchAllDoctors(connection, anchorWallet),
          fetchAllSbts(connection, anchorWallet),
        ])
      } else {
        // No wallet — load from localStorage mock state
        ;[docs, sbtList] = await Promise.all([
          mockFetchAllDoctors(),
          mockFetchAllSbts(),
        ])
      }

      // If storage is empty (never initialized) fall back to hardcoded demo data
      if (sbtList.length === 0) {
        const demo = seedDemoData('11111111111111111111111111111111')
        docs = demo.doctors
        sbtList = demo.sbts
      }

      setDoctors(docs)
      setSbts(sbtList)
    } catch (e: any) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setVerifyResult(null)
    setVerifyLoading(true)
    try {
      const result = await verifyPatient(verifyWallet, {
        name: '',
        emb: '',
        diagnoses: [],
        medications: [],
        allergies: [],
      })
      setVerifyResult(result)
    } catch (e: any) {
      setError(e.response?.data?.error || e.message)
    } finally {
      setVerifyLoading(false)
    }
  }

  const validSbts = sbts.filter(isSbtValid)
  const revokedSbts = sbts.filter((s) => s.isRevoked)
  const now = Math.floor(Date.now() / 1000)
  const expiredSbts = sbts.filter((s) => !s.isRevoked && s.expiresAt < now)

  // Group SBTs by diagnosis category
  const byCategory: Record<string, number> = {}
  sbts.forEach((s) => {
    byCategory[s.diagnosisType] = (byCategory[s.diagnosisType] || 0) + 1
  })

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">📊 Public Audit Dashboard</h1>
          <p className="text-gray-500 text-sm mt-1">
            No authentication required — read-only public data
          </p>
        </div>
        <button
          onClick={loadStats}
          className="text-sm text-brand-600 hover:underline"
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Refresh'}
        </button>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-800 text-sm">
          ❌ {error}
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Registered Providers', value: doctors.length, color: 'text-blue-600', icon: '⚕️' },
          { label: 'Credentials Issued', value: sbts.length, color: 'text-gray-700', icon: '🔐' },
          { label: 'Active Credentials', value: validSbts.length, color: 'text-green-600', icon: '✅' },
          { label: 'Revoked / Expired', value: revokedSbts.length + expiredSbts.length, color: 'text-red-600', icon: '⚠️' },
        ].map(({ label, value, color, icon }) => (
          <div key={label} className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm">
            <div className="text-2xl mb-1">{icon}</div>
            <div className={`text-3xl font-bold ${color}`}>
              {loading ? '—' : value}
            </div>
            <div className="text-xs text-gray-500 mt-1">{label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Verify Patient */}
        <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-800 mb-1">Verify Patient Credential</h2>
          <p className="text-sm text-gray-500 mb-4">
            Any hospital or institution can verify a patient's on-chain credential.
          </p>
          <form onSubmit={handleVerify} className="space-y-3">
            <input
              value={verifyWallet}
              onChange={(e) => setVerifyWallet(e.target.value)}
              placeholder="Patient wallet address"
              required
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
            <button
              type="submit"
              disabled={verifyLoading}
              className="w-full bg-brand-700 hover:bg-brand-800 text-white py-2.5 rounded-lg text-sm font-medium disabled:opacity-50"
            >
              {verifyLoading ? 'Checking…' : 'Verify on Blockchain'}
            </button>
          </form>

          {verifyResult && (
            <div
              className={`mt-4 rounded-lg p-4 border ${
                verifyResult.verified
                  ? 'bg-green-50 border-green-200'
                  : 'bg-red-50 border-red-200'
              }`}
            >
              <div className="flex items-center gap-2 mb-2 font-semibold text-sm">
                {verifyResult.verified ? '✅ Valid Credential' : '❌ Invalid / Not Found'}
              </div>
              {verifyResult.onChain && (
                <div className="text-xs space-y-1 text-gray-600">
                  <div>
                    <span className="text-gray-400">Diagnosis: </span>
                    {verifyResult.onChain.diagnosisType}
                  </div>
                  <div>
                    <span className="text-gray-400">Expires: </span>
                    {formatTimestamp(verifyResult.onChain.expiresAt)}
                  </div>
                  <div>
                    <span className="text-gray-400">Revoked: </span>
                    {verifyResult.onChain.isRevoked ? 'Yes' : 'No'}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* By Category */}
        <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">
            Credentials by Disease Category
          </h2>
          {Object.keys(byCategory).length === 0 ? (
            <p className="text-sm text-gray-400">No credentials found.</p>
          ) : (
            <div className="space-y-3">
              {Object.entries(byCategory)
                .sort(([, a], [, b]) => b - a)
                .map(([category, count]) => {
                  const pct = Math.round((count / sbts.length) * 100)
                  return (
                    <div key={category}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-700">{category}</span>
                        <span className="text-gray-500">{count} patients</span>
                      </div>
                      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-brand-600 rounded-full"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  )
                })}
            </div>
          )}
        </div>
      </div>

      {/* ── Medical Product Availability ── */}
      {(() => {
        const providerMeta = PROVIDERS.find((p) => p.licenseNumber === selectedProvider)!
        const meds = PROVIDER_INVENTORY[selectedProvider]?.[selectedCategory] ?? []
        const totalStock = meds.reduce((s, m) => s + m.stock, 0)
        const totalMax   = meds.reduce((s, m) => s + m.maxStock, 0)
        const overallPct = totalMax > 0 ? Math.round((totalStock / totalMax) * 100) : 0
        const overallLevel = totalMax > 0 ? stockLevel(totalStock, totalMax) : 'ok'
        return (
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden mb-6">
            <div className="px-6 py-4 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-gray-800">Medical Product Availability</h2>
                <p className="text-sm text-gray-500 mt-0.5">Select a provider and disease category to view current stock levels</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <select value={selectedProvider} onChange={(e) => setSelectedProvider(e.target.value)} className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white">
                  {PROVIDERS.map((p) => <option key={p.licenseNumber} value={p.licenseNumber}>{p.name}</option>)}
                </select>
                <select value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)} className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white">
                  {DISEASE_CATEGORIES.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
                </select>
              </div>
            </div>
            <div className="px-6 py-3 bg-gray-50 border-b border-gray-100 flex flex-wrap items-center gap-4 text-xs text-gray-500">
              <span className="font-semibold text-gray-700 text-sm">{providerMeta.name}</span>
              <span>📍 {providerMeta.location}</span>
              <span>🏥 {providerMeta.specialty}</span>
              <span className="font-mono">{providerMeta.licenseNumber}</span>
              {meds.length > 0 && (
                <span className="ml-auto flex items-center gap-1.5">
                  Overall stock:
                  <span className={`font-semibold ${overallLevel === 'ok' ? 'text-green-600' : overallLevel === 'low' ? 'text-yellow-600' : 'text-red-600'}`}>{overallPct}%</span>
                  <span className={`w-2 h-2 rounded-full ${overallLevel === 'ok' ? 'bg-green-500' : overallLevel === 'low' ? 'bg-yellow-400' : 'bg-red-500'}`} />
                </span>
              )}
            </div>
            {meds.length === 0 ? (
              <div className="px-6 py-10 text-center text-gray-400 text-sm">No inventory data for this selection.</div>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 text-left text-xs text-gray-500 uppercase tracking-wide">
                    <th className="px-6 py-3">Medication</th>
                    <th className="px-6 py-3 hidden md:table-cell">Description</th>
                    <th className="px-6 py-3">Quantity</th>
                    <th className="px-6 py-3">Stock level</th>
                    <th className="px-6 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {meds.map((med) => {
                    const pct   = Math.min(Math.round((med.stock / med.maxStock) * 100), 100)
                    const level = stockLevel(med.stock, med.maxStock)
                    const barColor   = level === 'ok' ? 'bg-green-500'        : level === 'low' ? 'bg-yellow-400'        : 'bg-red-500'
                    const textColor  = level === 'ok' ? 'text-green-700'      : level === 'low' ? 'text-yellow-700'      : 'text-red-700'
                    const statusLabel = level === 'ok' ? 'Adequate'           : level === 'low' ? 'Low'                  : 'Critical'
                    const statusBg   = level === 'ok' ? 'bg-green-100 text-green-800' : level === 'low' ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'
                    return (
                      <tr key={med.name} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 font-medium text-gray-800">{med.name}</td>
                        <td className="px-6 py-4 hidden md:table-cell text-xs text-gray-500 max-w-xs">{med.description}</td>
                        <td className="px-6 py-4 tabular-nums">
                          <span className={`font-bold ${textColor}`}>{med.stock.toLocaleString()}</span>
                          <span className="text-gray-400 text-xs"> / {med.maxStock.toLocaleString()} {med.unit}</span>
                        </td>
                        <td className="px-6 py-4 w-40">
                          <div className="flex items-center gap-2">
                            <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                              <div className={`h-full rounded-full ${barColor}`} style={{ width: `${pct}%` }} />
                            </div>
                            <span className="text-xs text-gray-500 tabular-nums w-8 text-right">{pct}%</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${statusBg}`}>{level === 'critical' && '⚠ '}{statusLabel}</span>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            )}
            <div className="px-6 py-3 border-t border-gray-100 flex items-center gap-5 text-xs text-gray-400">
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-green-500" />Adequate ≥ 50%</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-yellow-400" />Low 15–49%</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-red-500" />Critical &lt; 15%</span>
            </div>
          </div>
        )
      })()}

      {/* Audit Trail */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-800">Audit Trail</h2>
          <p className="text-sm text-gray-500">Immutable on-chain credential history</p>
        </div>
        {sbts.length === 0 ? (
          <div className="px-6 py-8 text-center text-gray-400 text-sm">
            {loading ? 'Loading…' : 'No on-chain activity found.'}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 text-left text-xs text-gray-500 uppercase tracking-wide">
                  <th className="px-6 py-3">Event</th>
                  <th className="px-6 py-3">Patient</th>
                  <th className="px-6 py-3">Provider</th>
                  <th className="px-6 py-3">Category</th>
                  <th className="px-6 py-3">Date</th>
                  <th className="px-6 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {[...sbts]
                  .sort((a, b) => b.mintedAt - a.mintedAt)
                  .map((s) => {
                    const expired = s.expiresAt < now
                    return (
                      <tr
                        key={s.publicKey}
                        className="hover:bg-blue-50/40 cursor-default transition-colors"
                        onMouseMove={(e) => setTooltip({ sbt: s, x: e.clientX, y: e.clientY })}
                        onMouseLeave={() => setTooltip(null)}
                      >
                        <td className="px-6 py-4">
                          <span className="inline-flex items-center gap-1 text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full font-medium">
                            🔐 SBT Issued
                          </span>
                        </td>
                        <td className="px-6 py-4 font-mono text-xs text-gray-600">
                          {s.patientWallet.slice(0, 8)}…
                        </td>
                        <td className="px-6 py-4 font-mono text-xs text-gray-600">
                          {s.doctorWallet.slice(0, 8)}…
                        </td>
                        <td className="px-6 py-4 text-gray-700 font-medium">{s.diagnosisType}</td>
                        <td className="px-6 py-4 text-gray-500">{formatTimestamp(s.mintedAt)}</td>
                        <td className="px-6 py-4">
                          <StatusBadge
                            revoked={s.isRevoked}
                            expired={!s.isRevoked && expired}
                            valid={!s.isRevoked && !expired}
                            label="Valid"
                          />
                        </td>
                      </tr>
                    )
                  })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Diagnosis hover tooltip */}
      {tooltip && (() => {
        const info = DIAGNOSIS_INFO[tooltip.sbt.diagnosisType]
        if (!info) return null
        const TOOLTIP_W = 320
        const TOOLTIP_H = 280
        const left = Math.min(tooltip.x + 18, window.innerWidth - TOOLTIP_W - 12)
        const top = Math.min(tooltip.y + 12, window.innerHeight - TOOLTIP_H - 12)
        return (
          <div
            className="pointer-events-none fixed z-50 w-80 bg-white rounded-2xl border border-gray-200 shadow-2xl p-5 animate-fade-in"
            style={{ left, top }}
          >
            {/* Header */}
            <div className="flex items-center gap-2 mb-3">
              <span className="text-2xl">{info.icon}</span>
              <div>
                <p className="font-bold text-gray-900 text-sm leading-tight">{tooltip.sbt.diagnosisType}</p>
                <p className="text-xs text-gray-400">{info.prevalence}</p>
              </div>
            </div>

            {/* Description */}
            <p className="text-xs text-gray-600 mb-3 leading-relaxed">{info.description}</p>

            {/* Impact */}
            <div className={`rounded-lg border px-3 py-2 mb-3 text-xs ${IMPACT_STYLE[info.impactLevel]}`}>
              <div className="flex items-center gap-1.5 font-semibold mb-0.5">
                <span className={`w-2 h-2 rounded-full ${IMPACT_DOT[info.impactLevel]}`} />
                {info.impactLevel.charAt(0).toUpperCase() + info.impactLevel.slice(1)} health impact
              </div>
              <p className="leading-relaxed">{info.impact}</p>
            </div>

            {/* Meds */}
            <div className="mb-3">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Common treatments</p>
              <div className="flex flex-wrap gap-1.5">
                {info.commonMeds.map((med) => (
                  <span key={med} className="bg-blue-50 text-blue-700 text-xs px-2 py-0.5 rounded-full">{med}</span>
                ))}
              </div>
            </div>

            {/* Monitoring */}
            <div className="bg-gray-50 rounded-lg px-3 py-2 text-xs text-gray-600">
              <span className="font-semibold text-gray-700">Monitoring: </span>{info.monitoring}
            </div>
          </div>
        )
      })()}

      {/* Registered Providers */}
      {doctors.length > 0 && (
        <div className="mt-6 bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100">
            <h2 className="text-lg font-semibold text-gray-800">Registered Healthcare Providers</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 text-left text-xs text-gray-500 uppercase tracking-wide">
                  <th className="px-6 py-3">Name</th>
                  <th className="px-6 py-3">Specialty</th>
                  <th className="px-6 py-3">License</th>
                  <th className="px-6 py-3">Registered</th>
                  <th className="px-6 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {doctors.map((d) => (
                  <tr key={d.publicKey} className="hover:bg-gray-50">
                    <td className="px-6 py-4 font-medium text-gray-800">{d.name}</td>
                    <td className="px-6 py-4 text-gray-600">{d.specialty}</td>
                    <td className="px-6 py-4 text-gray-600 font-mono text-xs">{d.licenseNumber}</td>
                    <td className="px-6 py-4 text-gray-500">{formatTimestamp(d.registeredAt)}</td>
                    <td className="px-6 py-4">
                      <StatusBadge valid={d.isActive} label={d.isActive ? 'Active' : 'Inactive'} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  )
}
