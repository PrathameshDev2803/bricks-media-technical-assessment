import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Navigate, Outlet, useNavigate } from 'react-router-dom'
import polkaLogo from '../assets/polka-logo-color.webp'
import { useAdminAuth } from './adminAuthStore.js'
import {
  BotanicalSprig,
  ChevronDownIcon,
  GiftNavIcon,
  HomeNavIcon,
  LockNavIcon,
  LogoutNavIcon,
  MailNavIcon,
  MenuIcon,
  UserAvatarIcon,
} from './AdminIcons.jsx'
import './Admin.css'

export function AdminRootRedirect() {
  const { isAuthenticated, isChecking } = useAdminAuth()
  if (isChecking) {
    return (
      <div className="admin-loading-screen" role="status">
        <span className="admin-spinner" aria-hidden="true" />
        <span>Checking session…</span>
      </div>
    )
  }
  return <Navigate to={isAuthenticated ? '/admin/dashboard' : '/admin/login'} replace />
}

export function AdminProtectedLayout() {
  const { isAuthenticated, isChecking, admin, sidebarCounts, logout } =
    useAdminAuth()
  const navigate = useNavigate()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  const accountRef = useRef(null)

  useEffect(() => {
    function handleOutsideClick(event) {
      if (accountRef.current && !accountRef.current.contains(event.target)) {
        setAccountOpen(false)
      }
    }
    window.addEventListener('mousedown', handleOutsideClick)
    return () => window.removeEventListener('mousedown', handleOutsideClick)
  }, [])

  useEffect(() => {
    if (!drawerOpen) return undefined
    function handleEscape(event) {
      if (event.key === 'Escape') setDrawerOpen(false)
    }
    window.addEventListener('keydown', handleEscape)
    return () => window.removeEventListener('keydown', handleEscape)
  }, [drawerOpen])

  if (isChecking) {
    return (
      <div className="admin-loading-screen" role="status">
        <span className="admin-spinner" aria-hidden="true" />
        <span>Loading Admin Panel…</span>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />
  }

  async function handleLogout() {
    setAccountOpen(false)
    setDrawerOpen(false)
    await logout()
    navigate('/admin/login', { replace: true })
  }

  const navLinkClass = ({ isActive }) =>
    `admin-nav__link${isActive ? ' admin-nav__link--active' : ''}`

  return (
    <div className="admin-shell">
      {/* Mobile backdrop */}
      {drawerOpen && (
        <div
          className="admin-sidebar__backdrop"
          onClick={() => setDrawerOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Espresso-brown Sidebar */}
      <aside
        className={`admin-sidebar${drawerOpen ? ' admin-sidebar--open' : ''}`}
        aria-label="Admin navigation"
      >
        <div className="admin-sidebar__brand">
          <Link
            to="/admin/dashboard"
            className="admin-sidebar__logo-link"
            onClick={() => setDrawerOpen(false)}
          >
            <img
              src={polkaLogo}
              alt="Polka Collective"
              className="admin-sidebar__logo"
            />
          </Link>
          <span className="admin-sidebar__subtitle">Admin Panel</span>
        </div>

        <nav className="admin-nav">
          <ul className="admin-nav__list">
            <li>
              <NavLink
                to="/admin/dashboard"
                className={navLinkClass}
                onClick={() => setDrawerOpen(false)}
              >
                <span className="admin-nav__icon"><HomeNavIcon /></span>
                <span>Dashboard</span>
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/admin/enquiries"
                className={navLinkClass}
                onClick={() => setDrawerOpen(false)}
              >
                <span className="admin-nav__icon"><MailNavIcon /></span>
                <span>Enquiries</span>
                <span className="admin-nav__badge">
                  {sidebarCounts.enquiries}
                </span>
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/admin/catalogue-access"
                className={navLinkClass}
                onClick={() => setDrawerOpen(false)}
              >
                <span className="admin-nav__icon"><GiftNavIcon /></span>
                <span>Catalogue Access</span>
                <span className="admin-nav__badge">
                  {sidebarCounts.catalogueAccess}
                </span>
              </NavLink>
            </li>
          </ul>

          <div className="admin-nav__divider" aria-hidden="true" />

          <ul className="admin-nav__list">
            <li>
              <NavLink
                to="/admin/change-password"
                className={navLinkClass}
                onClick={() => setDrawerOpen(false)}
              >
                <span className="admin-nav__icon"><LockNavIcon /></span>
                <span>Change Password</span>
              </NavLink>
            </li>
            <li>
              <button
                type="button"
                className="admin-nav__link admin-nav__btn"
                onClick={handleLogout}
              >
                <span className="admin-nav__icon"><LogoutNavIcon /></span>
                <span>Logout</span>
              </button>
            </li>
          </ul>
        </nav>

        <BotanicalSprig />
      </aside>

      {/* Main Content Area */}
      <div className="admin-main">
        <header className="admin-topbar">
          <button
            type="button"
            className="admin-menu-toggle"
            aria-label="Open navigation menu"
            aria-expanded={drawerOpen}
            onClick={() => setDrawerOpen((o) => !o)}
          >
            <MenuIcon />
          </button>

          <div className="admin-topbar__spacer" />

          {/* Account dropdown (Change Password & Logout only — no Profile) */}
          <div className="admin-account" ref={accountRef}>
            <button
              type="button"
              className="admin-account__trigger"
              aria-expanded={accountOpen}
              aria-haspopup="menu"
              onClick={() => setAccountOpen((o) => !o)}
            >
              <span className="admin-account__avatar" aria-hidden="true">
                <UserAvatarIcon />
              </span>
              <span className="admin-account__name">
                {admin?.name || 'Admin'}
              </span>
              <span className="admin-account__chevron" aria-hidden="true">
                <ChevronDownIcon />
              </span>
            </button>

            {accountOpen && (
              <div className="admin-account__menu" role="menu">
                <p className="admin-account__email">{admin?.email}</p>
                <Link
                  to="/admin/change-password"
                  className="admin-account__item"
                  role="menuitem"
                  onClick={() => setAccountOpen(false)}
                >
                  <LockNavIcon />
                  <span>Change Password</span>
                </Link>
                <button
                  type="button"
                  className="admin-account__item admin-account__item--danger"
                  role="menuitem"
                  onClick={handleLogout}
                >
                  <LogoutNavIcon />
                  <span>Logout</span>
                </button>
              </div>
            )}
          </div>
        </header>

        <main className="admin-content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
