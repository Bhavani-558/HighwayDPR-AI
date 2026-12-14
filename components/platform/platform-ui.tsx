import type { ReactNode } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Info } from 'lucide-react'
import type { ReviewStatus, Severity } from '@/lib/platform-data'

export function PageHeader({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string
  title: string
  description?: string
  action?: ReactNode
}) {
  return <div className="page-header">
    <div><span className="page-eyebrow">{eyebrow ?? 'HIGHWAYDPR AI WORKSPACE'}</span><h1>{title}</h1>{description && <p>{description}</p>}</div>
    {action && <div className="page-header-action">{action}</div>}
  </div>
}

export function DemoNotice({ children }: { children: ReactNode }) {
  return <div className="module-note" role="note"><Info size={15} /><p>{children}</p></div>
}

export function Panel({
  title,
  description,
  action,
  children,
  className = '',
}: {
  title: string
  description?: string
  action?: ReactNode
  children: ReactNode
  className?: string
}) {
  return <Card className={`workspace-panel ${className}`}>
    <CardHeader className="workspace-panel-header">
      <div><CardTitle className="workspace-panel-title">{title}</CardTitle>{description && <CardDescription className="workspace-panel-description">{description}</CardDescription>}</div>
      {action && <div className="workspace-panel-action">{action}</div>}
    </CardHeader>
    <CardContent className="workspace-panel-content">{children}</CardContent>
  </Card>
}

export function StatusBadge({ status }: { status: string }) {
  const kind = status.toLowerCase().replace(/\s+/g, '-')
  return <span className={`status-badge status-${kind}`}>{status}</span>
}

export function SeverityBadge({ severity }: { severity: Severity }) {
  return <span className={`severity-badge severity-${severity.toLowerCase()}`}><i />{severity}</span>
}

export function EmptyState({ title, detail, action }: { title: string; detail: string; action?: ReactNode }) {
  return <div className="empty-state"><span className="empty-state-mark"><Info size={19} /></span><h3>{title}</h3><p>{detail}</p>{action}</div>
}

export function ReviewStatusBadge({ status }: { status: ReviewStatus }) {
  return <StatusBadge status={status} />
}
