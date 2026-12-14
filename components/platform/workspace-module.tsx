'use client'

import Link from 'next/link'
import { AlertTriangle, ArrowLeft, FolderKanban } from 'lucide-react'
import { Button } from '@/components/ui/button'
import DocumentsWorkspace from '@/components/platform/documents-workspace'
import ProjectsWorkspace from '@/components/platform/projects-workspace'
import { DiscrepanciesWorkspace, EvidenceWorkspace, ReportsWorkspace } from '@/components/platform/review-workspaces'
import { DrawingsWorkspace, IntelligenceWorkspace, StandardsWorkspace, VerificationWorkspace } from '@/components/platform/analysis-workspaces'
import { HistoryWorkspace, NotificationsWorkspace, SettingsWorkspace } from '@/components/platform/records-workspaces'
import { EmptyState, PageHeader } from '@/components/platform/platform-ui'

export default function WorkspaceModule({ path }: { path: string[] }) {
  const [module, ...rest] = path
  switch (module) {
    case 'projects': return <ProjectsWorkspace projectId={rest[0]} />
    case 'documents': return <DocumentsWorkspace />
    case 'intelligence': return <IntelligenceWorkspace />
    case 'verification': return <VerificationWorkspace />
    case 'standards': return <StandardsWorkspace />
    case 'drawings': return <DrawingsWorkspace />
    case 'discrepancies': return <DiscrepanciesWorkspace />
    case 'evidence': return <EvidenceWorkspace />
    case 'reports': return <ReportsWorkspace />
    case 'history': return <HistoryWorkspace />
    case 'notifications': return <NotificationsWorkspace />
    case 'settings': return <SettingsWorkspace />
    default: return <div className="workspace-view"><PageHeader title="Workspace not found" description="This section is not available in the current demo." action={<Button render={<Link href="/dashboard" />} nativeButton={false}><ArrowLeft data-icon="inline-start"/>Overview</Button>} /><EmptyState title="Page unavailable" detail="Use the workspace navigation to select one of the available modules." /></div>
  }
}
