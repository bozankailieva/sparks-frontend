import { useState, useEffect } from 'react'
import { useWallet, useConnection, useAnchorWallet } from '@solana/wallet-adapter-react'
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui'
import { useAuth } from '../context/AuthContext'
import { login, registerPatient, verifyPatient, recordMint } from '../services/api'
import {
  mintSbt,
  fetchDoctorProfile,
  formatTimestamp,
  formatTxSuccess,
  USE_MOCK_CHAIN,
} from '../services/solana'
import type { DoctorState, PatientData, VerifyPatientResponse } from '../types'
import StatusBadge from '../components/StatusBadge'

const LOGIN_MESSAGE = 'MedChain MK — Doctor Authentication'

type Tab = 'dashboard' | 'register-patient' | 'mint-sbt' | 'verify'

export default function DoctorPortal() {
  const { publicKey, connected } = useWallet()
  const anchorWallet = useAnchorWallet()
  const { connection } = useConnection()
  const { token, role, setAuth } = useAuth()
  const { signMessage } = useWallet()

  const [tab, setTab] = useState<Tab>('dashboard')
  const [loading, setLoading] = useState(false)
  const [profileLoading, setProfileLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [txMsg, setTxMsg] = useState<string | null>(null)
  const [myProfile, setMyProfile] = useState<DoctorState | null | 'loading'>('loading')

  // Patient registration form
  const [patientWallet, setPatientWallet] = useState('')
  const [patientName, setPatientName] = useState('')
  const [patientEmb, setPatientEmb] = useState('')
  const [patientDiagnoses, setPatientDiagnoses] = useState('')
  const [patientMeds, setPatientMeds] = useState('')
  const [patientAllergies, setPatientAllergies] = useState('')
  const [registeredHash, setRegisteredHash] = useState<string | null>(null)

  // Mint SBT form
  const [mintPatientWallet, setMintPatientWallet] = useState('')
  const [mintDiagnosis, setMintDiagnosis] = useState('')
  const [mintDataHash, setMintDataHash] = useState('')
  const [mintExpiry, setMintExpiry] = useState('')

  // Verify form
  const [verifyWallet, setVerifyWallet] = useState('')
  const [verifyResult, setVerifyResult] = useState<VerifyPatientResponse | null>(null)

  // Load on-chain doctor profile whenever wallet or anchorWallet changes
  useEffect(() => {
    if (connected && anchorWallet && publicKey) {
      loadProfile()
    } else {
      setMyProfile('loading')
    }
  }, [connected, anchorWallet, publicKey])

  async function loadProfile() {
    if (!anchorWallet || !publicKey) return
    setProfileLoading(true)
    try {
      const mine = await fetchDoctorProfile(
        connection,
        anchorWallet,
        publicKey.toString(),
      )
      setMyProfile(mine)
    } catch {
      setMyProfile(null)
    } finally {
      setProfileLoading(false)
    }
  }

  // Optional backend login — used for patient data operations
  async function ensureBackendLogin(): Promise<boolean> {
    if (token && role === 'doctor') return true
    if (!publicKey || !signMessage) return false
    try {
      const msgBytes = new TextEncoder().encode(LOGIN_MESSAGE)
      const sig = await signMessage(msgBytes)
      const auth = await login(publicKey.toString(), sig, LOGIN_MESSAGE)
      if (auth.role !== 'doctor') {
        setError('Your wallet is not registered as a healthcare provider in the backend database. On-chain operations still work.')
        return false
      }
      setAuth(auth.token, auth.role, auth.walletAddress)
      return true
    } catch (e: any) {
      setError(e.response?.data?.error || e.message)
      return false
    }
  }

  async function handleRegisterPatient(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setTxMsg(null)
    setLoading(true)
    try {
      if (!USE_MOCK_CHAIN) {
        const ok = await ensureBackendLogin()
        if (!ok) { setLoading(false); return }
      }

      const patientData: PatientData = {
        name: patientName,
        emb: patientEmb,
        diagnoses: patientDiagnoses.split(',').map((s) => s.trim()).filter(Boolean),
        medications: patientMeds.split(',').map((s) => s.trim()).filter(Boolean),
        allergies: patientAllergies.split(',').map((s) => s.trim()).filter(Boolean),
      }
      const result = await registerPatient(patientWallet, patientData)
      setRegisteredHash(result.dataHash)
      setTxMsg(
        USE_MOCK_CHAIN
          ? 'Patient record saved successfully.'
          : `Patient registered! Data hash: ${result.dataHash}`,
      )
      setPatientWallet(''); setPatientName(''); setPatientEmb('')
      setPatientDiagnoses(''); setPatientMeds(''); setPatientAllergies('')
    } catch (e: any) {
      setError(e.response?.data?.error || e.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleMintSbt(e: React.FormEvent) {
    e.preventDefault()
    if (!anchorWallet) return
    setError(null)
    setTxMsg(null)
    setLoading(true)
    try {
      const expiryDate = new Date(mintExpiry)
      const tx = await mintSbt(
        connection,
        anchorWallet,
        mintPatientWallet,
        mintDiagnosis,
        mintDataHash,
        expiryDate,
      )
      setTxMsg(formatTxSuccess('SBT minted successfully.', tx))

      if (!USE_MOCK_CHAIN) {
        try {
          const ok = await ensureBackendLogin()
          if (ok) {
            await recordMint({
              walletAddress: mintPatientWallet,
              doctorWallet: anchorWallet.publicKey.toString(),
              mintSignature: tx,
              diagnosisType: mintDiagnosis,
              expiresAt: expiryDate.toISOString(),
            })
          }
        } catch { /* swallow — on-chain tx already succeeded */ }
      }

      setMintPatientWallet(''); setMintDiagnosis('')
      setMintDataHash(''); setMintExpiry('')
    } catch (e: any) {
      setError(e.response?.data?.error || e.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setVerifyResult(null)
    setLoading(true)
    try {
      const result = await verifyPatient(verifyWallet, {
        name: '', emb: '', diagnoses: [], medications: [], allergies: [],
      })
      setVerifyResult(result)
    } catch (e: any) {
      setError(e.response?.data?.error || e.message)
    } finally {
      setLoading(false)
    }
  }

  // ── Not connected ──────────────────────────────────────────────────────────
  if (!connected) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-6">
        <span className="text-6xl">⚕️</span>
        <h2 className="text-2xl font-bold text-gray-800">Healthcare Provider Portal</h2>
        <p className="text-gray-500 text-center max-w-sm">
          Connect your Solana wallet to access the provider panel.
        </p>
        <WalletMultiButton />
      </div>
    )
  }

  const profile = myProfile === 'loading' ? null : myProfile
  const isRegistered = !!profile

  const tabs: { key: Tab; label: string }[] = [
    { key: 'dashboard', label: 'My Profile' },
    { key: 'register-patient', label: 'Register Patient' },
    { key: 'mint-sbt', label: 'Issue Credential' },
    { key: 'verify', label: 'Verify Patient' },
  ]

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">⚕️ Healthcare Provider Portal</h1>
          <p className="text-gray-500 text-sm mt-1 font-mono">
            {publicKey?.toString().slice(0, 16)}…
            {isRegistered && (
              <span className="ml-2 bg-green-100 text-green-800 text-xs px-2 py-0.5 rounded-full font-medium">
                Registered Provider
              </span>
            )}
          </p>
        </div>
        <button
          onClick={loadProfile}
          className="text-sm text-brand-600 hover:underline"
          disabled={profileLoading}
        >
          {profileLoading ? 'Loading…' : 'Refresh'}
        </button>
      </div>

      {txMsg && (
        <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg text-green-800 text-sm break-all">
          {txMsg}
        </div>
      )}
      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-800 text-sm">
          ❌ {error}
          <button className="ml-2 underline" onClick={() => setError(null)}>dismiss</button>
        </div>
      )}

      {/* Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="flex gap-1">
          {tabs.map(({ key, label }) => (
            <button
              key={key}
              onClick={() => { setTab(key); setError(null); setTxMsg(null) }}
              className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                tab === key
                  ? 'border-green-600 text-green-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {label}
            </button>
          ))}
        </nav>
      </div>

      {/* ── My Profile ─────────────────────────────────────────────── */}
      {tab === 'dashboard' && (
        <div className="max-w-lg space-y-4">
          {profileLoading ? (
            <p className="text-gray-400 text-sm">Loading profile…</p>
          ) : profile ? (
            <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-800 text-lg">{profile.name}</h3>
                <StatusBadge valid={profile.isActive} label="Active" />
              </div>
              <div className="space-y-2 text-sm text-gray-600">
                <div><span className="text-gray-400 w-28 inline-block">License:</span>{profile.licenseNumber}</div>
                <div><span className="text-gray-400 w-28 inline-block">Specialty:</span>{profile.specialty}</div>
                <div><span className="text-gray-400 w-28 inline-block">Registered:</span>{formatTimestamp(profile.registeredAt)}</div>
                <div className="font-mono text-xs break-all pt-1">
                  <span className="text-gray-400">Wallet: </span>{profile.wallet}
                </div>
              </div>
            </div>
          ) : null}
        </div>
      )}

      {/* ── Register Patient ───────────────────────────────────────── */}
      {tab === 'register-patient' && (
        <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm max-w-lg">
          <h3 className="font-semibold text-gray-800 mb-1">Register Patient Record</h3>
          <p className="text-sm text-gray-500 mb-4">
            {USE_MOCK_CHAIN
              ? 'Patient records are stored locally for this demo. A data hash is generated for credential issuance.'
              : 'Patient data is AES-256 encrypted off-chain. Only a SHA-256 hash is stored on-chain. Signing a backend message will be requested on submit.'}
          </p>
          <form onSubmit={handleRegisterPatient} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Patient Wallet</label>
              <input
                value={patientWallet}
                onChange={(e) => setPatientWallet(e.target.value)}
                placeholder="Patient Solana public key"
                required
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                <input value={patientName} onChange={(e) => setPatientName(e.target.value)} required
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">EMB (ID)</label>
                <input value={patientEmb} onChange={(e) => setPatientEmb(e.target.value)} required
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Diagnoses <span className="text-gray-400 font-normal">(comma-separated)</span>
              </label>
              <input value={patientDiagnoses} onChange={(e) => setPatientDiagnoses(e.target.value)}
                placeholder="Diabetes Type 2, Hypertension" required
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Medications <span className="text-gray-400 font-normal">(comma-separated)</span>
              </label>
              <input value={patientMeds} onChange={(e) => setPatientMeds(e.target.value)}
                placeholder="Insulin Glargine, Metformin"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Allergies <span className="text-gray-400 font-normal">(comma-separated)</span>
              </label>
              <input value={patientAllergies} onChange={(e) => setPatientAllergies(e.target.value)}
                placeholder="Penicillin"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
            </div>
            <button type="submit" disabled={loading}
              className="w-full bg-green-600 hover:bg-green-700 text-white py-2.5 rounded-lg text-sm font-medium disabled:opacity-50">
              {loading ? 'Registering…' : USE_MOCK_CHAIN ? 'Register Patient' : 'Register Patient (Off-Chain Encrypted)'}
            </button>
          </form>
          {registeredHash && (
            <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-xs text-blue-700 font-medium mb-1">Data Hash — paste this when minting SBT:</p>
              <p className="text-xs font-mono break-all text-blue-900">{registeredHash}</p>
              <button onClick={() => { setMintDataHash(registeredHash); setTab('mint-sbt') }}
                className="mt-2 text-xs text-blue-700 underline">
                → Go to Issue Credential
              </button>
            </div>
          )}
        </div>
      )}

      {/* ── Mint SBT ───────────────────────────────────────────────── */}
      {tab === 'mint-sbt' && (
        <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm max-w-lg">
          <h3 className="font-semibold text-gray-800 mb-1">Issue Soul-bound Credential</h3>
          <p className="text-sm text-gray-500 mb-1">
            Issues a non-transferable soul-bound credential linked to the patient wallet.
          </p>
          <form onSubmit={handleMintSbt} className="space-y-4 mt-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Patient Wallet</label>
              <input value={mintPatientWallet} onChange={(e) => setMintPatientWallet(e.target.value)}
                placeholder="Patient Solana public key" required
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-green-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Diagnosis Type</label>
              <input value={mintDiagnosis} onChange={(e) => setMintDiagnosis(e.target.value)}
                placeholder="e.g. Diabetes Type 2" required maxLength={64}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Data Hash <span className="text-gray-400 font-normal">(64-char SHA-256 hex)</span>
              </label>
              <input value={mintDataHash} onChange={(e) => setMintDataHash(e.target.value)}
                placeholder="64-character hex from patient registration" required minLength={64} maxLength={64}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-green-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Expiry Date</label>
              <input type="date" value={mintExpiry} onChange={(e) => setMintExpiry(e.target.value)}
                required min={new Date().toISOString().split('T')[0]}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
            </div>
            <button type="submit" disabled={loading || !anchorWallet}
              className="w-full bg-green-600 hover:bg-green-700 text-white py-2.5 rounded-lg text-sm font-medium disabled:opacity-50">
              {loading ? 'Issuing credential…' : 'Issue Credential'}
            </button>
          </form>
        </div>
      )}

      {/* ── Verify ─────────────────────────────────────────────────── */}
      {tab === 'verify' && (
        <div className="max-w-lg space-y-4">
          <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
            <h3 className="font-semibold text-gray-800 mb-4">Verify Patient Credential</h3>
            <form onSubmit={handleVerify} className="space-y-3">
              <input value={verifyWallet} onChange={(e) => setVerifyWallet(e.target.value)}
                placeholder="Patient wallet address" required
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-green-500" />
              <button type="submit" disabled={loading}
                className="w-full bg-green-600 hover:bg-green-700 text-white py-2.5 rounded-lg text-sm font-medium disabled:opacity-50">
                {loading ? 'Checking…' : 'Verify Credential'}
              </button>
            </form>
          </div>
          {verifyResult && (
            <div className={`rounded-xl p-5 border ${verifyResult.verified ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
              <div className="flex items-center gap-2 mb-2 font-semibold text-sm">
                {verifyResult.verified ? '✅ Valid Credential' : '❌ Invalid / Not Found'}
              </div>
              {verifyResult.diagnosisType && (
                <p className="text-sm"><span className="text-gray-500">Diagnosis: </span>{verifyResult.diagnosisType}</p>
              )}
              {verifyResult.expiresAt && (
                <p className="text-sm"><span className="text-gray-500">Expires: </span>{new Date(verifyResult.expiresAt).toLocaleDateString()}</p>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
