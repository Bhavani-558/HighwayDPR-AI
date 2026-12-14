'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft, ArrowRight, CalendarDays, CircleHelp, FilePlus2, FolderKanban, Pencil, Plus, RefreshCw, Search, Trash2, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { Project } from '@/lib/platform-data'
import { usePlatform } from '@/components/platform/platform-context'
import { EmptyState, PageHeader, Panel, StatusBadge } from '@/components/platform/platform-ui'

const projectSchema = z.object({
  name: z.string().trim().min(3, 'Enter a project name.').max(255, 'Project name must be 255 characters or fewer.'),
  nhNumber: z.string().trim().max(64, 'Highway identifier must be 64 characters or fewer.'),
  state: z.string().trim().max(128, 'State must be 128 characters or fewer.'),
  district: z.string().max(128, 'District must be 128 characters or fewer.'),
  highwaySection: z.string().trim().max(255, 'Section must be 255 characters or fewer.'),
  startChainage: z.string().max(64, 'Start chainage must be 64 characters or fewer.'),
  endChainage: z.string().max(64, 'End chainage must be 64 characters or fewer.'),
  length: z.string().refine((value) => !value || (Number.isFinite(Number(value)) && Number(value) >= 0), 'Enter a non-negative length in kilometres.'),
  cost: z.string().refine((value) => !value || (Number.isFinite(Number(value)) && Number(value) >= 0), 'Enter a non-negative cost in crore.'),
  consultant: z.string().max(255, 'Consultant must be 255 characters or fewer.'),
  description: z.string().max(2000, 'Description must be 2000 characters or fewer.'),
})

type ProjectFormValues = z.infer<typeof projectSchema>
const fieldLabels: { key: keyof ProjectFormValues; label: string; required?: boolean }[] = [
  { key: 'name', label: 'Project name', required: true },
  { key: 'nhNumber', label: 'NH number / identifier' },
  { key: 'state', label: 'State' },
  { key: 'district', label: 'District' },
  { key: 'highwaySection', label: 'Highway section' },
  { key: 'startChainage', label: 'Start chainage' },
  { key: 'endChainage', label: 'End chainage' },
  { key: 'length', label: 'Project length (km)' },
  { key: 'cost', label: 'Estimated cost (crore)' },
  { key: 'consultant', label: 'Consultant' },
  { key: 'description', label: 'Description' },
]
const blankProject: ProjectFormValues = {
  name: '', nhNumber: '', state: '', district: '', highwaySection: '', startChainage: '',
  endChainage: '', length: '', cost: '', consultant: '', description: '',
}

export default function ProjectsWorkspace({ projectId }: { projectId?: string }) {
  const { projects, documents, projectsLoading, projectsError, refreshProjects, loadProject, setActiveProjectId, createProject, updateProject, deleteProject, globalSearch } = usePlatform()
  const [query, setQuery] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [detailProject, setDetailProject] = useState<Project | null>(null)
  const [detailLoading, setDetailLoading] = useState(false)
  const [detailError, setDetailError] = useState('')
  const [mutationError, setMutationError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const selectedProject = detailProject?.id === projectId ? detailProject : projects.find((project) => project.id === projectId)
  useEffect(() => {
    if (!projectId) {
      setDetailProject(null)
      setDetailError('')
      return
    }
    let active = true
    setDetailLoading(true)
    setDetailError('')
    loadProject(projectId)
      .then((project) => { if (active) setDetailProject(project) })
      .catch((error: unknown) => {
        if (active) setDetailError(error instanceof Error ? error.message : 'Unable to load this project.')
      })
      .finally(() => { if (active) setDetailLoading(false) })
    return () => { active = false }
  }, [projectId, loadProject])
  const form = useForm<ProjectFormValues>({ resolver: zodResolver(projectSchema), defaultValues: blankProject })

  const visibleProjects = useMemo(() => projects.filter((project) => {
    const text = `${project.name} ${project.nhNumber} ${project.state} ${project.district}`.toLowerCase()
    const search = `${query} ${globalSearch}`.trim().toLowerCase()
    return !search || text.includes(search)
  }), [projects, query, globalSearch])

  function openCreate() {
    setEditingId(null)
    form.reset(blankProject)
    setModalOpen(true)
  }

  function openEdit(project: (typeof projects)[number]) {
    setEditingId(project.id)
    form.reset({
      name: project.name, nhNumber: project.nhNumber, state: project.state, district: project.district,
      highwaySection: project.highwaySection, startChainage: project.startChainage,
      endChainage: project.endChainage, length: project.length, cost: project.cost,
      consultant: project.consultant, description: project.description,
    })
    setModalOpen(true)
  }

  const submitProject = form.handleSubmit(async (values) => {
    setMutationError('')
    setSuccessMessage('')
    try {
      if (editingId) {
        const updated = await updateProject(editingId, values)
        setDetailProject(updated)
        setSuccessMessage('Project changes saved.')
      } else {
        await createProject(values)
        setSuccessMessage('Project created.')
      }
      setModalOpen(false)
    } catch (error) {
      setMutationError(error instanceof Error ? error.message : 'Unable to save the project.')
    }
  })

  if (projectId) {
    if (detailLoading || (projectsLoading && !selectedProject)) return <div className="workspace-view"><PageHeader title="Loading project" description="Retrieving the project record from the backend." /><p role="status" aria-live="polite">Loading project…</p></div>
    if (detailError) return <div className="workspace-view"><PageHeader title="Project could not be loaded" description={detailError} action={<div className="header-action-group"><Button variant="outline" onClick={() => { setDetailError(''); setDetailLoading(true); void loadProject(projectId).then(setDetailProject).catch((error: unknown) => setDetailError(error instanceof Error ? error.message : 'Unable to load this project.')).finally(() => setDetailLoading(false)) }}><RefreshCw data-icon="inline-start" />Retry</Button><Button render={<Link href="/dashboard/projects" />} nativeButton={false}><ArrowLeft data-icon="inline-start" />Projects</Button></div>} /></div>
    if (!selectedProject) return <div className="workspace-view"><PageHeader title="Project not found" description="No backend project matches this project ID." action={<Button render={<Link href="/dashboard/projects" />} nativeButton={false}><ArrowLeft data-icon="inline-start" />Projects</Button>} /><EmptyState title="No project record found" detail="Return to the project list and choose an existing backend project." /></div>
    const projectDocs = documents.filter((document) => document.projectId === selectedProject.id)
    return <div className="workspace-view">
      <PageHeader eyebrow="PROJECT WORKSPACE" title={selectedProject.name} description={[selectedProject.nhNumber, selectedProject.state, selectedProject.highwaySection].filter(Boolean).join(' · ')} action={<div className="header-action-group"><Button variant="outline" onClick={() => openEdit(selectedProject)}><Pencil data-icon="inline-start" />Edit project</Button><Button render={<Link href="/dashboard/projects" />} nativeButton={false} variant="ghost"><ArrowLeft data-icon="inline-start" />All projects</Button></div>} />
      {successMessage && <div className="inline-message" role="status">{successMessage}</div>}
      {mutationError && <div className="inline-message" role="alert">{mutationError}</div>}
      <div className="project-detail-grid">
        <Panel title="Project profile" description="Project metadata retrieved from the backend" action={<StatusBadge status="Persistent record" />}>
          <dl className="project-detail-fields">{[
            ['NH number', selectedProject.nhNumber], ['State', selectedProject.state], ['District', selectedProject.district],
            ['Highway section', selectedProject.highwaySection], ['Start chainage', selectedProject.startChainage],
            ['End chainage', selectedProject.endChainage], ['Project length', selectedProject.length],
            ['Estimated cost (crore)', selectedProject.cost], ['Consultant', selectedProject.consultant],
            ['Description', selectedProject.description], ['Created', new Date(selectedProject.createdAt).toLocaleString()],
          ].map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value || 'Not provided'}</dd></div>)}</dl>
        </Panel>
        <Panel title="Workspace readiness" description="Review readiness is based on files and backend services available in this browser session.">
          <div className="readiness-list"><div><span><FilePlus2 size={16}/></span><div><b>Documents added</b><small>{projectDocs.length} files · local demo only</small></div><StatusBadge status={projectDocs.length ? 'Uploaded' : 'Awaiting files'} /></div><div><span><CircleHelp size={16}/></span><div><b>Document processing</b><small>Not included in this stage</small></div><StatusBadge status="Not configured" /></div><div><span><CalendarDays size={16}/></span><div><b>Verification status</b><small>No verification data is available</small></div><StatusBadge status="Not started" /></div></div>
        </Panel>
      </div>
      <div className="project-workspace-actions"><div><b>Project workspace</b><p>Choose a step to continue. Uploading files here does not run extraction.</p></div><div className="quick-action-buttons"><Button render={<Link href="/dashboard/documents" />} nativeButton={false}><FilePlus2 data-icon="inline-start" />Documents</Button><Button render={<Link href="/dashboard/intelligence" />} nativeButton={false} variant="outline">Document intelligence</Button><Button render={<Link href="/dashboard/verification" />} nativeButton={false} variant="outline">Verification</Button></div></div>
      {modalOpen && <ProjectDialog form={form} title="Edit project details" editing submit={submitProject} mutationError={mutationError} onClose={() => { setModalOpen(false); setMutationError('') }} />}
    </div>
  }

  return <div className="workspace-view">
    <PageHeader eyebrow="PROJECT REGISTRY" title="Projects" description="Create and manage highway project records stored by the backend." action={<Button onClick={openCreate} disabled={projectsLoading}><Plus data-icon="inline-start" />Create project</Button>} />
    {projectsError && <div className="inline-message" role="alert">{projectsError}<Button variant="outline" size="sm" onClick={() => void refreshProjects()} disabled={projectsLoading}><RefreshCw data-icon="inline-start" />Retry</Button></div>}
    {successMessage && <div className="inline-message" role="status">{successMessage}</div>}
    {mutationError && <div className="inline-message" role="alert">{mutationError}</div>}
    <Panel title="Project workspaces" description={`${visibleProjects.length} backend project${visibleProjects.length === 1 ? '' : 's'}`} action={<label className="table-search"><Search size={15}/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search projects" aria-label="Search projects" /></label>}>
      {projectsLoading ? <p role="status" aria-live="polite">Loading projects…</p> : visibleProjects.length ? <div className="table-scroll"><table className="workspace-table project-table"><thead><tr><th>Project</th><th>Location</th><th>Section</th><th>Documents</th><th>Created</th><th aria-label="Actions"></th></tr></thead><tbody>
        {visibleProjects.map((project) => <tr key={project.id}><td><Link href={`/dashboard/projects/${project.id}`} className="table-project-link"><span className="project-list-mark">{project.nhNumber.slice(0, 2) || 'PR'}</span><span><b>{project.name}</b><small>{project.nhNumber || 'Highway number not provided'}</small></span></Link></td><td>{project.state || 'Not provided'}<small>{project.district || 'District not provided'}</small></td><td>{project.highwaySection || 'Not provided'}<small>{project.startChainage || project.endChainage ? `${project.startChainage || '—'} – ${project.endChainage || '—'}` : 'Chainage not provided'}</small></td><td>{documents.filter((document) => document.projectId === project.id).length}</td><td>{new Date(project.createdAt).toLocaleDateString()}</td><td><div className="row-actions"><Button variant="ghost" size="icon" aria-label={`Edit ${project.name}`} onClick={() => openEdit(project)}><Pencil /></Button><Button variant="ghost" size="icon" aria-label={`Delete ${project.name}`} disabled={deletingId === project.id} onClick={() => { if (window.confirm(`Delete ${project.name} from the backend?`)) { setMutationError(''); setSuccessMessage(''); setDeletingId(project.id); void deleteProject(project.id).then(() => setSuccessMessage('Project deleted.')).catch((error: unknown) => setMutationError(error instanceof Error ? error.message : 'Unable to delete the project.')).finally(() => setDeletingId(null)) } }}>{deletingId === project.id ? <RefreshCw className="animate-spin" /> : <Trash2 />}</Button><Button render={<Link href={`/dashboard/projects/${project.id}`} />} nativeButton={false} variant="ghost" size="icon" aria-label={`Open ${project.name}`}><ArrowRight /></Button></div></td></tr>)}
      </tbody></table></div> : <EmptyState title={projectsError ? 'Projects are unavailable' : query ? 'No matching projects' : 'No projects yet'} detail={projectsError ? 'The project list could not be loaded. Check the backend connection and retry.' : query ? 'Try another search term.' : 'Create a project to add a persistent backend record.'} action={projectsError ? undefined : <Button onClick={openCreate}><Plus data-icon="inline-start" />Create project</Button>} />}
    </Panel>
    {modalOpen && <ProjectDialog form={form} title={editingId ? 'Edit project details' : 'Create project workspace'} editing={Boolean(editingId)} submit={submitProject} mutationError={mutationError} onClose={() => { setModalOpen(false); setMutationError('') }} />}
  </div>
}

function ProjectDialog({ form, title, editing, submit, mutationError, onClose }: { form: ReturnType<typeof useForm<ProjectFormValues>>; title: string; editing: boolean; submit: () => void; mutationError: string; onClose: () => void }) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = form
  return <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
    <section className="project-dialog" role="dialog" aria-modal="true" aria-labelledby="project-dialog-title">
      <div className="dialog-heading"><div><span className="page-eyebrow">PROJECT REGISTRY</span><h2 id="project-dialog-title">{title}</h2><p>Fields not provided by the project source can remain blank.</p></div><Button variant="ghost" size="icon" aria-label="Close dialog" onClick={onClose}><X /></Button></div>
      <form onSubmit={handleSubmit(submit)} className="project-form">
        <div className="form-grid">{fieldLabels.map(({ key, label, required }) => <label className={`form-field ${errors[key] ? 'field-invalid' : ''}`} key={key}><span>{label}{required && <i> *</i>}</span>{key === 'description' ? <textarea {...register(key)} aria-invalid={Boolean(errors[key])} /> : <input {...register(key)} aria-invalid={Boolean(errors[key])} />}{errors[key]?.message && <small>{errors[key]?.message}</small>}</label>)}
        </div>
        {mutationError && <p className="form-feedback form-error" role="alert">{mutationError}</p>}
        <div className="dialog-footer"><Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>Cancel</Button><Button type="submit" disabled={isSubmitting}>{isSubmitting ? <RefreshCw className="animate-spin" data-icon="inline-start" /> : <FolderKanban data-icon="inline-start" />}{isSubmitting ? 'Saving…' : editing ? 'Save changes' : 'Create project'}</Button></div>
      </form>
    </section>
  </div>
}
