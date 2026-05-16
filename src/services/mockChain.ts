import type {
  AdminState,
  DoctorState,
  PatientData,
  RegisterPatientResponse,
  SbtToken,
  VerifyPatientResponse,
} from '../types'

const STORAGE_KEY = 'medchain-mock-state'

export const USE_MOCK_CHAIN =
  import.meta.env.VITE_USE_MOCK_CHAIN !== 'false'

interface MockPatientRecord {
  wallet: string
  patientData: PatientData
  dataHash: string
  registeredAt: number
}

interface MockChainState {
  admin: AdminState | null
  doctors: DoctorState[]
  sbts: SbtToken[]
  patients: MockPatientRecord[]
}

function nowUnix() {
  return Math.floor(Date.now() / 1000)
}

function fakeTx(label: string) {
  const id = crypto.randomUUID().replace(/-/g, '').slice(0, 32)
  return `mock_${label}_${id}`
}

function delay(ms = 900) {
  return new Promise((r) => setTimeout(r, ms))
}

function load(): MockChainState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return normalizeState(JSON.parse(raw) as MockChainState)
  } catch {
    /* ignore */
  }
  return { admin: null, doctors: [], sbts: [], patients: [] }
}

function normalizeState(raw: MockChainState): MockChainState {
  return { ...raw, patients: raw.patients ?? [] }
}

function save(state: MockChainState) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}

export function seedDemoData(adminWallet: string): MockChainState {
  const t = nowUnix()
  return {
    admin: { admin: adminWallet, bump: 255 },
    patients: [],
    doctors: [
      {
        publicKey: 'mock-pda-pharm-zdravje',
        wallet: 'HN7cABqLq46Es1jh92dQQisAq662SmxELLLsHHe4YWrH',
        name: 'Pharmacy Zdravje',
        licenseNumber: 'MK-PHM-001',
        specialty: 'General Pharmacy',
        isActive: true,
        registeredAt: t - 86400 * 120,
        bump: 254,
      },
      {
        publicKey: 'mock-pda-hospital-skopje',
        wallet: 'DRpbCBMxVnDK7mVeX7b98WKMqYWAtFB9JC8rbmBVVFQT',
        name: 'City Hospital Skopje',
        licenseNumber: 'MK-HOS-002',
        specialty: 'General Medicine',
        isActive: true,
        registeredAt: t - 86400 * 90,
        bump: 253,
      },
      {
        publicKey: 'mock-pda-remedika',
        wallet: 'GKvqsuNcoBMuZFBxhm3RuHmGxQUi7jwSmNkUNBD7CBHH',
        name: 'Pharmacy Remedika',
        licenseNumber: 'MK-PHM-003',
        specialty: 'Specialized Pharmacy',
        isActive: true,
        registeredAt: t - 86400 * 60,
        bump: 252,
      },
      {
        publicKey: 'mock-pda-tetovo',
        wallet: 'BrEqc6zHVR79zFJNjv99MBaHRGFzMKzCrHjFKnDmqHLF',
        name: 'Health Center Tetovo',
        licenseNumber: 'MK-HC-004',
        specialty: 'Primary Care',
        isActive: true,
        registeredAt: t - 86400 * 30,
        bump: 251,
      },
    ],
    sbts: [
      {
        publicKey: 'mock-sbt-001',
        patientWallet: '7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU',
        doctorWallet: 'HN7cABqLq46Es1jh92dQQisAq662SmxELLLsHHe4YWrH',
        diagnosisType: 'Hypertension',
        dataHash: 'a3f5c8d91e2b7046f1a9c3e5d7b8024f6a1c9e3d5b7024861f0a2c4e6d8b9012',
        expiresAt: t + 86400 * 365,
        isRevoked: false,
        mintedAt: t - 86400 * 14,
        bump: 250,
      },
      {
        publicKey: 'mock-sbt-002',
        patientWallet: '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9wYtqWG',
        doctorWallet: 'DRpbCBMxVnDK7mVeX7b98WKMqYWAtFB9JC8rbmBVVFQT',
        diagnosisType: 'Type 2 Diabetes',
        dataHash: 'b4e6d9f02c3a8157e2b0d4f6a8c9013e5d7b9246810a2c4e6f8d0b2a4c6e8f0124',
        expiresAt: t + 86400 * 180,
        isRevoked: false,
        mintedAt: t - 86400 * 7,
        bump: 249,
      },
      {
        publicKey: 'mock-sbt-003',
        patientWallet: '4vJ9JU1bJJE96FWSJKvHsmmFADFg4qNZM5YrRC14umz7',
        doctorWallet: 'GKvqsuNcoBMuZFBxhm3RuHmGxQUi7jwSmNkUNBD7CBHH',
        diagnosisType: 'Chronic Asthma',
        dataHash: 'c5f7e0a13d4b9268f3c1e5a7b9d0124f6a8c0e2d4b6a8024681e0c2a4f6d8e0125',
        expiresAt: t - 86400 * 2,
        isRevoked: false,
        mintedAt: t - 86400 * 400,
        bump: 248,
      },
      {
        publicKey: 'mock-sbt-004',
        patientWallet: '3q2k8mN5pR7sT9vW1xY3zA5bC7dE9fG1hJ3kL5mN7pQ',
        doctorWallet: 'BrEqc6zHVR79zFJNjv99MBaHRGFzMKzCrHjFKnDmqHLF',
        diagnosisType: 'Anticoagulant Therapy',
        dataHash: 'd6a8f1b24e5c0379a4d2f6b8c0e1235a7b9d01246802e4c6a8f0d2b4e6a8c0126',
        expiresAt: t + 86400 * 90,
        isRevoked: true,
        mintedAt: t - 86400 * 45,
        bump: 247,
      },
    ],
  }
}

export async function mockFetchAdminState(): Promise<AdminState | null> {
  await delay(300)
  return load().admin
}

export async function mockFetchAllDoctors(): Promise<DoctorState[]> {
  await delay(400)
  return load().doctors
}

export async function mockEnsureDoctorProfile(wallet: string): Promise<DoctorState> {
  await delay(350)
  const state = load()
  const existing = state.doctors.find((d) => d.wallet === wallet)
  if (existing) return existing

  if (!state.admin) {
    state.admin = { admin: wallet, bump: 255 }
  }

  const doctor: DoctorState = {
    publicKey: `mock-pda-${wallet.slice(0, 8)}`,
    wallet,
    name: 'Healthcare Provider',
    licenseNumber: `MK-PRV-${wallet.slice(0, 6).toUpperCase()}`,
    specialty: 'General Practice',
    isActive: true,
    registeredAt: nowUnix(),
    bump: 200,
  }
  state.doctors.push(doctor)
  save(state)
  return doctor
}

async function sha256Hex(input: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input))
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

export async function mockRegisterPatient(
  walletAddress: string,
  patientData: PatientData,
): Promise<RegisterPatientResponse> {
  await delay(900)
  const state = load()
  const dataHash = await sha256Hex(JSON.stringify({ walletAddress, patientData, t: Date.now() }))
  const record: MockPatientRecord = {
    wallet: walletAddress,
    patientData,
    dataHash,
    registeredAt: nowUnix(),
  }
  const idx = state.patients.findIndex((p) => p.wallet === walletAddress)
  if (idx >= 0) state.patients[idx] = record
  else state.patients.push(record)
  save(state)
  return {
    id: `mock-patient-${walletAddress.slice(0, 8)}`,
    walletAddress,
    dataHash,
    createdAt: new Date().toISOString(),
  }
}

export async function mockVerifyPatient(walletAddress: string): Promise<VerifyPatientResponse> {
  await delay(700)
  const state = load()
  const t = nowUnix()
  const sbts = state.sbts.filter((s) => s.patientWallet === walletAddress)
  const valid = sbts.find((s) => !s.isRevoked && s.expiresAt > t)
  const latest = valid ?? sbts[0]

  if (latest) {
    return {
      verified: !!valid,
      diagnosisType: latest.diagnosisType,
      expiresAt: new Date(latest.expiresAt * 1000).toISOString(),
      onChain: {
        patientWallet: latest.patientWallet,
        doctorWallet: latest.doctorWallet,
        diagnosisType: latest.diagnosisType,
        isRevoked: latest.isRevoked,
        expiresAt: latest.expiresAt,
        mintedAt: latest.mintedAt,
      },
      offChainMatch: true,
    }
  }

  const patient = state.patients.find((p) => p.wallet === walletAddress)
  if (patient) {
    return {
      verified: true,
      diagnosisType: patient.patientData.diagnoses[0] ?? 'Registered patient',
      expiresAt: undefined,
      offChainMatch: true,
    }
  }

  return { verified: false }
}

export async function mockFetchAllSbts(): Promise<SbtToken[]> {
  await delay(400)
  return load().sbts
}

function ensureDemoDoctors(state: MockChainState): void {
  const defaults: Array<Pick<DoctorState, 'wallet' | 'name' | 'licenseNumber' | 'specialty'>> = [
    {
      wallet: 'HN7cABqLq46Es1jh92dQQisAq662SmxELLLsHHe4YWrH',
      name: 'Pharmacy Zdravje',
      licenseNumber: 'MK-PHM-001',
      specialty: 'General Pharmacy',
    },
    {
      wallet: 'DRpbCBMxVnDK7mVeX7b98WKMqYWAtFB9JC8rbmBVVFQT',
      name: 'City Hospital Skopje',
      licenseNumber: 'MK-HOS-002',
      specialty: 'General Medicine',
    },
  ]
  for (const d of defaults) {
    if (state.doctors.some((x) => x.wallet === d.wallet)) continue
    state.doctors.push({
      publicKey: `mock-pda-${d.wallet.slice(0, 8)}`,
      wallet: d.wallet,
      name: d.name,
      licenseNumber: d.licenseNumber,
      specialty: d.specialty,
      isActive: true,
      registeredAt: nowUnix() - 86400 * 60,
      bump: 200,
    })
  }
}

function seedPatientCredentials(state: MockChainState, patientWallet: string): SbtToken[] {
  ensureDemoDoctors(state)
  if (!state.admin) {
    state.admin = { admin: state.doctors[0]?.wallet ?? patientWallet, bump: 255 }
  }

  const t = nowUnix()
  const pharmacy = state.doctors[0]
  const hospital = state.doctors[1] ?? pharmacy

  const demo: SbtToken[] = [
    {
      publicKey: `mock-sbt-${patientWallet.slice(0, 8)}-primary`,
      patientWallet,
      doctorWallet: hospital.wallet,
      diagnosisType: 'Type 2 Diabetes',
      dataHash: 'a3f5c8d91e2b7046f1a9c3e5d7b8024f6a1c9e3d5b7024861f0a2c4e6d8b9012',
      expiresAt: t + 86400 * 365,
      isRevoked: false,
      mintedAt: t - 86400 * 45,
      bump: 240,
    },
    {
      publicKey: `mock-sbt-${patientWallet.slice(0, 8)}-secondary`,
      patientWallet,
      doctorWallet: pharmacy.wallet,
      diagnosisType: 'Hypertension',
      dataHash: 'b4e6d9f02c3a8157e2b0d4f6a8c9013e5d7b9246810a2c4e6f8d0b2a4c6e8f0124',
      expiresAt: t + 86400 * 120,
      isRevoked: false,
      mintedAt: t - 86400 * 20,
      bump: 239,
    },
    {
      publicKey: `mock-sbt-${patientWallet.slice(0, 8)}-archived`,
      patientWallet,
      doctorWallet: hospital.wallet,
      diagnosisType: 'Seasonal Allergy',
      dataHash: 'c5f7e0a13d4b9268f3c1e5a7b9d0124f6a8c0e2d4b6a8024681e0c2a4f6d8e0125',
      expiresAt: t - 86400 * 10,
      isRevoked: false,
      mintedAt: t - 86400 * 400,
      bump: 238,
    },
  ]

  state.sbts.push(...demo)
  return demo
}

export async function mockFetchPatientSbts(patientWallet: string): Promise<SbtToken[]> {
  await delay(450)
  const state = load()
  const existing = state.sbts.filter((s) => s.patientWallet === patientWallet)
  if (existing.length > 0) return existing

  const seeded = seedPatientCredentials(state, patientWallet)
  save(state)
  return seeded
}

export async function mockGdprDelete(walletAddress: string): Promise<void> {
  await delay(800)
  const state = load()
  state.patients = state.patients.filter((p) => p.wallet !== walletAddress)
  save(state)
}

export async function mockInitialize(adminWallet: string): Promise<string> {
  await delay(1200)
  const state = load()
  if (state.admin) {
    throw new Error('Program is already initialized on this demo network.')
  }
  const seeded = seedDemoData(adminWallet)
  save(seeded)
  return fakeTx('initialize')
}

export async function mockRegisterDoctor(
  doctorWallet: string,
  name: string,
  licenseNumber: string,
  specialty: string,
): Promise<string> {
  await delay(1100)
  const state = load()
  if (!state.admin) throw new Error('Program not initialized. Initialize first.')
  if (state.doctors.some((d) => d.wallet === doctorWallet)) {
    throw new Error('This provider wallet is already registered.')
  }
  const doctor: DoctorState = {
    publicKey: `mock-pda-${doctorWallet.slice(0, 8)}`,
    wallet: doctorWallet,
    name,
    licenseNumber,
    specialty,
    isActive: true,
    registeredAt: nowUnix(),
    bump: 200,
  }
  state.doctors.push(doctor)
  save(state)
  return fakeTx('register_doctor')
}

export async function mockRevokeSbt(
  patientWallet: string,
  doctorWallet: string,
): Promise<string> {
  await delay(1000)
  const state = load()
  const sbt = state.sbts.find(
    (s) => s.patientWallet === patientWallet && s.doctorWallet === doctorWallet,
  )
  if (!sbt) throw new Error('No credential found for this patient and provider pair.')
  if (sbt.isRevoked) throw new Error('This SBT has already been revoked.')
  sbt.isRevoked = true
  save(state)
  return fakeTx('revoke_sbt')
}

export async function mockMintSbt(
  patientWallet: string,
  doctorWallet: string,
  diagnosisType: string,
  dataHash: string,
  expiresAt: Date,
): Promise<string> {
  await delay(1100)
  const state = load()
  const t = nowUnix()
  const expiresUnix = Math.floor(expiresAt.getTime() / 1000)
  if (expiresUnix <= t) throw new Error('expires_at must be a future Unix timestamp')
  state.sbts.push({
    publicKey: `mock-sbt-${crypto.randomUUID().slice(0, 8)}`,
    patientWallet,
    doctorWallet,
    diagnosisType,
    dataHash,
    expiresAt: expiresUnix,
    isRevoked: false,
    mintedAt: t,
    bump: 199,
  })
  save(state)
  return fakeTx('mint_sbt')
}

export function resetMockChain() {
  localStorage.removeItem(STORAGE_KEY)
}
