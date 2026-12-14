export type DocumentStatus = 'Uploaded' | 'Processing' | 'Processed' | 'Failed'
export type Severity = 'Critical' | 'Major' | 'Minor' | 'Advisory'
export type ReviewStatus = 'Open' | 'Under Review' | 'Confirmed' | 'Rejected' | 'Resolved'

export type Project = {
  id: string
  name: string
  nhNumber: string
  state: string
  district: string
  highwaySection: string
  startChainage: string
  endChainage: string
  length: string
  cost: string
  consultant: string
  description: string
  createdAt: string
}

export type DocumentRecord = {
  id: string
  name: string
  size: number
  format: string
  category: string
  projectId: string
  uploadedAt: string
  status: DocumentStatus
  file?: File
}

export type Finding = {
  id: string
  projectId: string
  parameter: string
  description: string
  dprValue: string
  boqValue: string
  drawingValue: string
  difference: string
  unit: string
  severity: Severity
  source: string
  page: string
  standard: string
  confidence: string
  status: ReviewStatus
  sample: boolean
}

export type ActivityItem = {
  id: string
  title: string
  detail: string
  time: string
  status: 'info' | 'success' | 'warning'
}

export const DEMO_NOTICE = 'Illustrative interface data only. No official project documents have been processed and no engineering conclusions are represented.'

export const categories = [
  'Main DPR', 'Traffic Survey', 'Alignment Report', 'Geometric Design',
  'Bridge and Culvert Details', 'BOQ', 'Cost Estimates', 'Land Acquisition',
  'Drawings', 'Technical Specifications', 'Other Supporting Documents',
]

export const illustrativeMetrics = {
  projects: 1,
  documentsUploaded: 0,
  documentsProcessed: 0,
  verificationChecks: 0,
  critical: 0,
  major: 0,
  minor: 0,
  progress: 0,
}

export const activitySamples: ActivityItem[] = [
  { id: 'a1', title: 'Demo workspace initialized', detail: 'NH753B – Sagbara to Netrang', time: 'Demo activity', status: 'info' },
  { id: 'a2', title: 'Standards reference check', detail: 'No verified rules loaded; manual verification required', time: 'Demo activity', status: 'warning' },
  { id: 'a3', title: 'Evidence review policy enabled', detail: 'Source evidence is required before findings can be confirmed', time: 'Demo activity', status: 'success' },
]

export const severitySamples = [
  { name: 'Critical', count: 0, color: 'var(--chart-1)' },
  { name: 'Major', count: 0, color: 'var(--chart-2)' },
  { name: 'Minor', count: 0, color: 'var(--chart-3)' },
  { name: 'Advisory', count: 0, color: 'var(--chart-4)' },
]

export const verificationSamples = [
  { day: 'Mon', checks: 0 },
  { day: 'Tue', checks: 0 },
  { day: 'Wed', checks: 0 },
  { day: 'Thu', checks: 0 },
  { day: 'Fri', checks: 0 },
  { day: 'Sat', checks: 0 },
  { day: 'Sun', checks: 0 },
]

export const illustrativeFindings: Finding[] = [
  {
    id: 'DEMO-EX-01', projectId: 'demo-only', parameter: 'Sample comparison record',
    description: 'Illustrative UI example only; not extracted from project documents.',
    dprValue: 'Sample value', boqValue: 'Sample value', drawingValue: 'Not available',
    difference: 'Not calculated', unit: '—', severity: 'Advisory', source: 'Evidence not available',
    page: 'Not available', standard: 'Reference not available', confidence: 'Not assessed',
    status: 'Open', sample: true,
  },
]

export const extractionSamples = [
  { id: 'EX-01', parameter: 'Road length', value: 'Sample value', unit: 'km', source: 'No source document', page: 'Not available', section: 'Not available', confidence: 'Not assessed', status: 'Needs review' },
  { id: 'EX-02', parameter: 'Carriageway width', value: 'Sample value', unit: 'm', source: 'No source document', page: 'Not available', section: 'Not available', confidence: 'Not assessed', status: 'Needs review' },
  { id: 'EX-03', parameter: 'Bridge dimensions', value: 'Sample value', unit: '—', source: 'No source document', page: 'Not available', section: 'Not available', confidence: 'Not assessed', status: 'Needs review' },
]

export const standardsSamples = [
  { name: 'Highway geometric design reference', category: 'Geometric design', edition: 'Not loaded', clause: 'Not available', parameter: 'Applicable design parameter', applicability: 'Project-specific conditions must be reviewed', extracted: 'No extracted value', result: 'Reference Not Available – Manual Verification Required', evidence: 'Evidence not available' },
  { name: 'Road construction specification', category: 'Construction', edition: 'Not loaded', clause: 'Not available', parameter: 'Applicable construction parameter', applicability: 'Verify against approved project documents', extracted: 'No extracted value', result: 'Reference Not Available – Manual Verification Required', evidence: 'Evidence not available' },
]

export const verificationRows = [
  { parameter: 'Road length', dpr: 'Sample value', boq: 'Sample value', drawing: 'Not available', unit: 'km', result: 'Needs Manual Review', context: 'Confirm project scope, chainage limits, document revision and measurement basis before comparing.' },
  { parameter: 'Carriageway width', dpr: 'Sample value', boq: 'Not available', drawing: 'Not available', unit: 'm', result: 'Insufficient Evidence', context: 'Source records are not available. No discrepancy can be concluded.' },
  { parameter: 'Bridge dimensions', dpr: 'Not available', boq: 'Not available', drawing: 'Not available', unit: '—', result: 'Insufficient Evidence', context: 'Evidence is required before comparing dimensions.' },
]

export const navigationGroups = [
  {
    label: 'WORKSPACE',
    items: [
      { label: 'Overview', path: '/dashboard', icon: 'LayoutDashboard' },
      { label: 'Projects', path: '/dashboard/projects', icon: 'FolderKanban' },
      { label: 'Documents', path: '/dashboard/documents', icon: 'Files' },
    ],
  },
  {
    label: 'VERIFICATION',
    items: [
      { label: 'AI Document Intelligence', path: '/dashboard/intelligence', icon: 'BrainCircuit' },
      { label: 'Cross-Document Verification', path: '/dashboard/verification', icon: 'GitCompareArrows' },
      { label: 'Standards Validation', path: '/dashboard/standards', icon: 'BookCheck' },
      { label: 'Drawing Analysis', path: '/dashboard/drawings', icon: 'Ruler' },
      { label: 'Discrepancies', path: '/dashboard/discrepancies', icon: 'TriangleAlert' },
      { label: 'Evidence Viewer', path: '/dashboard/evidence', icon: 'ScanEye' },
      { label: 'Audit Reports', path: '/dashboard/reports', icon: 'FileText' },
    ],
  },
  {
    label: 'RECORDS',
    items: [
      { label: 'Verification History', path: '/dashboard/history', icon: 'History' },
    ],
  },
  {
    label: 'PREFERENCES',
    items: [{ label: 'Settings', path: '/dashboard/settings', icon: 'Settings2' }],
  },
]

export const navIconNames = [...new Set(navigationGroups.flatMap((group) => group.items.map((item) => item.icon)))]
