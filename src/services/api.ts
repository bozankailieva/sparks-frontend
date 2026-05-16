import axios from 'axios'
import {
  USE_MOCK_CHAIN,
  mockGdprDelete,
  mockRegisterPatient,
  mockVerifyPatient,
} from './mockChain'
import type { AuthResponse, RegisterPatientResponse, VerifyPatientResponse, PatientData } from '../types'

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000'

const http = axios.create({ baseURL: BASE })

http.interceptors.request.use((cfg) => {
  const token = localStorage.getItem('jwt')
  if (token) cfg.headers.Authorization = `Bearer ${token}`
  return cfg
})

export async function login(
  walletAddress: string,
  signature: Uint8Array,
  message: string,
): Promise<AuthResponse> {
  const sigBase64 = Buffer.from(signature).toString('base64')
  const { data } = await http.post<AuthResponse>('/api/auth/login', {
    walletAddress,
    signature: sigBase64,
    message,
  })
  return data
}

export async function registerPatient(
  walletAddress: string,
  patientData: PatientData,
): Promise<RegisterPatientResponse> {
  if (USE_MOCK_CHAIN) return mockRegisterPatient(walletAddress, patientData)
  const { data } = await http.post<RegisterPatientResponse>('/api/patient/register', {
    walletAddress,
    patientData,
  })
  return data
}

export async function verifyPatient(
  walletAddress: string,
  patientData: PatientData,
): Promise<VerifyPatientResponse> {
  if (USE_MOCK_CHAIN) return mockVerifyPatient(walletAddress)
  const { data } = await http.post<VerifyPatientResponse>('/api/patient/verify', {
    walletAddress,
    patientData,
  })
  return data
}

export async function recordMint(params: {
  walletAddress: string
  doctorWallet: string
  mintSignature: string
  diagnosisType: string
  expiresAt: string
}) {
  const { data } = await http.post('/api/patient/mint-recorded', params)
  return data
}

export async function gdprDelete(walletAddress: string) {
  if (USE_MOCK_CHAIN) {
    await mockGdprDelete(walletAddress)
    return { ok: true }
  }
  const { data } = await http.delete('/api/patient/gdpr', { data: { walletAddress } })
  return data
}
