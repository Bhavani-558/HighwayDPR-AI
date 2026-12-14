'use client'

import { useMemo, useState } from 'react'
import { usePlatform } from '@/components/platform/platform-context'
import { Button } from '@/components/ui/button'
import { DEMO_NOTICE, type Finding, type ReviewStatus, type Severity } from '@/lib/platform-data'
import { DemoNotice, EmptyState, PageHeader, Panel, ReviewStatusBadge, SeverityBadge, StatusBadge } from '@/components/platform/platform-ui'
import { ArrowLeft, ArrowRight, Download, ExternalLink, FileSearch, FileText, Info, MessageSquareText, Search, ShieldCheck, X } from 'lucide-react'

const severities: Severity[] = ['Critical', 'Major', 'Minor', 'Advisory']
const reviewStatuses: ReviewStatus[] = ['Open', 'Under Review', 'Confirmed', 'Rejected', 'Resolved']

function escapeCsv(value: string) {
  return `"${value.replace(/"/g, '""')}"`
}

export function DiscrepanciesWorkspace() {
  const { findings, projects, updateFindingStatus, addFindingComment, globalSearch } = usePlatform()
  const [query, setQuery] = useState('')
  const [severity, setSeverity] = useState('All severities')
  const [status, setStatus] = useState('All statuses')
  const [selected, setSelected] = useState<Finding | null>(null)
  const [reviewer, setReviewer] = useState('Unassigned')
  const [comment, setComment] = useState('')
  const [comments, setComments] = useState<Record<string, string[]>>({})
  const [sortKey, setSortKey] = useState<keyof Finding>('id')
  const [sortAsc, setSortAsc] = useState(true)
  const visible = useMemo(() => findings.filter((finding) => {
    const project = projects.find((item) => item.id === finding.projectId)?.name ?? ''
    const search = `${query} ${globalSearch}`.trim().toLowerCase()
    return (!search || `${finding.id} ${finding.parameter} ${finding.description} ${project}`.toLowerCase().includes(search)) && (severity === 'All severities' || finding.severity === severity) && (status === 'All statuses' || finding.status === status)
  }).sort((a, b) => String(a[sortKey]).localeCompare(String(b[sortKey])) * (sortAsc ? 1 : -1)), [findings, projects, query, globalSearch, severity, status, sortKey, sortAsc])

  function exportCsv() {
    const header = ['ID', 'Project', 'Parameter', 'Description', 'DPR value', 'BOQ value', 'Drawing value', 'Difference', 'Unit', 'Severity', 'Source', 'Page', 'Standard', 'Confidence', 'Review status']
    const rows = visible.map((finding) => [finding.id, projects.find((project) => project.id === finding.projectId)?.name ?? 'Unknown', finding.parameter, finding.description, finding.dprValue, finding.boqValue, finding.drawingValue, finding.difference, finding.unit, finding.severity, finding.source, finding.page, finding.standard, finding.confidence, finding.status])
    const csv = [header, ...rows].map((row) => row.map((value) => escapeCsv(String(value))).join(',')).join('\r\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    const link = window.document.createElement('a')
    link.href = url
    link.download = 'highwaydpr-demo-review-items.csv'
    link.click()
    URL.revokeObjectURL(url)
  }

  function submitComment() {
    if (!selected || !comment.trim()) return
    addFindingComment(selected.id, comment.trim())
    setComments((current) => ({ ...current, [selected.id]: [comment.trim(), ...(current[selected.id] ?? [])] }))
    setComment('')
  }

  return <div className="workspace-view">
    <PageHeader eyebrow="REVIEW MANAGEMENT" title="Discrepancies" description="Filter, review and track evidence-linked findings without treating numerical differences as errors by default." action={<Button variant="outline" onClick={exportCsv}><Download data-icon="inline-start" />Export CSV</Button>} />
    <DemoNotice>{DEMO_NOTICE} The sample row is for interface demonstration only, is not derived from project records, and must not be interpreted as an engineering finding.</DemoNotice>
    <Panel title="Review center" description={`${visible.length} visible item${visible.length === 1 ? '' : 's'} · evidence required for confirmation`} action={<div className="table-toolbar"><label className="table-search"><Search size={15}/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search review items" aria-label="Search discrepancies" /></label><select className="filter-select" value={severity} onChange={(event) => setSeverity(event.target.value)} aria-label="Filter severity"><option>All severities</option>{severities.map((item) => <option key={item}>{item}</option>)}</select><select className="filter-select" value={status} onChange={(event) => setStatus(event.target.value)} aria-label="Filter review status"><option>All statuses</option>{reviewStatuses.map((item) => <option key={item}>{item}</option>)}</select></div>}>
      {visible.length ? <div className="table-scroll"><table className="workspace-table discrepancies-table"><thead><tr>{[['id','Finding'],['parameter','Parameter'],['severity','Severity'],['difference','Difference'],['source','Source evidence'],['status','Review status']].map(([key,label]) => <th key={key}><button className="sort-button" onClick={() => { const nextKey = key as keyof Finding; setSortAsc(sortKey === nextKey ? !sortAsc : true); setSortKey(nextKey) }}>{label}</button></th>)}<th aria-label="Actions"></th></tr></thead><tbody>{visible.map((finding) => <tr key={finding.id}><td><b>{finding.id}</b><small>{projects.find((project) => project.id === finding.projectId)?.name}</small></td><td><b>{finding.parameter}</b><small>{finding.description}</small></td><td><SeverityBadge severity={finding.severity}/></td><td>{finding.difference}<small>{finding.unit}</small></td><td><span className="evidence-unavailable">{finding.source}</span><small>Page {finding.page}</small></td><td><ReviewStatusBadge status={finding.status}/></td><td><Button variant="outline" size="sm" onClick={() => setSelected(finding)}>Review</Button></td></tr>)}</tbody></table></div> : <EmptyState title="No review items match" detail="Adjust the current filters, or wait for verified processing results from a connected backend." />}
      <p className="table-footnote"><ShieldCheck size={14}/> Confirm or resolve findings only after an authorized engineer reviews traceable source evidence.</p>
    </Panel>
    {selected && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelected(null) }}><section className="review-dialog" role="dialog" aria-modal="true" aria-labelledby="review-dialog-title"><div className="dialog-heading"><div><span className="page-eyebrow">REVIEW ITEM · {selected.id}</span><h2 id="review-dialog-title">{selected.parameter}</h2><p>{selected.description}</p></div><Button size="icon" variant="ghost" onClick={() => setSelected(null)} aria-label="Close review details"><X /></Button></div>
      <div className="review-value-grid">{[['DPR value', selected.dprValue],['BOQ value',selected.boqValue],['Drawing value',selected.drawingValue],['Difference',selected.difference],['Source document',selected.source],['Page / section',selected.page],['Applicable rule',selected.standard],['Confidence',selected.confidence]].map(([label,value]) => <div key={label}><small>{label}</small><b>{value}</b></div>)}</div>
      <div className="review-controls"><label className="form-field"><span>Review status</span><select value={selected.status} onChange={(event) => { updateFindingStatus(selected.id, event.target.value as ReviewStatus); setSelected({ ...selected, status: event.target.value as ReviewStatus }) }}>{reviewStatuses.map((item) => <option key={item}>{item}</option>)}</select></label><label className="form-field"><span>Assigned reviewer</span><select value={reviewer} onChange={(event) => setReviewer(event.target.value)}><option>Unassigned</option><option>Alex Reviewer · Demo</option><option>Engineering Reviewer · Demo</option><option>Technical Auditor · Demo</option></select></label></div>
      <div className="evidence-required"><Info size={16}/><p><b>Evidence unavailable.</b> Source pages and verified standard references are not available in this demo. A status can be changed for UI demonstration only; it does not confirm an engineering conclusion.</p></div>
      <div className="review-comment"><label className="form-field"><span>Reviewer comment · {reviewer}</span><textarea value={comment} onChange={(event) => setComment(event.target.value)} placeholder="Add a note for this review record" /></label><Button variant="outline" disabled={!comment.trim()} onClick={submitComment}><MessageSquareText data-icon="inline-start" />Add comment</Button></div>
      {comments[selected.id]?.length ? <div className="review-comments">{comments[selected.id].map((entry, index) => <p key={`${index}-${entry}`}><b>{reviewer}</b> · {entry}</p>)}</div> : null}
      <div className="dialog-footer"><Button variant="outline" onClick={() => setSelected(null)}>Close</Button><Button onClick={() => setSelected(null)}>Save review state</Button></div>
    </section></div>}
  </div>
}

export function EvidenceWorkspace() {
  const { findings, documents } = usePlatform()
  const [index, setIndex] = useState(0)
  const [sourceIndex, setSourceIndex] = useState(0)
  const finding = findings[index]
  const evidenceFiles = documents.filter((document) => document.id === finding?.source || document.name === finding?.source)
  const source = evidenceFiles[sourceIndex]
  return <div className="workspace-view">
    <PageHeader eyebrow="SOURCE TRACEABILITY" title="Evidence Viewer" description="Inspect source references, compared values and supporting material for each review item." action={<div className="header-action-group"><Button variant="outline" disabled={index === 0} onClick={() => { setIndex((value) => value - 1); setSourceIndex(0) }}><ArrowLeft data-icon="inline-start" />Previous</Button><Button variant="outline" disabled={index >= findings.length - 1} onClick={() => { setIndex((value) => Math.min(findings.length - 1, value + 1)); setSourceIndex(0) }}>Next<ArrowRight data-icon="inline-end" /></Button></div>} />
    <DemoNotice>Source evidence is unavailable in this frontend demonstration. No page numbers, highlighted passages, citations, or standards clauses have been fabricated.</DemoNotice>
    {finding ? <div className="evidence-layout">
      <Panel title="Source document" description={source?.name ?? finding.source} className="evidence-source-panel" action={source && <StatusBadge status={source.status}/> }>
        <div className="evidence-canvas"><div className="evidence-empty"><span><FileSearch size={23}/></span><b>Evidence not available</b><p>Manual verification required. Uploading a file does not create a page citation or evidence highlight.</p><small>Page reference: {finding.page}</small></div></div>
        <div className="evidence-switcher"><span>Evidence source {sourceIndex + 1} of {evidenceFiles.length || 0}</span><div className="zoom-controls"><Button variant="outline" size="icon" aria-label="Previous evidence source" disabled={sourceIndex === 0} onClick={() => setSourceIndex((value) => Math.max(0, value - 1))}><ArrowLeft/></Button><Button variant="outline" size="icon" aria-label="Next evidence source" disabled={sourceIndex >= evidenceFiles.length - 1} onClick={() => setSourceIndex((value) => Math.min(evidenceFiles.length - 1, value + 1))}><ArrowRight/></Button></div></div>
      </Panel>
      <div className="evidence-details-column"><Panel title="Related review item" description={`${finding.id} · ${finding.parameter}`}><div className="evidence-detail-list"><div><small>Finding explanation</small><b>{finding.description}</b></div><div><small>Extracted text / value</small><b>{finding.dprValue}</b></div><div><small>Compared values</small><b>DPR: {finding.dprValue} · BOQ: {finding.boqValue} · Drawing: {finding.drawingValue}</b></div><div><small>Difference</small><b>{finding.difference} {finding.unit}</b></div><div><small>Applicable rule / clause</small><b>{finding.standard}</b></div><div><small>Confidence</small><b>{finding.confidence}</b></div><div><small>Evidence state</small><b>Evidence Not Available – Manual Verification Required</b></div></div></Panel>
        <Panel title="Evidence navigation" description="Related source documents attached to the current project">{evidenceFiles.length ? <div className="evidence-file-list">{evidenceFiles.map((file) => <button key={file.id} onClick={() => setSourceIndex(evidenceFiles.indexOf(file))}><FileSearch size={15}/><span><b>{file.name}</b><small>{file.category} · {file.format}</small></span><ExternalLink size={14}/></button>)}</div> : <EmptyState title="No source documents found" detail="Add files to the project. Page-level evidence still requires a connected extraction backend."/>}</Panel>
      </div>
    </div> : <EmptyState title="No review item selected" detail="Open a discrepancy record to review its evidence." />}
  </div>
}

export function ReportsWorkspace() {
  const { projects, activeProjectId, documents, findings, activities } = usePlatform()
  const [reportReady, setReportReady] = useState(false)
  const [notice, setNotice] = useState('')
  const project = projects.find((item) => item.id === activeProjectId)
  const confirmed = findings.filter((item) => item.status === 'Confirmed')
  const pending = findings.filter((item) => item.status === 'Open' || item.status === 'Under Review')

  function exportCsv() {
    const rows = [
      ['Section', 'Value'],
      ['Project', project?.name ?? 'No project selected'],
      ['Report type', 'Frontend demonstration summary'],
      ['Documents uploaded', String(documents.filter((item) => item.projectId === activeProjectId).length)],
      ['Documents analyzed', '0 · backend not connected'],
      ['Verified engineering findings', 'None'],
      ['Illustrative/pending records', String(pending.length)],
      ['Verified standards references', 'None loaded'],
      ['Evidence status', 'Unavailable · manual verification required'],
      ['Disclaimer', 'Not an engineering audit; no official dataset has been processed'],
    ]
    const csv = rows.map((row) => row.map((value) => `"${value.replace(/"/g, '""')}"`).join(',')).join('\r\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    const link = window.document.createElement('a')
    link.href = url
    link.download = 'highwaydpr-demo-report-summary.csv'
    link.click()
    URL.revokeObjectURL(url)
  }

  return <div className="workspace-view report-workspace">
    <PageHeader eyebrow="AUDIT OUTPUTS" title="Audit Reports" description="Prepare a clearly marked demo summary and review which sections require source-backed results." action={<div className="header-action-group"><Button variant="outline" onClick={exportCsv}><Download data-icon="inline-start"/>Export CSV</Button><Button onClick={() => { setReportReady(true); setNotice('Preview prepared from current demo-session state only.') }}><FileText data-icon="inline-start"/>Prepare report preview</Button></div>} />
    <DemoNotice>{DEMO_NOTICE} This is not an audit report or engineering opinion. No compliance findings, citations, recommendations, or verified results are generated in this frontend demo.</DemoNotice>
    {notice && <div className="inline-message" role="status">{notice}</div>}
    <div className="report-layout">
      <Panel title="Report contents" description="Proposed sections for a future backend-generated report"><div className="report-section-list">{['Project details','Documents analyzed','Extraction summary','Verification summary','Standards validation summary','Critical discrepancies','Major discrepancies','Minor discrepancies','Advisory findings','Evidence references','Recommended corrective actions','Reviewer details','Report generation date'].map((section, index) => <div key={section}><span>{String(index + 1).padStart(2, '0')}</span><b>{section}</b><StatusBadge status={index === 0 ? 'Demo metadata' : 'Not available'} /></div>)}</div></Panel>
      <Panel title="Report history" description="Reports generated in this browser session"><EmptyState title="No reports generated" detail="A report preview prepared here is not saved to a server and will not appear in history after the session." /></Panel>
    </div>
    {reportReady && <section className="report-preview" aria-label="Demo report preview"><div className="report-preview-head"><div><span className="report-seal"><ShieldCheck size={21}/></span><div><span className="page-eyebrow">HIGHWAYDPR AI · DEMONSTRATION OUTPUT</span><h2>Verification workspace summary</h2><small>Not an engineering audit · No official dataset processed</small></div></div><span className="report-stamp">DEMO ONLY</span></div>
      <div className="report-identity-grid"><div><small>Project</small><b>{project?.name ?? 'No project selected'}</b></div><div><small>Highway identifier</small><b>{project?.nhNumber ?? 'Not provided'}</b></div><div><small>Documents uploaded</small><b>{documents.filter((item) => item.projectId === activeProjectId).length} · not analyzed</b></div><div><small>Prepared</small><b>{new Date().toLocaleDateString()}</b></div></div>
      <div className="report-disclaimer"><ShieldCheck size={17}/><p><b>Demonstration summary only.</b> No uploaded documents were analyzed, no verified IRC/MoRTH reference library was available, and no engineering conclusions or corrective actions are represented.</p></div>
      <div className="report-summary-grid"><div><b>Verified findings</b><strong>None</strong><small>Not generated</small></div><div><b>Evidence citations</b><strong>None</strong><small>Not available</small></div><div><b>Verified standards</b><strong>None</strong><small>Reference library not connected</small></div><div><b>Activity records</b><strong>{activities.length}</strong><small>Demo UI events only</small></div></div>
      <div className="report-preview-footer"><span>Human engineering review required · This file is not an official project report.</span><Button variant="outline" onClick={() => window.print()}><Download data-icon="inline-start"/>Print / Save as PDF</Button></div>
    </section>}
  </div>
}
