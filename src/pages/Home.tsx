import { useNavigate } from 'react-router-dom'

const roles = [
  {
    to: '/admin',
    icon: '🏛️',
    title: 'Ministry of Health',
    subtitle: 'MoH Administrator',
    description:
      'Initialize the system, register healthcare providers, issue patient identity credentials, and oversee the national pharmaceutical supply chain.',
    gradient: 'from-blue-500/10 to-indigo-500/10',
    border: 'hover:border-blue-400/60',
    iconBg: 'from-blue-500 to-indigo-600',
    badge: 'bg-blue-100/80 text-blue-800',
    badgeLabel: 'Admin Access',
    accentBar: 'bg-gradient-to-r from-blue-500 to-indigo-500',
  },
  {
    to: '/doctor',
    icon: '⚕️',
    title: 'Healthcare Provider',
    subtitle: 'Doctor / Pharmacy',
    description:
      'Register patients, issue Soul-bound Token credentials, dispense medicines, and maintain patient medical records.',
    gradient: 'from-emerald-500/10 to-teal-500/10',
    border: 'hover:border-emerald-400/60',
    iconBg: 'from-emerald-500 to-teal-600',
    badge: 'bg-green-100/80 text-green-800',
    badgeLabel: 'Provider Access',
    accentBar: 'bg-gradient-to-r from-emerald-500 to-teal-500',
  },
  {
    to: '/patient',
    icon: '👤',
    title: 'Patient',
    subtitle: 'Credential Holder',
    description:
      'Connect your wallet to view your verified medical credentials, check medicine availability for your condition, and manage your privacy.',
    gradient: 'from-violet-500/10 to-purple-500/10',
    border: 'hover:border-violet-400/60',
    iconBg: 'from-violet-500 to-purple-600',
    badge: 'bg-purple-100/80 text-purple-800',
    badgeLabel: 'Patient Access',
    accentBar: 'bg-gradient-to-r from-violet-500 to-purple-500',
  },
  {
    to: '/dashboard',
    icon: '📊',
    title: 'Public Dashboard',
    subtitle: 'Auditor / Citizen',
    description:
      'No wallet required. View aggregated supply statistics, audit trail, shortage alerts, and verify any patient credential on-chain.',
    gradient: 'from-amber-500/10 to-orange-500/10',
    border: 'hover:border-amber-400/60',
    iconBg: 'from-amber-500 to-orange-500',
    badge: 'bg-orange-100/80 text-orange-800',
    badgeLabel: 'Public Access',
    accentBar: 'bg-gradient-to-r from-amber-500 to-orange-500',
  },
]

export default function Home() {
  const navigate = useNavigate()

  return (
    <div>
      {/* Hero */}
      <div className="text-center py-14">
        <div className="inline-flex items-center gap-2 bg-blue-50/80 backdrop-blur-sm text-blue-700 text-xs font-semibold px-4 py-1.5 rounded-full border border-blue-200/60 mb-6 shadow-sm">
          <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
          Live on Solana Devnet
        </div>
        <h1
          className="text-5xl sm:text-6xl font-bold text-gray-900 mb-5 leading-tight tracking-tight"
          style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
        >
          Your Trusted
          <span className="block text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">
            Medicine Tracker
          </span>
        </h1>
        <p className="text-base text-gray-500 font-medium mb-2 tracking-wide uppercase text-sm">
          Republic of North Macedonia
        </p>
        <p className="text-gray-500 max-w-2xl mx-auto text-base leading-relaxed">
          Every dispensing event and health credential is permanently recorded on an immutable
          ledger — giving you a tamper-proof history that only you control.
        </p>
      </div>

      {/* Role cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-2">
        {roles.map(({ to, icon, title, subtitle, description, gradient, border, iconBg, badge, badgeLabel, accentBar }) => (
          <button
            key={to}
            onClick={() => navigate(to)}
            className={`group text-left rounded-2xl border border-white/50 bg-gradient-to-br ${gradient} backdrop-blur-md overflow-hidden transition-all duration-200 hover:shadow-2xl hover:shadow-blue-200/40 hover:-translate-y-1 active:translate-y-0 ${border}`}
            style={{ background: 'rgba(255,255,255,0.62)', backdropFilter: 'blur(16px)' }}
          >
            {/* Top accent bar */}
            <div className={`h-1 w-full ${accentBar}`} />

            <div className="p-6">
              <div className="flex items-start justify-between mb-5">
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${iconBg} flex items-center justify-center text-2xl shadow-lg`}>
                  {icon}
                </div>
                <span className={`text-xs font-semibold px-3 py-1 rounded-full border border-current/10 ${badge}`}>
                  {badgeLabel}
                </span>
              </div>

              <h2
                className="text-xl font-bold text-gray-900 mb-0.5 group-hover:text-blue-900 transition-colors"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                {title}
              </h2>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">{subtitle}</p>
              <p className="text-sm text-gray-600 leading-relaxed">{description}</p>

              <div className="mt-5 flex items-center gap-1.5 text-xs font-semibold text-blue-600 group-hover:gap-2.5 transition-all">
                Enter portal
                <svg className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </div>
          </button>
        ))}
      </div>

      {/* Bottom trust bar */}
      <div className="mt-12 flex flex-wrap justify-center gap-6 text-xs text-gray-400">
        {['Blockchain-secured', 'GDPR compliant', 'Open audit trail', 'Wallet-gated access'].map((item) => (
          <span key={item} className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-400" />
            {item}
          </span>
        ))}
      </div>
    </div>
  )
}
