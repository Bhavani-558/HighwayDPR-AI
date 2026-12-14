'use client'

import Link from 'next/link'
import {
  ArrowRight, ArrowUpRight, Activity, BrainCircuit, BriefcaseBusiness, CircleAlert, Clock3,
  FileCheck2, FilePlus2, FolderKanban, RefreshCw, ShieldAlert, ShieldCheck,
} from 'lucide-react'
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, XAxis } from 'recharts'
import { Button } from '@/components/ui/button'
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'
import { DEMO_NOTICE, severitySamples, verificationSamples } from '@/lib/platform-data'
import { usePlatform } from '@/components/platform/platform-context'
import { DemoNotice, PageHeader, Panel, SeverityBadge, StatusBadge } from '@/components/platform/platform-ui'

const severityConfig = {
  Critical: { label: 'Critical', color: 'var(--chart-1)' },
  Major: { label: 'Major', color: 'var(--chart-2)' },
  Minor: { label: 'Minor', color: 'var(--chart-3)' },
  Advisory: { label: 'Advisory', color: 'var(--chart-4)' },
} as const

const activityConfig = { checks: { label: 'Verification checks', color: 'var(--chart-5)' } } as const

function StatCard({ label, value, caption, icon: Icon, tone }: { label: string; value: string | number; caption: string; icon: typeof FolderKanban; tone?: string }) {
  return <article className="metric-card"><div className={`metric-icon ${tone ?? ''}`}><Icon size={18} /></div><div className="metric-value">{value}</div><div className="metric-label">{label}</div><div className="metric-caption">{caption}</div></article>
}

function SeverityChart() {
  const total = severitySamples.reduce((sum, item) => sum + item.count, 0)
  return <div className="severity-chart-wrap">
    {total > 0 ? <ChartContainer config={severityConfig} className="h-[220px] w-full"><PieChart accessibilityLayer><Pie data={severitySamples} dataKey="count" nameKey="name" innerRadius={65} outerRadius={85} paddingAngle={4} strokeWidth={2}>{severitySamples.map((entry) => <Cell key={entry.name} fill={entry.color} />)}</Pie><ChartTooltip content={<ChartTooltipContent />} /></PieChart></ChartContainer> : <div className="empty-donut" aria-label="No discrepancy records"><div><b>0</b><span>findings</span></div></div>}
    <div className="severity-legend">{severitySamples.map((item) => <div key={item.name}><i style={{ background: item.color }} /><span>{item.name}</span><b>{item.count}</b></div>)}</div>
  </div>
}

function ActivityChart() {
  return <ChartContainer config={activityConfig} className="h-[220px] w-full"><BarChart accessibilityLayer data={verificationSamples} margin={{ left: 0, right: 8, top: 8 }}><CartesianGrid vertical={false} strokeDasharray="4 4" /><XAxis dataKey="day" tickLine={false} axisLine={false} tickMargin={10} /><ChartTooltip content={<ChartTooltipContent hideLabel />} /><Bar dataKey="checks" fill="var(--color-checks)" radius={[4, 4, 0, 0]} maxBarSize={28} /></BarChart></ChartContainer>
}

export default function OverviewDashboard() {
  const { projects, documents, findings, activities, projectsLoading, projectsError } = usePlatform()
  const activeFindings = findings.filter((finding) => !['Rejected', 'Resolved'].includes(finding.status))
  const metrics = [
    { label: 'Total projects', value: projects.length, caption: 'Backend project records', icon: FolderKanban, tone: 'metric-blue' },
    { label: 'Documents uploaded', value: documents.length, caption: 'Local UI state only', icon: FilePlus2, tone: 'metric-cyan' },
    { label: 'Documents processed', value: '—', caption: 'Not implemented in this stage', icon: BrainCircuit, tone: 'metric-purple' },
    { label: 'Verification checks', value: '—', caption: 'Not implemented in this stage', icon: FileCheck2, tone: 'metric-slate' },
    { label: 'Critical discrepancies', value: activeFindings.filter((finding) => finding.severity === 'Critical').length, caption: 'No verified findings', icon: ShieldAlert, tone: 'metric-red' },
    { label: 'Major discrepancies', value: activeFindings.filter((finding) => finding.severity === 'Major').length, caption: 'No verified findings', icon: CircleAlert, tone: 'metric-orange' },
    { label: 'Minor discrepancies', value: activeFindings.filter((finding) => finding.severity === 'Minor').length, caption: 'No verified findings', icon: CircleAlert, tone: 'metric-slate' },
    { label: 'Overall verification progress', value: '—', caption: 'Not implemented in this stage', icon: Activity, tone: 'metric-blue' },
  ]

  return <div className="workspace-view">
    <PageHeader eyebrow="PROJECT INTELLIGENCE" title="Overview" description="A clear view of projects, documents and verification activity across your workspace." action={<Button render={<Link href="/dashboard/projects" />} nativeButton={false}><BriefcaseBusiness data-icon="inline-start" />Manage projects</Button>} />
    <DemoNotice>{DEMO_NOTICE} Overview metrics below describe this browser session and do not represent a completed DPR review.</DemoNotice>

    <section className="metrics-grid" aria-label="Workspace metrics">
      {metrics.map((metric) => <StatCard key={metric.label} {...metric} />)}
    </section>

    <div className="overview-chart-grid">
      <Panel title="Discrepancy severity" description="Verified discrepancy records by classification" action={<Link className="panel-link" href="/dashboard/discrepancies">Review center <ArrowUpRight size={14} /></Link>}>
        <SeverityChart />
      </Panel>
      <Panel title="Verification activity" description="Completed verification checks · current workspace" action={<span className="quiet-label">No runs yet</span>}>
        <ActivityChart />
      </Panel>
    </div>

    <div className="overview-lower-grid">
      <Panel title="Project workspaces" description="Project records from the backend" action={<Button render={<Link href="/dashboard/projects" />} nativeButton={false} variant="outline" size="sm">View all</Button>}>
        {projectsError && <p className="form-feedback form-error" role="alert">{projectsError}</p>}
        {projectsLoading && <p role="status" aria-live="polite">Loading backend projects…</p>}
        <div className="project-progress-list">{projects.map((project) => <Link key={project.id} href={`/dashboard/projects/${project.id}`} className="project-progress-item">
        <span className="project-list-mark">{project.nhNumber.slice(0, 2) || 'PR'}</span><span className="project-progress-name"><b>{project.name}</b><small>{[project.nhNumber, project.state].filter(Boolean).join(' · ') || 'Project details not provided'}</small></span><span className="progress-caption">{new Date(project.createdAt).toLocaleDateString()}</span><span className="progress-caption">Project record</span><ArrowRight size={15} />
        </Link>)}</div>
        {!projects.length && !projectsLoading && !projectsError && <p className="small-empty">No backend projects yet. Create one from Projects.</p>}
      </Panel>
      <Panel title="Recent activity" description="Demo workspace events" action={<Link className="panel-link" href="/dashboard/history">History <ArrowUpRight size={14} /></Link>}>
        <div className="activity-list">{activities.slice(0, 4).map((activity, index) => <div className="activity-row" key={`${activity.id}-${index}`}><span className={`activity-marker activity-${activity.status}`}><Clock3 size={14} /></span><span><b>{activity.title}</b><small>{activity.detail}</small></span><time>{activity.time}</time></div>)}</div>
      </Panel>
    </div>

    <Panel title="Recent review items" description="Illustrative interface rows only — not detected findings" action={<Button render={<Link href="/dashboard/discrepancies" />} nativeButton={false} variant="outline" size="sm">Open review center</Button>}>
      <div className="table-scroll"><table className="workspace-table"><thead><tr><th>Reference</th><th>Review item</th><th>Severity</th><th>Evidence</th><th>Status</th></tr></thead><tbody>
        {activeFindings.slice(0, 3).map((finding) => <tr key={finding.id}><td><b>{finding.id}</b></td><td><b>{finding.parameter}</b><small>{finding.description}</small></td><td><SeverityBadge severity={finding.severity} /></td><td><span className="evidence-unavailable">Not available</span></td><td><StatusBadge status={finding.status} /></td></tr>)}
      </tbody></table></div>
    </Panel>

    <div className="quick-actions-row"><div><b>Ready to continue?</b><span>Choose a workspace action. No backend processing is simulated.</span></div><div className="quick-action-buttons"><Button render={<Link href="/dashboard/projects" />} nativeButton={false} variant="outline"><BriefcaseBusiness data-icon="inline-start" />Create project</Button><Button render={<Link href="/dashboard/documents" />} nativeButton={false} variant="outline"><FilePlus2 data-icon="inline-start" />Upload documents</Button><Button render={<Link href="/dashboard/verification" />} nativeButton={false} variant="outline"><RefreshCw data-icon="inline-start" />Start verification</Button><Button render={<Link href="/dashboard/reports" />} nativeButton={false} variant="outline"><ShieldCheck data-icon="inline-start" />Report workspace</Button></div></div>
  </div>
}
