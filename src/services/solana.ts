import {
  Connection,
  PublicKey,
  SystemProgram,
  clusterApiUrl,
} from '@solana/web3.js'
import {
  USE_MOCK_CHAIN,
  mockFetchAdminState,
  mockFetchAllDoctors,
  mockFetchAllSbts,
  mockInitialize,
  mockRegisterDoctor,
  mockRevokeSbt,
  mockMintSbt,
  mockEnsureDoctorProfile,
  mockFetchPatientSbts,
} from './mockChain'
import { AnchorProvider, Program, BN } from '@coral-xyz/anchor'
import type { AnchorWallet } from '@solana/wallet-adapter-react'
import { IDL } from '../idl/medical_sbt'
import type { AdminState, DoctorState, SbtToken } from '../types'

export const PROGRAM_ID = new PublicKey(
  import.meta.env.VITE_PROGRAM_ID || 'AjthD9dh7ZpXNyFu559EXtMhWqnQcGPEgVpkyTasywTe',
)

export const RPC_URL =
  import.meta.env.VITE_SOLANA_RPC_URL || clusterApiUrl('devnet')

export const ADMIN_SEED = Buffer.from('admin')
export const DOCTOR_SEED = Buffer.from('doctor')
export const SBT_SEED = Buffer.from('sbt')

export function getConnection() {
  return new Connection(RPC_URL, 'confirmed')
}

export function getProgram(connection: Connection, wallet: AnchorWallet) {
  const provider = new AnchorProvider(connection, wallet, { commitment: 'confirmed' })
  // Anchor 0.30.x: programId is embedded in IDL.address; only pass (idl, provider)
  return new Program(IDL as any, provider)
}

export function getAdminPda(): [PublicKey, number] {
  return PublicKey.findProgramAddressSync([ADMIN_SEED], PROGRAM_ID)
}

export function getDoctorPda(doctorWallet: PublicKey): [PublicKey, number] {
  return PublicKey.findProgramAddressSync(
    [DOCTOR_SEED, doctorWallet.toBytes()],
    PROGRAM_ID,
  )
}

export function getSbtPda(
  patientWallet: PublicKey,
  doctorWallet: PublicKey,
): [PublicKey, number] {
  return PublicKey.findProgramAddressSync(
    [SBT_SEED, patientWallet.toBytes(), doctorWallet.toBytes()],
    PROGRAM_ID,
  )
}

export { USE_MOCK_CHAIN }

export async function fetchAdminState(
  connection: Connection,
  wallet: AnchorWallet,
): Promise<AdminState | null> {
  if (USE_MOCK_CHAIN) return mockFetchAdminState()
  try {
    const program = getProgram(connection, wallet)
    const [adminPda] = getAdminPda()
    const state = await (program.account as any).adminState.fetch(adminPda)
    return { admin: state.admin.toString(), bump: state.bump }
  } catch {
    return null
  }
}

export async function fetchAllDoctors(
  connection: Connection,
  wallet: AnchorWallet,
): Promise<DoctorState[]> {
  if (USE_MOCK_CHAIN) return mockFetchAllDoctors()
  try {
    const program = getProgram(connection, wallet)
    const accounts = await (program.account as any).doctorState.all()
    return accounts.map((a: any) => ({
      publicKey: a.publicKey.toString(),
      wallet: a.account.wallet.toString(),
      name: a.account.name,
      licenseNumber: a.account.licenseNumber,
      specialty: a.account.specialty,
      isActive: a.account.isActive,
      registeredAt: a.account.registeredAt.toNumber(),
      bump: a.account.bump,
    }))
  } catch {
    return []
  }
}

export async function fetchAllSbts(
  connection: Connection,
  wallet: AnchorWallet,
): Promise<SbtToken[]> {
  if (USE_MOCK_CHAIN) return mockFetchAllSbts()
  try {
    const program = getProgram(connection, wallet)
    const accounts = await (program.account as any).sbtToken.all()
    return accounts.map((a: any) => ({
      publicKey: a.publicKey.toString(),
      patientWallet: a.account.patientWallet.toString(),
      doctorWallet: a.account.doctorWallet.toString(),
      diagnosisType: a.account.diagnosisType,
      dataHash: a.account.dataHash,
      expiresAt: a.account.expiresAt.toNumber(),
      isRevoked: a.account.isRevoked,
      mintedAt: a.account.mintedAt.toNumber(),
      bump: a.account.bump,
    }))
  } catch {
    return []
  }
}

export async function fetchDoctorProfile(
  connection: Connection,
  wallet: AnchorWallet,
  doctorWallet: string,
): Promise<DoctorState | null> {
  if (USE_MOCK_CHAIN) return mockEnsureDoctorProfile(doctorWallet)
  const doctors = await fetchAllDoctors(connection, wallet)
  return doctors.find((d) => d.wallet === doctorWallet) ?? null
}

export async function fetchPatientSbts(
  connection: Connection,
  wallet: AnchorWallet,
  patientWallet: string,
): Promise<SbtToken[]> {
  if (USE_MOCK_CHAIN) return mockFetchPatientSbts(patientWallet)
  const all = await fetchAllSbts(connection, wallet)
  return all.filter((s) => s.patientWallet === patientWallet)
}

export async function initializeProgram(
  connection: Connection,
  wallet: AnchorWallet,
): Promise<string> {
  if (USE_MOCK_CHAIN) {
    return mockInitialize(wallet.publicKey.toString())
  }
  const program = getProgram(connection, wallet)
  const [adminPda] = getAdminPda()
  const tx = await (program.methods as any)
    .initialize()
    .accounts({
      adminState: adminPda,
      admin: wallet.publicKey,
      systemProgram: SystemProgram.programId,
    })
    .rpc()
  return tx
}

export async function registerDoctor(
  connection: Connection,
  wallet: AnchorWallet,
  doctorWalletAddress: string,
  name: string,
  licenseNumber: string,
  specialty: string,
): Promise<string> {
  if (USE_MOCK_CHAIN) {
    return mockRegisterDoctor(doctorWalletAddress, name, licenseNumber, specialty)
  }
  const program = getProgram(connection, wallet)
  const [adminPda] = getAdminPda()
  const doctorWalletPk = new PublicKey(doctorWalletAddress)
  const [doctorPda] = getDoctorPda(doctorWalletPk)

  const tx = await (program.methods as any)
    .registerDoctor(name, licenseNumber, specialty)
    .accounts({
      adminState: adminPda,
      doctorState: doctorPda,
      doctorWallet: doctorWalletPk,
      admin: wallet.publicKey,
      systemProgram: SystemProgram.programId,
    })
    .rpc()
  return tx
}

export async function mintSbt(
  connection: Connection,
  wallet: AnchorWallet,
  patientWalletAddress: string,
  diagnosisType: string,
  dataHash: string,
  expiresAt: Date,
): Promise<string> {
  if (USE_MOCK_CHAIN) {
    return mockMintSbt(
      patientWalletAddress,
      wallet.publicKey.toString(),
      diagnosisType,
      dataHash,
      expiresAt,
    )
  }
  const program = getProgram(connection, wallet)
  const patientWalletPk = new PublicKey(patientWalletAddress)
  const [doctorPda] = getDoctorPda(wallet.publicKey)
  const [sbtPda] = getSbtPda(patientWalletPk, wallet.publicKey)
  const expiresAtUnix = new BN(Math.floor(expiresAt.getTime() / 1000))

  const tx = await (program.methods as any)
    .mintSbt(diagnosisType, dataHash, expiresAtUnix)
    .accounts({
      doctorState: doctorPda,
      sbtToken: sbtPda,
      patientWallet: patientWalletPk,
      doctor: wallet.publicKey,
      systemProgram: SystemProgram.programId,
    })
    .rpc()
  return tx
}

export async function revokeSbt(
  connection: Connection,
  wallet: AnchorWallet,
  patientWalletAddress: string,
  doctorWalletAddress: string,
): Promise<string> {
  if (USE_MOCK_CHAIN) {
    return mockRevokeSbt(patientWalletAddress, doctorWalletAddress)
  }
  const program = getProgram(connection, wallet)
  const [adminPda] = getAdminPda()
  const patientPk = new PublicKey(patientWalletAddress)
  const doctorPk = new PublicKey(doctorWalletAddress)
  const [sbtPda] = getSbtPda(patientPk, doctorPk)

  const tx = await (program.methods as any)
    .revokeSbt()
    .accounts({
      adminState: adminPda,
      sbtToken: sbtPda,
      authority: wallet.publicKey,
    })
    .rpc()
  return tx
}

/** User-facing success text; omits mock transaction ids. */
export function formatTxSuccess(message: string, tx: string): string {
  if (tx.startsWith('mock_')) return message
  return `${message} TX: ${tx}`
}

export function formatTimestamp(unix: number): string {
  return new Date(unix * 1000).toLocaleDateString('en-GB', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

export function isSbtValid(sbt: SbtToken): boolean {
  return !sbt.isRevoked && sbt.expiresAt > Math.floor(Date.now() / 1000)
}
