'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import {
  Activity, Bell, BookCheck, BrainCircuit, Check, ChevronDown, ChevronLeft,
  Command, FileText, Files, FolderKanban, GitCompareArrows, History, LayoutDashboard, Mail,
  LogOut, Menu, Ruler, ScanEye, Search,
  Settings2, ShieldCheck, TriangleAlert, X,
} from 'lucide-react'
import { navigationGroups } from '@/lib/platform-data'
import { Button } from '@/components/ui/button'
import { usePlatform } from '@/components/platform/platform-context'

const iconMap = {
  LayoutDashboard, FolderKanban, Files, BrainCircuit, GitCompareArrows, BookCheck,
  Ruler, TriangleAlert, ScanEye, FileText, History, Bell, Settings2,
}

function BrandMark() {
  return <span className="platform-brand-mark" aria-hidden="true"><Activity size={19} strokeWidth={2.3} /></span>
}

function Sidebar({ onNavigate }: { onNavigate: () => void }) {
  const pathname = usePathname()
  return <aside className="platform-sidebar">
    <Link className="platform-brand" href="/dashboard" onClick={onNavigate}>
      <BrandMark />
      <span className="platform-brand-copy"><b>HighwayDPR <em>AI</em></b><small>ENGINEERING INTELLIGENCE</small></span>
    </Link>
    <nav className="side-navigation" aria-label="Platform navigation">
      {navigationGroups.map((group) => <div className="nav-group" key={group.label}>
        <div className="nav-group-label">{group.label}</div>
        {group.items.map((item) => {
          const Icon = iconMap[item.icon as keyof typeof iconMap]
          const active = item.path === '/dashboard' ? pathname === item.path : pathname === item.path || pathname.startsWith(`${item.path}/`)
          return <Link key={item.path} href={item.path} className={`side-link ${active ? 'side-link-active' : ''}`} aria-label={item.label} aria-current={active ? 'page' : undefined} onClick={onNavigate}>
            <Icon size={17} strokeWidth={active ? 2 : 1.8} /><span>{item.label}</span>
            {item.label === 'Notifications' && <i className="nav-unread-dot" aria-label="Unread notifications" />}
          </Link>
        })}
      </div>)}
    </nav>
  </aside>
}

function Breadcrumbs() {
  const pathname = usePathname()
  const parts = pathname.split('/').filter(Boolean).slice(1)
  const current = useMemo(() => {
    const all = navigationGroups.flatMap((group) => group.items)
    const exact = all.find((item) => item.path === pathname)
    if (exact) return exact.label
    if (pathname === '/dashboard/notifications') return 'Notifications'
    if (pathname.startsWith('/dashboard/projects/')) return 'Project workspace'
    return all.find((item) => pathname.startsWith(`${item.path}/`))?.label ?? 'Overview'
  }, [pathname])
  return <div className="breadcrumbs"><Link href="/dashboard">Workspace</Link><ChevronLeft size={13} className="breadcrumb-chevron" /><span>{parts.length > 1 && parts[parts.length - 1] !== 'projects' ? 'Projects / ' : ''}{current}</span></div>
}

function NotificationsMenu() {
  const [open, setOpen] = useState(false)
  const [filter, setFilter] = useState('all')
  const { notifications, markNotificationRead, markNotificationUnread, markAllNotificationsRead, dismissNotification } = usePlatform()
  const unreadCount = notifications.filter((notification) => !notification.read).length
  const visibleNotifications = notifications.filter((notification) => filter === 'all' || !notification.read)
  return <div className="notification-wrap">
    <Button variant="ghost" size="icon" className="topbar-icon-button" aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ''}`} aria-expanded={open} onClick={() => setOpen(!open)}>
      <Bell size={17} />{unreadCount > 0 && <i className="notification-count">{unreadCount}</i>}
    </Button>
    {open && <div className="notification-popover" role="dialog" aria-label="Notifications">
      <div className="popover-heading"><div><b>Notifications</b><small>{unreadCount ? `${unreadCount} unread` : 'All caught up'}</small></div><div className="popover-controls"><select className="filter-select" value={filter} onChange={(event) => setFilter(event.target.value)} aria-label="Filter notification status"><option value="all">All</option><option value="unread">Unread</option></select><Button variant="ghost" size="sm" onClick={markAllNotificationsRead} disabled={!unreadCount}>Mark all read</Button></div></div>
      {visibleNotifications.length ? visibleNotifications.map((notification) => <article key={notification.id} className={`notification-item ${notification.read ? '' : 'notification-unread'}`}>
        <span className="notification-status" /><div className="notification-item-copy"><b>{notification.title}</b><small>{notification.detail}</small><span>{notification.category === 'review' ? 'Manual review' : 'Workspace'} · {notification.read ? 'Read' : 'Unread'}</span></div><div className="notification-item-actions"><Button variant="ghost" size="icon" aria-label={notification.read ? `Mark ${notification.title} unread` : `Mark ${notification.title} read`} onClick={() => notification.read ? markNotificationUnread(notification.id) : markNotificationRead(notification.id)}>{notification.read ? <Mail/> : <Check/>}</Button><Button variant="ghost" size="icon" aria-label={`Dismiss ${notification.title}`} onClick={() => dismissNotification(notification.id)}><X/></Button></div>
      </article>) : <p className="notification-empty">No notifications in this view.</p>}
      <Link href="/dashboard/notifications" className="popover-link" onClick={() => setOpen(false)}>Open notification center</Link>
    </div>}
  </div>
}

export function PlatformShell({ children }: { children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const searchInputRef = useRef<HTMLInputElement>(null)
  const { projects, activeProjectId, setActiveProjectId, globalSearch, setGlobalSearch } = usePlatform()

  useEffect(() => {
    function focusSearch(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        searchInputRef.current?.focus()
      }
    }
    window.addEventListener('keydown', focusSearch)
    return () => window.removeEventListener('keydown', focusSearch)
  }, [])
  const activeProject = projects.find((project) => project.id === activeProjectId) ?? projects[0]

  return <div className="platform-shell">
    {mobileOpen && <button className="sidebar-scrim" aria-label="Close menu" onClick={() => setMobileOpen(false)} />}
    <div className={`sidebar-frame ${mobileOpen ? 'sidebar-frame-open' : ''}`}>
      <Sidebar onNavigate={() => setMobileOpen(false)} />
    </div>
    <div className="platform-main">
      <header className="platform-topbar">
        <div className="topbar-leading"><Button variant="ghost" size="icon" className="mobile-menu-button" aria-label={mobileOpen ? 'Close navigation' : 'Open navigation'} aria-expanded={mobileOpen} onClick={() => setMobileOpen(!mobileOpen)}>{mobileOpen ? <X size={19} /> : <Menu size={19} />}</Button><Breadcrumbs /></div>
        <div className="topbar-tools">
          <label className="workspace-search"><Search size={15} /><input ref={searchInputRef} value={globalSearch} onChange={(event) => setGlobalSearch(event.target.value)} placeholder="Search workspace" aria-label="Search workspace" /><kbd><Command size={11} /> K</kbd></label>
          <label className="project-switcher"><span className="project-switcher-label">PROJECT</span><select value={activeProject?.id ?? ''} onChange={(event) => setActiveProjectId(event.target.value)} aria-label="Current project">{projects.map((project) => <option value={project.id} key={project.id}>{project.name}</option>)}</select><ChevronDown size={13} /></label>
          <NotificationsMenu />
          <div className="profile-wrap"><Button variant="ghost" className="profile-button" aria-label="Alex Reviewer, Technical Auditor demo profile" aria-expanded={profileOpen} onClick={() => setProfileOpen(!profileOpen)}><span className="profile-avatar">AR</span><span className="profile-copy"><b>Alex Reviewer</b><small>Technical Auditor · Demo</small></span><ChevronDown size={14} /></Button>{profileOpen && <div className="profile-popover"><div className="profile-popover-head"><b>Demo user</b><small>Mock authentication · frontend only</small></div><Link href="/dashboard/settings" onClick={() => setProfileOpen(false)}><Settings2 size={15} />Profile & settings</Link><Link href="/" onClick={() => setProfileOpen(false)}><LogOut size={15} />Return to landing page</Link></div>}</div>
        </div>
      </header>
      <div className="demo-banner"><ShieldCheck size={14} /><span><b>DEMO MODE</b> — Sample interface only. No files have been analyzed and no engineering findings are verified.</span></div>
      <main className="platform-content">{children}</main>
    </div>
  </div>
}

export default function PlatformLayout({ children }: { children: ReactNode }) {
  return <PlatformShell>{children}</PlatformShell>
}
