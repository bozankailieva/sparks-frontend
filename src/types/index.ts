export interface AdminState {
  admin: string
  bump: number
}

export interface DoctorState {
  publicKey: string
  wallet: string
  name: string
  licenseNumber: string
  specialty: string
  isActive: boolean
  registeredAt: number
  bump: number
}

export interface SbtToken {
  publicKey: string
  patientWallet: string
  doctorWallet: string
  diagnosisType: string
  dataHash: string
  expiresAt: number
  isRevoked: boolean
  mintedAt: number
  bump: number
}

export interface PatientData {
  name: string
  emb: string
  diagnoses: string[]
  medications: string[]
  allergies: string[]
}

export interface AuthResponse {
  token: string
  role: 'doctor' | 'patient'
  walletAddress: string
}

export interface RegisterPatientResponse {
  id: string
  walletAddress: string
  dataHash: string
  createdAt: string
}

export interface VerifyPatientResponse {
  verified: boolean
  diagnosisType?: string
  expiresAt?: string
  onChain?: {
    patientWallet: string
    doctorWallet: string
    diagnosisType: string
    isRevoked: boolean
    expiresAt: number
    mintedAt: number
  }
  offChainMatch?: boolean
}

export type Role = 'admin' | 'doctor' | 'patient' | null
