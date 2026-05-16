import { useState, useEffect } from 'react'
import { useWallet, useConnection, useAnchorWallet } from '@solana/wallet-adapter-react'
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui'
import { useAuth } from '../context/AuthContext'
import { login, gdprDelete } from '../services/api'
import { fetchPatientSbts, formatTimestamp, isSbtValid, USE_MOCK_CHAIN } from '../services/solana'
import type { SbtToken } from '../types'
import StatusBadge from '../components/StatusBadge'

const LOGIN_MESSAGE = 'MedChain MK — Patient Authentication'

export default function PatientPortal() {
  const { publicKey, connected, signMessage } = useWallet()
  const anchorWallet = useAnchorWallet()
  const { connection } = useConnection()
  const { token, role, setAuth, clearAuth } = useAuth()

  const [sbts, setSbts] = useState<SbtToken[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [msg, setMsg] = useState<string | null>(null)
  const [confirmGdpr, setConfirmGdpr] = useState(false)

  const isLoggedIn = !!token && role === 'patient'

  useEffect(() => {
    if (connected && anchorWallet && publicKey) {
      loadSbts()
    }
  }, [connected, anchorWallet, publicKey])

  async function loadSbts() {
    if (!anchorWallet || !publicKey) return
    setLoading(true)
    try {
      const list = await fetchPatientSbts(connection, anchorWallet, publicKey.toString())
      setSbts(list)
    } finally {
      setLoading(false)
    }
  }

  async function handleLogin() {
    if (!publicKey) return
    setError(null)
    setLoading(true)
    try {
      if (USE_MOCK_CHAIN) {
        setAuth('mock-patient-token', 'patient', publicKey.toString())
        return
      }
      if (!signMessage) return
      const msgBytes = new TextEncoder().encode(LOGIN_MESSAGE)
      const sig = await signMessage(msgBytes)
      const auth = await login(publicKey.toString(), sig, LOGIN_MESSAGE)
      setAuth(auth.token, auth.role, auth.walletAddress)
    } catch (e: any) {
      setError(e.response?.data?.error || e.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleGdprDelete() {
    if (!publicKey) return
    setError(null)
    setLoading(true)
    try {
      await gdprDelete(publicKey.toString())
      setMsg(
        USE_MOCK_CHAIN
          ? 'Your personal data has been removed from this demo.'
          : 'Your personal data has been deleted from our systems. On-chain records remain for audit purposes only.',
      )
      setConfirmGdpr(false)
      clearAuth()
    } catch (e: any) {
      setError(e.response?.data?.error || e.message)
    } finally {
      setLoading(false)
    }
  }

  if (!connected) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-6">
        <span className="text-6xl">👤</span>
        <h2 className="text-2xl font-bold text-gray-800">Patient Portal</h2>
        <p className="text-gray-500 text-center max-w-sm">
          Connect your Solana wallet to view your medical credentials.
        </p>
        <WalletMultiButton />
      </div>
    )
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">👤 Patient Portal</h1>
          <p className="text-gray-500 text-sm mt-1 font-mono">
            {publicKey?.toString().slice(0, 16)}…
          </p>
        </div>
        <button
          onClick={loadSbts}
          className="text-sm text-brand-600 hover:underline"
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Refresh'}
        </button>
      </div>

      {msg && (
        <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg text-green-800 text-sm">
          ✅ {msg}
        </div>
      )}
      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-800 text-sm">
          ❌ {error}
        </div>
      )}

      {/* Credentials */}
      <section className="mb-8">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">
          My Medical Credentials
        </h2>
        {loading ? (
          <p className="text-gray-400 text-sm">Loading credentials…</p>
        ) : sbts.length === 0 ? (
          <div className="bg-gray-50 border border-dashed border-gray-300 rounded-xl p-8 text-center">
            <span className="text-4xl block mb-3">🔐</span>
            <p className="text-gray-500 text-sm">No credentials found for this wallet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {sbts.map((sbt) => {
              const valid = isSbtValid(sbt)
              const now = Math.floor(Date.now() / 1000)
              const expired = sbt.expiresAt < now
              return (
                <div
                  key={sbt.publicKey}
                  className={`bg-white rounded-2xl border-2 p-6 shadow-sm ${
                    sbt.isRevoked
                      ? 'border-red-200'
                      : expired
                      ? 'border-yellow-200'
                      : 'border-green-200'
                  }`}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <div className="text-2xl mb-1">🏥</div>
                      <h3 className="font-bold text-gray-900 text-lg">
                        {sbt.diagnosisType}
                      </h3>
                      <p className="text-xs text-gray-500">Soul-bound Medical Credential</p>
                    </div>
                    <StatusBadge
                      revoked={sbt.isRevoked}
                      expired={!sbt.isRevoked && expired}
                      valid={valid}
                      label="Valid"
                    />
                  </div>
                  <div className="space-y-2 text-sm text-gray-600">
                    <div>
                      <span className="text-gray-400">Issued: </span>
                      {formatTimestamp(sbt.mintedAt)}
                    </div>
                    <div>
                      <span className="text-gray-400">Expires: </span>
                      {formatTimestamp(sbt.expiresAt)}
                    </div>
                    <div className="font-mono text-xs break-all">
                      <span className="text-gray-400">Issuer: </span>
                      {sbt.doctorWallet.slice(0, 16)}…
                    </div>
                  </div>
                  {valid && (
                    <div className="mt-4 bg-green-50 rounded-lg p-3 text-xs text-green-700">
                      ✅ This credential is valid and can be verified by any registered provider.
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </section>

      {/* Medicine availability for their category */}
      {sbts.filter(isSbtValid).length > 0 && (
        <section className="mb-8">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">
            Medicine Availability for Your Condition
          </h2>
          <div className="bg-brand-50 border border-brand-200 rounded-xl p-5">
            <p className="text-sm text-brand-800 mb-3">
              Based on your verified condition: <strong>{sbts.filter(isSbtValid)[0].diagnosisType}</strong>
            </p>
            <div className="space-y-3">
              {[
                { name: 'Insulin Glargine', location: 'Clinical Hospital Skopje', qty: 4800, status: 'adequate' },
                { name: 'Metformin 1000mg', location: 'Pharmacy Zdravje', qty: 250, status: 'low' },
              ].map((med) => (
                <div
                  key={med.name}
                  className="flex items-center justify-between bg-white rounded-lg p-3 border border-brand-100"
                >
                  <div>
                    <div className="font-medium text-gray-800 text-sm">{med.name}</div>
                    <div className="text-xs text-gray-500">{med.location}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-bold text-gray-700">{med.qty.toLocaleString()} units</div>
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full ${
                        med.status === 'adequate'
                          ? 'bg-green-100 text-green-700'
                          : med.status === 'low'
                          ? 'bg-yellow-100 text-yellow-700'
                          : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {med.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* GDPR */}
      <section>
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Privacy & GDPR</h2>
        <div className="bg-white border border-gray-200 rounded-xl p-5 max-w-lg">
          <p className="text-sm text-gray-600 mb-4">
            Under GDPR, you can request the deletion of your personal data from our off-chain
            database. Note: on-chain records (wallet address + hash) cannot be deleted due to
            blockchain immutability.
          </p>

          {!isLoggedIn ? (
            <div className="space-y-3">
              <p className="text-xs text-gray-500">
                Sign in first to request data deletion.
              </p>
              <button
                onClick={handleLogin}
                disabled={loading}
                className="bg-gray-700 hover:bg-gray-800 text-white px-4 py-2 rounded-lg text-sm disabled:opacity-50"
              >
                {loading ? 'Signing…' : 'Sign & Login'}
              </button>
            </div>
          ) : !confirmGdpr ? (
            <button
              onClick={() => setConfirmGdpr(true)}
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm"
            >
              Request Data Deletion (GDPR)
            </button>
          ) : (
            <div className="space-y-3">
              <p className="text-sm font-medium text-red-700">
                ⚠️ This will permanently delete your encrypted personal data. Are you sure?
              </p>
              <div className="flex gap-3">
                <button
                  onClick={handleGdprDelete}
                  disabled={loading}
                  className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm disabled:opacity-50"
                >
                  {loading ? 'Deleting…' : 'Confirm Delete'}
                </button>
                <button
                  onClick={() => setConfirmGdpr(false)}
                  className="border border-gray-300 text-gray-600 px-4 py-2 rounded-lg text-sm hover:bg-gray-50"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
