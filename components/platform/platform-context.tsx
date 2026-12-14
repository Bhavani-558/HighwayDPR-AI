'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import {
  activitySamples,
  illustrativeFindings,
  type ActivityItem,
  type DocumentRecord,
  type Finding,
  type Project,
  type ReviewStatus,
} from '@/lib/platform-data'
import { platformApi } from '@/lib/platform-api'

export type DemoNotification = {
  id: string
  title: string
  detail: string
  category: 'review' | 'workspace'
  read: boolean
}

type ProjectDraft = Omit<Project, 'id' | 'createdAt'>

type PlatformContextValue = {
  projects: Project[]
  documents: DocumentRecord[]
  findings: Finding[]
  activities: ActivityItem[]
  notifications: DemoNotification[]
  activeProjectId: string
  projectsLoading: boolean
  projectsError: string
  globalSearch: string
  setGlobalSearch: (value: string) => void
  setActiveProjectId: (id: string) => void
  refreshProjects: () => Promise<void>
  loadProject: (id: string) => Promise<Project>
  createProject: (project: ProjectDraft) => Promise<Project>
  updateProject: (id: string, project: ProjectDraft) => Promise<Project>
  deleteProject: (id: string) => Promise<void>
  addDocuments: (files: File[], category: string, projectId: string) => void
  deleteDocument: (id: string) => void
  updateFindingStatus: (id: string, status: ReviewStatus) => void
  addFindingComment: (id: string, comment: string) => void
  markNotificationRead: (id: string) => void
  markNotificationUnread: (id: string) => void
  dismissNotification: (id: string) => void
  clearReadNotifications: () => void
  markAllNotificationsRead: () => void
}

const PlatformContext = createContext<PlatformContextValue | null>(null)

const seedNotifications: DemoNotification[] = [
  { id: 'n1', title: 'Manual review required', detail: 'Standards references are not connected in this frontend demo.', category: 'review', read: false },
  { id: 'n2', title: 'Welcome to the demo workspace', detail: 'No project files have been uploaded or processed.', category: 'workspace', read: false },
]

export function PlatformProvider({ children }: { children: ReactNode }) {
  const [projects, setProjects] = useState<Project[]>([])
  const [projectsLoading, setProjectsLoading] = useState(true)
  const [projectsError, setProjectsError] = useState('')
  const [documents, setDocuments] = useState<DocumentRecord[]>([])
  const [findings, setFindings] = useState(illustrativeFindings)
  const [activities, setActivities] = useState(activitySamples)
  const [notifications, setNotifications] = useState(seedNotifications)
  const [activeProjectId, setActiveProjectId] = useState('')
  const [globalSearch, setGlobalSearch] = useState('')

  const refreshProjects = useCallback(async () => {
    setProjectsLoading(true)
    setProjectsError('')
    try {
      const records = await platformApi.listProjects()
      setProjects(records)
      setActiveProjectId((current) =>
        records.some((project) => project.id === current) ? current : records[0]?.id ?? '',
      )
    } catch (error) {
      setProjectsError(error instanceof Error ? error.message : 'Unable to load projects.')
    } finally {
      setProjectsLoading(false)
    }
  }, [])

  const loadProject = useCallback(async (id: string) => {
    const project = await platformApi.getProject(id)
    setProjects((current) => [project, ...current.filter((item) => item.id !== project.id)])
    setProjectsError('')
    return project
  }, [])

  useEffect(() => {
    void refreshProjects()
  }, [refreshProjects])

  const value = useMemo<PlatformContextValue>(() => ({
    projects,
    projectsLoading,
    projectsError,
    documents,
    findings,
    activities,
    notifications,
    activeProjectId,
    globalSearch,
    setGlobalSearch,
    setActiveProjectId,
    refreshProjects,
    loadProject,
    createProject: async (draft) => {
      const project = await platformApi.createProject(draft)
      setProjects((current) => [project, ...current.filter((item) => item.id !== project.id)])
      setActiveProjectId(project.id)
      setProjectsError('')
      return project
    },
    updateProject: async (id, updates) => {
      const project = await platformApi.updateProject(id, updates)
      setProjects((current) => current.map((item) => item.id === project.id ? project : item))
      setProjectsError('')
      return project
    },
    deleteProject: async (id) => {
      await platformApi.deleteProject(id)
      const remainingProjects = projects.filter((project) => project.id !== id)
      setProjects(remainingProjects)
      setDocuments((current) => current.filter((document) => document.projectId !== id))
      if (activeProjectId === id) setActiveProjectId(remainingProjects[0]?.id ?? '')
      setProjectsError('')
    },
    addDocuments: (files, category, projectId) => {
      const additions = files.map((file, index): DocumentRecord => ({
        id: `document-${Date.now()}-${index}-${crypto.randomUUID()}`,
        name: file.name,
        size: file.size,
        format: file.name.split('.').pop()?.toUpperCase() ?? 'FILE',
        category,
        projectId,
        uploadedAt: new Date().toLocaleString(),
        status: 'Uploaded',
        file,
      }))
      setDocuments((current) => [...additions, ...current])
      if (additions.length) setActivities((current) => [{ id: `upload-${Date.now()}`, title: 'Files added to demo workspace', detail: `${additions.length} file${additions.length === 1 ? '' : 's'} added · not processed`, time: 'Just now', status: 'info' }, ...current])
    },
    deleteDocument: (id) => setDocuments((current) => current.filter((document) => document.id !== id)),
    updateFindingStatus: (id, status) => setFindings((current) => current.map((finding) => finding.id === id ? { ...finding, status } : finding)),
    addFindingComment: (id, comment) => setActivities((current) => [{ id: `comment-${Date.now()}`, title: `Reviewer note added to ${id}`, detail: comment, time: 'Just now', status: 'info' }, ...current]),
    markNotificationRead: (id) => setNotifications((current) => current.map((item) => item.id === id ? { ...item, read: true } : item)),
    markNotificationUnread: (id) => setNotifications((current) => current.map((item) => item.id === id ? { ...item, read: false } : item)),
    dismissNotification: (id) => setNotifications((current) => current.filter((item) => item.id !== id)),
    clearReadNotifications: () => setNotifications((current) => current.filter((item) => !item.read)),
    markAllNotificationsRead: () => setNotifications((current) => current.map((item) => ({ ...item, read: true }))),
  }), [projects, projectsLoading, projectsError, documents, findings, activities, notifications, activeProjectId, globalSearch, refreshProjects, loadProject])

  return <PlatformContext.Provider value={value}>{children}</PlatformContext.Provider>
}

export function usePlatform() {
  const context = useContext(PlatformContext)
  if (!context) throw new Error('usePlatform must be used within PlatformProvider')
  return context
}
