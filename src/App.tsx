import { useMemo } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { ConnectionProvider, WalletProvider } from '@solana/wallet-adapter-react'
import { WalletModalProvider } from '@solana/wallet-adapter-react-ui'
import { clusterApiUrl } from '@solana/web3.js'
import { AuthProvider } from './context/AuthContext'
import Layout from './components/Layout'
import Home from './pages/Home'
import AdminPortal from './pages/AdminPortal'
import DoctorPortal from './pages/DoctorPortal'
import PatientPortal from './pages/PatientPortal'
import PublicDashboard from './pages/PublicDashboard'

const RPC_URL = import.meta.env.VITE_SOLANA_RPC_URL || clusterApiUrl('devnet')

export default function App() {
  const wallets = useMemo(() => [], [])

  return (
    <ConnectionProvider endpoint={RPC_URL}>
      <WalletProvider wallets={wallets} autoConnect>
        <WalletModalProvider>
          <AuthProvider>
            <BrowserRouter>
              <Routes>
                <Route element={<Layout />}>
                  <Route path="/" element={<Home />} />
                  <Route path="/admin" element={<AdminPortal />} />
                  <Route path="/doctor" element={<DoctorPortal />} />
                  <Route path="/patient" element={<PatientPortal />} />
                  <Route path="/dashboard" element={<PublicDashboard />} />
                </Route>
              </Routes>
            </BrowserRouter>
          </AuthProvider>
        </WalletModalProvider>
      </WalletProvider>
    </ConnectionProvider>
  )
}
