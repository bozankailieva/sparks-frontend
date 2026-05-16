import { Outlet } from 'react-router-dom'
import Navbar from './Navbar'

export default function Layout() {
  return (
    <div className="min-h-screen relative" style={{ fontFamily: "'Inter', sans-serif" }}>
      {/* Decorative background blobs */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none select-none">
        <div className="absolute -top-40 -right-32 w-[560px] h-[560px] rounded-full bg-blue-400/20 blur-[90px]" />
        <div className="absolute top-1/3 -left-40 w-[480px] h-[480px] rounded-full bg-indigo-400/15 blur-[80px]" />
        <div className="absolute bottom-10 right-1/4 w-[380px] h-[380px] rounded-full bg-sky-300/20 blur-[70px]" />
        <div className="absolute bottom-1/3 left-1/3 w-[300px] h-[300px] rounded-full bg-blue-200/25 blur-[60px]" />
      </div>

      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>

      <footer className="mt-16 border-t border-blue-100/60" style={{ background: 'rgba(255,255,255,0.45)', backdropFilter: 'blur(16px)' }}>
        <div className="max-w-7xl mx-auto px-4 py-6 text-center text-sm text-gray-500">
          MedChain MK — Decentralized Medicine Tracking · Republic of North Macedonia ·{' '}
          <span className="text-brand-600 font-semibold">Solana Devnet</span>
        </div>
      </footer>
    </div>
  )
}
