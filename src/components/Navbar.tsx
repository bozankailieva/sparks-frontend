import { Link, useLocation } from 'react-router-dom'
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui'
import { useAuth } from '../context/AuthContext'
import { useWallet } from '@solana/wallet-adapter-react'

const links = [
  { to: '/', label: 'Home' },
  { to: '/admin', label: 'MoH Admin' },
  { to: '/doctor', label: 'Provider' },
  { to: '/patient', label: 'Patient' },
  { to: '/dashboard', label: 'Public Audit' },
]

export default function Navbar() {
  const { pathname } = useLocation()
  const { clearAuth, role } = useAuth()
  const { disconnect, connected } = useWallet()

  function handleLogout() {
    clearAuth()
    disconnect()
  }

  return (
    <header
      className="sticky top-0 z-40 shadow-lg shadow-blue-900/10"
      style={{
        background: 'rgba(15, 40, 100, 0.82)',
        backdropFilter: 'blur(20px) saturate(180%)',
        WebkitBackdropFilter: 'blur(20px) saturate(180%)',
        borderBottom: '1px solid rgba(255,255,255,0.08)',
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center shadow-md shadow-blue-500/30">
              <span className="text-white text-base">🏥</span>
            </div>
            <Link to="/" className="font-bold text-lg tracking-tight" style={{ fontFamily: "'Playfair Display', Georgia, serif", color: 'white' }}>
              MedChain <span className="text-blue-300">MK</span>
            </Link>
          </div>

          {/* Nav links */}
          <nav className="hidden md:flex items-center gap-0.5">
            {links.map(({ to, label }) => (
              <Link
                key={to}
                to={to}
                className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all duration-150 ${
                  pathname === to
                    ? 'bg-white/15 text-white shadow-sm'
                    : 'text-blue-100/80 hover:bg-white/10 hover:text-white'
                }`}
              >
                {label}
              </Link>
            ))}
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-3">
            {role && (
              <span className="text-xs text-blue-200 capitalize hidden sm:block bg-white/10 px-2.5 py-1 rounded-full">
                {role}
              </span>
            )}
            <WalletMultiButton className="!h-9 !text-sm !rounded-lg" />
            {connected && role && (
              <button
                onClick={handleLogout}
                className="text-blue-200 hover:text-white text-sm hidden sm:block transition-colors"
              >
                Logout
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
