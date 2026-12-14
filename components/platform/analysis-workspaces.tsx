'use client'

import { useEffect, useMemo, useState } from 'react'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Check, Download, FilePlus2, FileText, Info, Pencil, RefreshCw, RotateCcw, Ruler, Search, ShieldCheck, UploadCloud, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { usePlatform } from '@/components/platform/platform-context'
import { extractionSamples, standardsSamples, verificationRows, type DocumentRecord } from '@/lib/platform-data'
import { platformApi } from '@/lib/platform-api'
import { DemoNotice, EmptyState, PageHeader, Panel, StatusBadge } from '@/components/platform/platform-ui'

function BackendAction({ action, label }: { action: () => Promise<unknown>; label: string }) {
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  async function run() {
    setBusy(true)
    setMessage('')
    try {
      const result = await action()
      setMessage(`${label} started · ${'status' in (result as object) ? String((result as { status: unknown }).status) : 'request accepted'}`)
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'The backend service is not available.')
    } finally {
      setBusy(false)
    }
  }
  return <div className="backend-action"><Button onClick={run} disabled={busy}><RefreshCw data-icon="inline-start" />{busy ? 'Connecting…' : label}</Button>{message && <p className="form-feedback" role="status">{message}</p>}</div>
}

function ModuleAlert({ children }: { children: React.ReactNode }) {
  return <div className="module-note" role="note"><Info size={15}/><p>{children}</p></div>
}

function SummaryCards({ entries }: { entries: readonly (readonly [string, string])[] }) {
  return <div className="intelligence-summary-grid">{entries.map(([title, detail]) => <article key={title}><span><FileText size={15}/></span><div><b>{title}</b><small>{detail}</small></div><StatusBadge status="No source data"/></article>)}</div>
}

export function IntelligenceWorkspace() {
  const { documents, activeProjectId } = usePlatform()
  const [rows, setRows] = useState(extractionSamples)
  const [editId, setEditId] = useState<string | null>(null)
  const [message, setMessage] = useState('')
  const [search, setSearch] = useState('')
  const filteredRows = rows.filter((row) => row.parameter.toLowerCase().includes(search.toLowerCase()))
  const projectDocuments = documents.filter((document) => document.projectId === activeProjectId)
  const actualDocuments = projectDocuments.filter((document) => document.status === 'Processed')

  return <div className="workspace-view">
    <PageHeader eyebrow="DOCUMENT INTELLIGENCE" title="AI Document Intelligence" description="Review structured engineering fields with source context and extraction confidence." action={<BackendAction action={() => platformApi.extractDocumentData(activeProjectId)} label="Request extraction" />} />
    <DemoNotice>Sample records below are illustrative placeholders, not extracted values. No AI/OCR service is connected, and uploaded documents are not analyzed.</DemoNotice>
    <div className="readiness-strip"><div><span className="readiness-icon"><FileText size={17}/></span><span><b>{projectDocuments.length} documents available</b><small>Only files added in this browser session</small></span></div><StatusBadge status={actualDocuments.length ? 'Processed' : 'Not processed'} /></div>
    {message && <ModuleAlert>{message}</ModuleAlert>}
    <Panel title="Extracted engineering information" description="Source references and confidence are shown explicitly; missing evidence cannot be approved as a verified extraction." action={<label className="table-search"><Search size={15}/><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Filter parameters" aria-label="Filter extracted parameters" /></label>}>
      <div className="table-scroll"><table className="workspace-table intelligence-table"><thead><tr><th>Engineering parameter</th><th>Extracted value</th><th>Source / reference</th><th>Confidence</th><th>Review</th><th aria-label="Actions"></th></tr></thead><tbody>{filteredRows.map((row) => <tr key={row.id}><td><b>{row.parameter}</b><small>Illustrative sample record</small></td><td>{editId === row.id ? <input className="inline-edit-input" aria-label={`Edit ${row.parameter}`} value={row.value} onChange={(event) => setRows((current) => current.map((item) => item.id === row.id ? { ...item, value: event.target.value } : item))} /> : <><b>{row.value}</b><small>{row.unit}</small></>}</td><td>{row.source}<small>Page: {row.page} · Section: {row.section}</small></td><td>{row.confidence}</td><td><StatusBadge status={row.status}/></td><td><div className="row-actions">{editId === row.id ? <Button size="sm" onClick={() => { setEditId(null); setMessage('Sample value saved in this browser session only.') }}><Check data-icon="inline-start" />Save</Button> : <><Button size="icon" variant="ghost" aria-label={`Edit ${row.parameter}`} onClick={() => setEditId(row.id)}><Pencil /></Button><Button variant="outline" size="sm" onClick={() => { setRows((current) => current.map((item) => item.id === row.id ? { ...item, status: 'Approved sample' } : item)); setMessage('Sample row marked approved locally; this does not verify an extraction.') }}>Approve sample</Button><Button variant="ghost" size="sm" aria-label={`Reject sample ${row.parameter}`} onClick={() => { setRows((current) => current.map((item) => item.id === row.id ? { ...item, status: 'Rejected sample' } : item)); setMessage('Sample row marked rejected locally; no source analysis was performed.') }}>Reject</Button></>}</div></td></tr>)}</tbody></table></div>
      <p className="table-footnote"><ShieldCheck size={14}/> Manual edits in this browser are not persisted and do not verify source information.</p>
    </Panel>
    <Tabs defaultValue="road" className="intelligence-tabs">
      <TabsList variant="line" aria-label="Engineering information groups"><TabsTrigger value="road">Project & geometry</TabsTrigger><TabsTrigger value="structures">Structures</TabsTrigger><TabsTrigger value="quantities">Traffic, BOQ & cost</TabsTrigger></TabsList>
      <TabsContent value="road"><SummaryCards entries={[["Project information", "Road section, chainage, length and authority"], ["Road geometry", "Width, carriageway and shoulder dimensions"]]} /></TabsContent>
      <TabsContent value="structures"><SummaryCards entries={[["Bridge dimensions", "Not extracted · source document unavailable"], ["Culvert information", "Not extracted · source document unavailable"]]} /></TabsContent>
      <TabsContent value="quantities"><SummaryCards entries={[["Traffic survey", "Not extracted · no source records"], ["BOQ & cost estimates", "Not extracted · no source records"]]} /></TabsContent>
    </Tabs>
  </div>
}

export function VerificationWorkspace() {
  const { activeProjectId, documents } = usePlatform()
  const [query, setQuery] = useState('')
  const rows = useMemo(() => verificationRows.filter((row) => row.parameter.toLowerCase().includes(query.toLowerCase())), [query])
  return <div className="workspace-view">
    <PageHeader eyebrow="COMPARATIVE REVIEW" title="Cross-Document Verification" description="Compare like-for-like parameters while accounting for scope, chainage, units, revision and measurement context." action={<BackendAction action={() => platformApi.startVerification(activeProjectId)} label="Request verification" />} />
    <DemoNotice>Comparison rows are illustrative. Differences are not automatically treated as errors; no actual project values or discrepancies have been calculated.</DemoNotice>
    <div className="verification-context-strip"><div><b>Scope before comparison</b><p>Confirm project limits, revision, measurement basis, units and document applicability before interpreting a variance.</p></div><span><ShieldCheck size={17}/> Context-aware review</span></div>
    <Panel title="Parameter comparisons" description="DPR, BOQ and drawing values are only compared when compatible source records are available." action={<label className="table-search"><Search size={15}/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Find parameter" aria-label="Search comparison parameters" /></label>}>
      <div className="table-scroll"><table className="workspace-table comparison-table"><thead><tr><th>Parameter</th><th>DPR value</th><th>BOQ value</th><th>Drawing value</th><th>Difference</th><th>Unit</th><th>Result</th></tr></thead><tbody>{rows.map((row) => <tr key={row.parameter}><td><b>{row.parameter}</b><small>{row.context}</small></td><td>{row.dpr}</td><td>{row.boq}</td><td>{row.drawing}</td><td>Not calculated</td><td>{row.unit}</td><td><StatusBadge status={row.result}/></td></tr>)}</tbody></table></div>
      <p className="table-footnote"><Info size={14}/> Difference: not calculated · Source evidence: {documents.length ? 'uploaded files are not parsed' : 'not available'} · No finding is confirmed.</p>
    </Panel>
    <Panel title="Verification categories" description="A backend comparison engine is required to check these categories.">
      <div className="verification-category-grid">{['Road length and chainage','Road width / geometry','Bridge and culvert dimensions','BOQ and material quantities','Cost estimate comparisons','Traffic survey consistency','Drawing versus report'].map((item) => <div key={item}><span className="category-check"><Check size={13}/></span><span>{item}</span><small>Pending source data</small></div>)}</div>
    </Panel>
  </div>
}

export function StandardsWorkspace() {
  const { activeProjectId } = usePlatform()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All categories')
  const categories = ['All categories', ...new Set(standardsSamples.map((item) => item.category))]
  const rows = standardsSamples.filter((item) => (!query || `${item.name} ${item.clause} ${item.parameter} ${item.category}`.toLowerCase().includes(query.toLowerCase())) && (category === 'All categories' || item.category === category))
  return <div className="workspace-view">
    <PageHeader eyebrow="REFERENCE-LED REVIEW" title="Standards Validation" description="Search reference records and review applicability, source evidence and validation status." action={<BackendAction action={() => platformApi.validateStandards(activeProjectId)} label="Request validation" />} />
    <DemoNotice>No verified IRC/MoRTH rule library is connected. No codes, editions, clauses, or engineering limits are inferred or supplied by this demo.</DemoNotice>
    <Panel title="Standards reference library" description="Search by standard name, clause, parameter or category. Missing references require manual engineering review." action={<div className="table-toolbar"><label className="table-search"><Search size={15}/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search standards" aria-label="Search standards" /></label><select className="filter-select" value={category} onChange={(event) => setCategory(event.target.value)} aria-label="Filter standard category">{categories.map((item) => <option key={item}>{item}</option>)}</select></div>}>
      <div className="table-scroll"><table className="workspace-table standards-table"><thead><tr><th>Reference / category</th><th>Edition / clause</th><th>Applicability conditions</th><th>Parameter / extracted value</th><th>Validation result</th></tr></thead><tbody>{rows.map((row) => <tr key={row.name}><td><b>{row.name}</b><small>{row.category}</small></td><td>{row.edition}<small>Clause: {row.clause}</small></td><td>{row.applicability}</td><td>{row.parameter}<small>{row.extracted}</small></td><td><span className="reference-unavailable">{row.result}</span><small>{row.evidence}</small></td></tr>)}</tbody></table></div>
      <p className="table-footnote"><ShieldCheck size={14}/> Validation requires a verified reference, applicable project conditions, and traceable source evidence.</p>
    </Panel>
    <Panel title="Validation status definitions" description="Use explicit review outcomes instead of inferring compliance.">
      <div className="status-definition-grid">{[['Compliant','Verified applicable reference and sufficient evidence support the result.'],['Non-compliant','A verified rule and applicable evidence establish a non-compliance.'],['Needs manual review','Engineering judgement or applicability review remains outstanding.'],['Insufficient evidence','Required source information is unavailable.'],['Not applicable','The verified rule does not apply to this project scope.']].map(([name, detail]) => <div key={name}><StatusBadge status={name}/><p>{detail}</p></div>)}</div>
    </Panel>
  </div>
}

export function DrawingsWorkspace() {
  const { documents, activeProjectId, addDocuments } = usePlatform()
  const drawingDocs = documents.filter((document) => document.projectId === activeProjectId && ['Drawings', 'Bridge and Culvert Details'].includes(document.category))
  const [selectedId, setSelectedId] = useState('')
  const [zoom, setZoom] = useState(1)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const [comment, setComment] = useState('')
  const [comments, setComments] = useState<string[]>([])
  const [notice, setNotice] = useState('')
  const [previewUrl, setPreviewUrl] = useState('')
  const selected = drawingDocs.find((document) => document.id === selectedId)

  useEffect(() => {
    if (!selected?.file) { setPreviewUrl(''); return }
    const url = URL.createObjectURL(selected.file)
    setPreviewUrl(url)
    return () => URL.revokeObjectURL(url)
  }, [selected])

  function handleDrawingUpload(files: FileList | null) {
    if (!files?.length) return
    const accepted = Array.from(files).filter((file) => /\.(pdf|png|jpe?g)$/i.test(file.name))
    if (!accepted.length) { setNotice('Choose PDF, JPG, JPEG, or PNG drawing files.'); return }
    addDocuments(accepted, 'Drawings', activeProjectId)
    setNotice(`${accepted.length} drawing file${accepted.length === 1 ? '' : 's'} added locally. No OCR or CAD analysis was run.`)
  }

  return <div className="workspace-view">
    <PageHeader eyebrow="DRAWING REVIEW" title="Drawing Analysis" description="Inspect uploaded drawing files, review metadata and record manual notes." action={<label className="button-label"><UploadCloud size={16}/>Upload drawing<input type="file" accept=".pdf,.jpg,.jpeg,.png" multiple onChange={(event) => { handleDrawingUpload(event.target.files); event.currentTarget.value = '' }} /></label>} />
    <DemoNotice>File preview and zoom are browser-side only. Advanced CAD interpretation, dimension extraction, OCR and automatic drawing-to-report comparison are not implemented.</DemoNotice>
    {notice && <div className="inline-message" role="status">{notice}</div>}
    <div className="drawing-layout">
      <Panel title="Drawing files" description={`${drawingDocs.length} local file${drawingDocs.length === 1 ? '' : 's'} in this workspace`}>
        {drawingDocs.length ? <div className="drawing-file-list">{drawingDocs.map((document) => <button key={document.id} className={`drawing-file-item ${selectedId === document.id ? 'drawing-file-active' : ''}`} onClick={() => { setSelectedId(document.id); setZoom(1); setPan({ x: 0, y: 0 }) }}><span><FileText size={17}/></span><span><b>{document.name}</b><small>{document.format} · {document.category}</small></span><ArrowRight size={15}/></button>)}</div> : <EmptyState title="No drawings uploaded" detail="Add a PDF or image drawing to preview it in this browser session." />}
      </Panel>
      <Panel title={selected?.name ?? 'Drawing preview'} description={selected ? `${selected.format} · ${selected.category} · ${selected.status}` : 'Select a drawing file from this project.'} action={selected && <div className="drawing-view-controls"><div className="zoom-controls"><Button variant="outline" size="sm" aria-label="Zoom out" onClick={() => setZoom((value) => Math.max(.5, value - .25))}>−</Button><span>{Math.round(zoom * 100)}%</span><Button variant="outline" size="sm" aria-label="Zoom in" onClick={() => setZoom((value) => Math.min(2, value + .25))}>+</Button><Button variant="outline" size="icon" aria-label="Reset drawing view" onClick={() => { setZoom(1); setPan({ x: 0, y: 0 }) }}><RotateCcw /></Button></div><div className="zoom-controls"><Button variant="outline" size="icon" aria-label="Pan drawing left" onClick={() => setPan((value) => ({ ...value, x: value.x - 24 }))}><ArrowLeft /></Button><Button variant="outline" size="icon" aria-label="Pan drawing up" onClick={() => setPan((value) => ({ ...value, y: value.y - 24 }))}><ArrowUp /></Button><Button variant="outline" size="icon" aria-label="Pan drawing down" onClick={() => setPan((value) => ({ ...value, y: value.y + 24 }))}><ArrowDown /></Button><Button variant="outline" size="icon" aria-label="Pan drawing right" onClick={() => setPan((value) => ({ ...value, x: value.x + 24 }))}><ArrowRight /></Button></div></div>}>
        <div className="drawing-preview-area">{!selected ? <EmptyState title="Select a file to preview" detail="Files can be previewed here after local upload; no dimensions will be inferred." /> : previewUrl && ['JPG', 'JPEG', 'PNG'].includes(selected.format) ? <div className="drawing-image-stage"><img src={previewUrl} alt={`Uploaded drawing ${selected.name}`} style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})` }} /></div> : previewUrl && selected.format === 'PDF' ? <iframe className="drawing-pdf-preview" title={`PDF preview ${selected.name}`} src={previewUrl} /> : <EmptyState title="Preview unavailable" detail="This file cannot be previewed in this browser." />}</div>
      </Panel>
    </div>
    <div className="drawing-layout drawing-bottom">
      <Panel title="Extracted dimensions" description="OCR / dimension labels are unavailable until a processing backend is connected."><EmptyState title="No dimension labels" detail="No drawing has been analyzed. Add a source file and connect a verified extraction service." /></Panel>
      <Panel title="Drawing versus report" description="Comparison requires compatible, extracted source values."><div className="comparison-placeholder"><span><Ruler size={18}/></span><div><b>Manual comparison required</b><p>DPR value: Not available · Drawing value: Not extracted · Evidence: Not available</p></div></div></Panel>
    </div>
    <Panel title="Reviewer notes" description="Notes are kept only in this browser session and do not annotate the source file."><form className="comment-form" onSubmit={(event) => { event.preventDefault(); if (comment.trim()) { setComments((current) => [comment.trim(), ...current]); setComment('') } }}><textarea value={comment} onChange={(event) => setComment(event.target.value)} placeholder="Add a manual reviewer note" aria-label="Reviewer note" /><Button type="submit" disabled={!comment.trim()}>Add note</Button></form><div className="comment-list">{comments.map((item, index) => <div key={`${index}-${item}`}><b>Demo reviewer</b><p>{item}</p><small>Local note · not evidence</small></div>)}</div></Panel>
  </div>
}
