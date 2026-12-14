import type { DocumentRecord, Project } from '@/lib/platform-data'

export class PlatformApiError extends Error {
  constructor(message: string, readonly status?: number) {
    super(message)
    this.name = 'PlatformApiError'
  }
}

const apiBaseUrl = (process.env.NEXT_PUBLIC_PLATFORM_API_URL || 'http://localhost:8000/api/v1').replace(/\/$/, '')

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response
  try {
    response = await fetch(`${apiBaseUrl}${path}`, {
      ...init,
      headers: {
        ...(init?.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
        ...init?.headers,
      },
    })
  } catch (error) {
    const reason = error instanceof Error ? error.message : 'Network request failed.'
    throw new PlatformApiError(`Unable to reach the backend at ${apiBaseUrl}. ${reason}`)
  }

  if (!response.ok) {
    let message = `Platform API request failed (${response.status}).`
    try {
      const body: unknown = await response.json()
      if (typeof body === 'object' && body !== null && 'detail' in body) {
        const detail = body.detail
        if (typeof detail === 'string') message = detail
        else if (Array.isArray(detail)) {
          message = detail.map((item) => typeof item === 'object' && item !== null && 'msg' in item ? String(item.msg) : String(item)).join('; ')
        }
      }
    } catch {
      // Keep the HTTP status message when the backend response is not JSON.
    }
    throw new PlatformApiError(message, response.status)
  }

  if (response.status === 204) return undefined as T
  return response.json() as Promise<T>
}

type ApiProject = {
  id: string
  project_name: string
  highway_number: string | null
  state: string | null
  district: string | null
  section: string | null
  start_chainage: string | null
  end_chainage: string | null
  project_length_km: string | number | null
  estimated_cost_crore: string | number | null
  consultant: string | null
  description: string | null
  created_at: string
  updated_at: string
}

type ProjectWrite = Omit<Project, 'id' | 'createdAt'>

function mapProject(project: ApiProject): Project {
  return {
    id: project.id,
    name: project.project_name,
    nhNumber: project.highway_number ?? '',
    state: project.state ?? '',
    district: project.district ?? '',
    highwaySection: project.section ?? '',
    startChainage: project.start_chainage ?? '',
    endChainage: project.end_chainage ?? '',
    length: project.project_length_km === null ? '' : String(project.project_length_km),
    cost: project.estimated_cost_crore === null ? '' : String(project.estimated_cost_crore),
    consultant: project.consultant ?? '',
    description: project.description ?? '',
    createdAt: project.created_at,
  }
}

function serializeProject(project: ProjectWrite) {
  return {
    project_name: project.name,
    highway_number: project.nhNumber || null,
    state: project.state || null,
    district: project.district || null,
    section: project.highwaySection || null,
    start_chainage: project.startChainage || null,
    end_chainage: project.endChainage || null,
    project_length_km: project.length || null,
    estimated_cost_crore: project.cost || null,
    consultant: project.consultant || null,
    description: project.description || null,
  }
}

export const platformApi = {
  listProjects: async () => (await request<ApiProject[]>('/projects')).map(mapProject),
  getProject: async (projectId: string) =>
    mapProject(await request<ApiProject>(`/projects/${encodeURIComponent(projectId)}`)),
  createProject: async (project: ProjectWrite) =>
    mapProject(await request<ApiProject>('/projects', { method: 'POST', body: JSON.stringify(serializeProject(project)) })),
  updateProject: async (projectId: string, project: ProjectWrite) =>
    mapProject(await request<ApiProject>(`/projects/${encodeURIComponent(projectId)}`, {
      method: 'PUT',
      body: JSON.stringify(serializeProject(project)),
    })),
  deleteProject: (projectId: string) =>
    request<void>(`/projects/${encodeURIComponent(projectId)}`, { method: 'DELETE' }),
  listDocuments: (projectId: string) =>
    request<DocumentRecord[]>(`/projects/${encodeURIComponent(projectId)}/documents`),
  uploadDocuments: (projectId: string, category: string, files: File[]) => {
    const body = new FormData()
    body.set('projectId', projectId)
    body.set('category', category)
    files.forEach((file) => body.append('files', file))
    return request<DocumentRecord[]>('/documents', { method: 'POST', body })
  },
  extractDocumentData: (projectId: string) =>
    request<{ jobId: string; status: string }>('/document-extractions', {
      method: 'POST',
      body: JSON.stringify({ projectId }),
    }),
  startVerification: (projectId: string) =>
    request<{ runId: string; status: string }>('/verification-runs', {
      method: 'POST',
      body: JSON.stringify({ projectId }),
    }),
  validateStandards: (projectId: string) =>
    request<{ runId: string; status: string }>('/standards-validations', {
      method: 'POST',
      body: JSON.stringify({ projectId }),
    }),
  listStandards: (query = '') =>
    request<unknown[]>(`/standards${query ? `?q=${encodeURIComponent(query)}` : ''}`),
  listFindings: (projectId: string) =>
    request<unknown[]>(`/projects/${encodeURIComponent(projectId)}/findings`),
  updateFinding: (findingId: string, update: { status?: string; assignedReviewerId?: string }) =>
    request<unknown>(`/findings/${encodeURIComponent(findingId)}`, { method: 'PATCH', body: JSON.stringify(update) }),
  addFindingComment: (findingId: string, comment: string) =>
    request<unknown>(`/findings/${encodeURIComponent(findingId)}/comments`, { method: 'POST', body: JSON.stringify({ comment }) }),
  getEvidence: (findingId: string) =>
    request<unknown[]>(`/findings/${encodeURIComponent(findingId)}/evidence`),
  listVerificationHistory: (projectId: string) =>
    request<unknown[]>(`/projects/${encodeURIComponent(projectId)}/verification-history`),
  listNotifications: () => request<unknown[]>('/notifications'),
  analyzeDrawing: (documentId: string) =>
    request<unknown>(`/documents/${encodeURIComponent(documentId)}/drawing-analysis`, { method: 'POST' }),
  generateReport: (projectId: string) =>
    request<{ reportId: string; status: string }>('/reports', {
      method: 'POST',
      body: JSON.stringify({ projectId }),
    }),
}
