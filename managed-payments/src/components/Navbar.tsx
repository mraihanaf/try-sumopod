import { Link, useNavigate } from '@tanstack/react-router'
import { useConvexAuth, useQuery } from 'convex/react'
import { useAuthActions } from '@convex-dev/auth/react'
import { api } from '../../convex/_generated/api'

export function Navbar() {
  const { isAuthenticated } = useConvexAuth()
  const { signOut } = useAuthActions()
  const navigate = useNavigate()
  const count = useQuery(api.cart.count) ?? 0
  return (
    <header className="flex items-center justify-between px-6 py-7 md:px-20">
      <nav className="flex w-1/3 items-center gap-8 text-sm">
        <Link to="/" search={{ category: 'women' }}>
          Women
        </Link>
        <Link to="/" search={{ category: 'men' }}>
          Men
        </Link>
      </nav>
      <Link
        to="/"
        search={{ category: undefined }}
        className="font-display text-3xl font-semibold tracking-[0.2em]"
      >
        SELVEDGE
      </Link>
      <div className="flex w-1/3 items-center justify-end gap-7 text-sm">
        {isAuthenticated ? (
          <button
            className="cursor-pointer"
            onClick={() => void signOut().then(() => navigate({ to: '/' }))}
          >
            Sign out
          </button>
        ) : (
          <Link to="/sign-in">Sign in</Link>
        )}
        <Link to="/cart">Bag ({count})</Link>
      </div>
    </header>
  )
}
