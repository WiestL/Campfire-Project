import { useAuth } from '../auth/AuthContext'
import { NavBar } from '../components/NavBar'
import { Feed } from '../components/Feed'

export function AdminDashboard() {
  const { user } = useAuth()

  return (
    <>
      <NavBar />
      <div className="dashboard">
        <header className="dashboard-header">
          <h1>Admin Dashboard</h1>
        </header>
        <p>Welcome back, {user?.displayName}.</p>

        <section className="dashboard-grid">
          <article className="dashboard-card">
            <h2>Users</h2>
            <p>View and manage Creator and Member accounts.</p>
            <p className="placeholder">Not yet built</p>
          </article>
          <article className="dashboard-card">
            <h2>Billing Reconciliation</h2>
            <p>Cross-check Stripe payouts against subscription records.</p>
            <p className="placeholder">Not yet built</p>
          </article>
          <article className="dashboard-card">
            <h2>System Health</h2>
            <p>Monitor API, database, and CDN status.</p>
            <p className="placeholder">Not yet built</p>
          </article>
        </section>

        {/* The API already grants Admin full, unlocked visibility into every
            tier-gated post (REQ-007); this was built server-side but never
            actually surfaced anywhere for an Admin to see, found while
            refreshing the Acceptance test cases. */}
        <h2 className="feed-heading">Platform feed (all content, unlocked)</h2>
        <Feed />
      </div>
    </>
  )
}
