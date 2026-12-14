'use client'

import { useMemo, useState } from 'react'
import { Bell, Check, CheckCheck, Clock3, Filter, History, Mail, Plus, Save, Search, Settings2, Shield, Trash2, Users, UserRound, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { usePlatform } from '@/components/platform/platform-context'
import { PageHeader, Panel, StatusBadge } from '@/components/platform/platform-ui'
import { DEMO_NOTICE } from '@/lib/platform-data'

export function HistoryWorkspace() {
  const { activities, projects, globalSearch } = usePlatform()
  const [filter, setFilter] = useState('All activity')
  const [query, setQuery] = useState('')
  const activityTypes = ['All activity', ...new Set(activities.map((activity) => activity.title.split(' ')[0]))]
  const visible = useMemo(() => activities.filter((activity) => {
    const project = projects.find((item) => activity.detail.includes(item.name))?.name ?? ''
    const search = `${query} ${globalSearch}`.trim().toLowerCase()
    return (!search || `${activity.title} ${activity.detail} ${project}`.toLowerCase().includes(search)) && (filter === 'All activity' || activity.title.startsWith(filter))
  }), [activities, projects, query, globalSearch, filter])
  return <div className="workspace-view">
    <PageHeader eyebrow="AUDIT TRAIL" title="Verification History" description="Review events recorded in the current frontend demo session." action={<StatusBadge status="Demo activity" />} />
    <div className="module-note" role="note"><History size={15}/><p>{DEMO_NOTICE} Entries created here are local UI events, not a server-side or tamper-proof audit trail.</p></div>
    <Panel title="Activity timeline" description={`${visible.length} visible session event${visible.length === 1 ? '' : 's'}`} action={<div className="table-toolbar"><label className="table-search"><Filter size={14}/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search history" aria-label="Search history" /></label><select className="filter-select" value={filter} onChange={(event) => setFilter(event.target.value)} aria-label="Filter activity type">{activityTypes.map((item) => <option key={item}>{item}</option>)}</select></div>}>
      <div className="history-timeline">{visible.map((activity, index) => <article className="history-event" key={`${activity.id}-${index}`}><span className={`history-event-icon history-${activity.status}`}><Clock3 size={16}/></span><div className="history-event-body"><div><b>{activity.title}</b><StatusBadge status="Demo event"/></div><p>{activity.detail}</p><small>Demo reviewer · {projects.find((project) => activity.detail.includes(project.name))?.name ?? 'Workspace'} · {activity.time}</small></div></article>)}</div>
      {!visible.length && <p className="small-empty">No events match the current filter.</p>}
    </Panel>
  </div>
}

export function NotificationsWorkspace() {
  const { notifications, markNotificationRead, markNotificationUnread, markAllNotificationsRead, dismissNotification, clearReadNotifications, globalSearch } = usePlatform()
  const [statusFilter, setStatusFilter] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [query, setQuery] = useState('')
  const unread = notifications.filter((item) => !item.read).length
  const read = notifications.length - unread
  const search = `${query} ${globalSearch}`.trim().toLowerCase()
  const visible = notifications.filter((item) => {
    const matchesStatus = statusFilter === 'all' || (statusFilter === 'unread' ? !item.read : item.read)
    const matchesCategory = categoryFilter === 'all' || item.category === categoryFilter
    const matchesSearch = !search || `${item.title} ${item.detail} ${item.category}`.toLowerCase().includes(search)
    return matchesStatus && matchesCategory && matchesSearch
  })

  return <div className="workspace-view">
    <PageHeader eyebrow="WORKSPACE UPDATES" title="Notifications" description="Filter demo alerts, manage read state, or dismiss items from this browser session." action={<div className="header-action-group"><Button variant="outline" onClick={markAllNotificationsRead} disabled={!unread}><CheckCheck data-icon="inline-start"/>Mark all read</Button><Button variant="ghost" onClick={clearReadNotifications} disabled={!read}><Trash2 data-icon="inline-start"/>Clear read</Button></div>} />
    <div className="module-note" role="note"><Bell size={15}/><p>Notifications are sample in-session UI messages. There is no connected processing service producing real alerts, and changes are not persisted.</p></div>
    <Panel title="Notification center" description={`${visible.length} shown · ${unread} unread`} action={<div className="table-toolbar notification-filters"><label className="table-search"><Search size={14}/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search notifications" aria-label="Search notifications" /></label><select className="filter-select" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} aria-label="Filter notification read status"><option value="all">All status</option><option value="unread">Unread</option><option value="read">Read</option></select><select className="filter-select" value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)} aria-label="Filter notification category"><option value="all">All categories</option><option value="review">Manual review</option><option value="workspace">Workspace</option></select></div>}>
      <div className="notification-center-list">{visible.map((notification) => <article key={notification.id} className={`notification-center-item ${notification.read ? '' : 'notification-center-unread'}`}><span className="notification-center-icon"><Bell size={17}/></span><div className="notification-center-copy"><div className="notification-center-title"><b>{notification.title}</b><StatusBadge status={notification.category === 'review' ? 'Manual review' : 'Workspace'} /></div><p>{notification.detail}</p><small>{notification.read ? 'Read' : 'Unread'} · current browser session</small></div><div className="notification-row-actions"><Button variant="ghost" size="icon" aria-label={notification.read ? `Mark ${notification.title} unread` : `Mark ${notification.title} read`} onClick={() => notification.read ? markNotificationUnread(notification.id) : markNotificationRead(notification.id)}>{notification.read ? <Mail/> : <Check/>}</Button><Button variant="ghost" size="icon" aria-label={`Dismiss ${notification.title}`} onClick={() => dismissNotification(notification.id)}><X/></Button></div></article>)}{visible.length === 0 && <p className="small-empty">No notifications match these filters.</p>}</div>
    </Panel>
  </div>
}

const roles = ['Administrator', 'Technical Auditor', 'Engineering Reviewer', 'Read-only Viewer']

export function SettingsWorkspace() {
  const { projects } = usePlatform()
  const [role, setRole] = useState('Technical Auditor')
  const [emailAlerts, setEmailAlerts] = useState(true)
  const [reviewAlerts, setReviewAlerts] = useState(true)
  const [weeklySummary, setWeeklySummary] = useState(false)
  const [saved, setSaved] = useState('')
  const [users, setUsers] = useState([
    { name: 'Alex Reviewer', email: 'alex.reviewer@example.test', role: 'Technical Auditor', status: 'Demo account' },
    { name: 'Engineering Reviewer', email: 'reviewer@example.test', role: 'Engineering Reviewer', status: 'Illustrative user' },
  ])
  function addDemoUser() {
    const sequence = users.length + 1
    setUsers((current) => [...current, { name: `Demo user ${sequence}`, email: `demo.user${sequence}@example.test`, role: 'Read-only Viewer', status: 'Illustrative user' }])
    setSaved('Added a sample user row in this browser session only.')
  }
  return <div className="workspace-view">
    <PageHeader eyebrow="PREFERENCES & ACCESS" title="Settings" description="Review the demo profile, role selection and workspace notification preferences." action={<StatusBadge status="Mock authentication" />} />
    <div className="module-note" role="note"><Shield size={15}/><p>Mock authentication only. Role controls are visual demonstration state and do not provide production identity, authorization, or access enforcement.</p></div>
    <div className="settings-grid">
      <Panel title="Profile" description="Current browser demo profile">
        <div className="settings-profile"><span className="settings-avatar"><UserRound size={23}/></span><div><b>Alex Reviewer</b><small>alex.reviewer@example.test</small></div><StatusBadge status="Demo user"/></div>
        <label className="form-field settings-role-field"><span>Demonstration role</span><select value={role} onChange={(event) => { setRole(event.target.value); setSaved('Role display updated in this browser session only.') }}>{roles.map((item) => <option key={item}>{item}</option>)}</select></label>
        <div className="settings-hint"><Shield size={15}/><span>Current role: <b>{role}</b>. This selection does not authorize or restrict API actions.</span></div>
      </Panel>
      <Panel title="Notification preferences" description="Demo-only preferences in the current page session">
        <div className="preference-list">{[[emailAlerts,setEmailAlerts,'Email notifications','Sample status for future email alerts'],[reviewAlerts,setReviewAlerts,'Manual review alerts','Flag evidence and confidence review needs'],[weeklySummary,setWeeklySummary,'Weekly summary','Sample digest preference']].map(([checked,setter,label,detail]) => <label className="preference-row" key={String(label)}><span><b>{String(label)}</b><small>{String(detail)}</small></span><input type="checkbox" checked={Boolean(checked)} onChange={(event) => (setter as (value: boolean) => void)(event.target.checked)} aria-label={String(label)} /></label>)}</div>
      </Panel>
    </div>
    <Panel title="Application preferences" description="Interface settings for this demonstration"><div className="application-preferences"><label className="form-field"><span>Default project workspace</span><select defaultValue={projects[0]?.id ?? ''} aria-label="Default project workspace">{projects.map((project) => <option key={project.id} value={project.id}>{project.name}</option>)}</select></label><label className="form-field"><span>Display density</span><select defaultValue="Comfortable" aria-label="Display density"><option>Comfortable</option><option>Compact</option></select></label><Button onClick={() => setSaved('Preferences saved in this page session only.')}><Save data-icon="inline-start"/>Save preferences</Button></div>{saved && <p className="form-feedback" role="status">{saved}</p>}</Panel>
    {role === 'Administrator' && <Panel title="User management" description="Illustrative user list · no invitations or account changes are sent" action={<Button variant="outline" onClick={addDemoUser}><Plus data-icon="inline-start"/>Add sample user</Button>}>
      <div className="table-scroll"><table className="workspace-table"><thead><tr><th>User</th><th>Email</th><th>Role</th><th>State</th></tr></thead><tbody>{users.map((user) => <tr key={user.email}><td><b>{user.name}</b></td><td>{user.email}</td><td>{user.role}</td><td><StatusBadge status={user.status}/></td></tr>)}</tbody></table></div>
    </Panel>}
    <Panel title="Demo environment" description="Frontend integration boundaries"><div className="integration-readiness">{[['Authentication','Mock only · not production-secured'],['FastAPI backend','Not connected'],['PostgreSQL','Not connected'],['OCR / document extraction','Not connected'],['IRC / MoRTH reference library','Not connected'],['Report generation service','Not connected']].map(([label,value]) => <div key={label}><span><Settings2 size={15}/><b>{label}</b></span><StatusBadge status={value}/></div>)}</div></Panel>
  </div>
}
