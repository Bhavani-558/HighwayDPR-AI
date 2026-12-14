'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { Check, Download, Eye, File, FileImage, FileSpreadsheet, FileText, Files, FolderOpen, Search, Trash2, UploadCloud, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { categories, DEMO_NOTICE, type DocumentRecord } from '@/lib/platform-data'
import { usePlatform } from '@/components/platform/platform-context'
import { DemoNotice, EmptyState, PageHeader, Panel, StatusBadge } from '@/components/platform/platform-ui'

const allowedExtensions = new Set(['pdf', 'doc', 'docx', 'xls', 'xlsx', 'jpg', 'jpeg', 'png'])
const formatSize = (bytes: number) => bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / (1024 * 1024)).toFixed(1)} MB`
const DocumentIcon = ({ format }: { format: string }) => {
  if (['XLS', 'XLSX'].includes(format)) return <FileSpreadsheet size={18} />
  if (['JPG', 'JPEG', 'PNG'].includes(format)) return <FileImage size={18} />
  if (['DOC', 'DOCX'].includes(format)) return <FileText size={18} />
  return <File size={18} />
}

export default function DocumentsWorkspace() {
  const { documents, projects, activeProjectId, setActiveProjectId, addDocuments, deleteDocument, globalSearch } = usePlatform()
  const [category, setCategory] = useState(categories[0])
  const selectedProject = activeProjectId
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('All statuses')
  const [validation, setValidation] = useState('')
  const [uploadNotice, setUploadNotice] = useState(0)
  const [selectedDoc, setSelectedDoc] = useState<DocumentRecord | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const projectDocuments = useMemo(() => documents.filter((item) => item.projectId === selectedProject), [documents, selectedProject])
  const visibleDocuments = projectDocuments.filter((item) => {
    const search = `${query} ${globalSearch}`.trim().toLowerCase()
    return (!search || `${item.name} ${item.category} ${item.format}`.toLowerCase().includes(search)) && (statusFilter === 'All statuses' || item.status === statusFilter)
  })

  useEffect(() => () => { if (previewUrl) URL.revokeObjectURL(previewUrl) }, [previewUrl])

  function addFiles(files: FileList | File[]) {
    const accepted = Array.from(files).filter((file) => allowedExtensions.has(file.name.split('.').pop()?.toLowerCase() ?? ''))
    const rejectedCount = files.length - accepted.length
    if (rejectedCount) setValidation(`${rejectedCount} unsupported file${rejectedCount === 1 ? '' : 's'} skipped. Supported formats: PDF, DOC/DOCX, XLS/XLSX, JPG/JPEG and PNG.`)
    else setValidation('')
    if (accepted.length) {
      addDocuments(accepted, category, selectedProject)
      setUploadNotice(accepted.length)
    }
  }

  function openPreview(document: DocumentRecord) {
    if (previewUrl) URL.revokeObjectURL(previewUrl)
    setSelectedDoc(document)
    setPreviewUrl(document.file ? URL.createObjectURL(document.file) : null)
  }

  function closePreview() {
    setSelectedDoc(null)
    if (previewUrl) URL.revokeObjectURL(previewUrl)
    setPreviewUrl(null)
  }

  return <div className="workspace-view">
    <PageHeader eyebrow="PROJECT DOCUMENT REPOSITORY" title="Documents" description="Add, categorize and review the files attached to a project workspace." action={<div className="header-action-group"><select className="filter-select project-filter" value={selectedProject} onChange={(event) => setActiveProjectId(event.target.value)} aria-label="Select project">{projects.map((project) => <option key={project.id} value={project.id}>{project.name}</option>)}</select><Button onClick={() => inputRef.current?.click()}><UploadCloud data-icon="inline-start" />Add documents</Button></div>} />
    <DemoNotice>{DEMO_NOTICE} Files remain in this browser session. Upload only adds the file to the local demo list; there is no AI processing, server upload, or durable storage.</DemoNotice>
    <Panel title="Upload documents" description="Drop multiple files or browse this device. Choose a category before adding files.">
      <div className="upload-controls"><label className="form-field category-field"><span>Document category</span><select value={category} onChange={(event) => setCategory(event.target.value)}>{categories.map((item) => <option key={item}>{item}</option>)}</select></label><label className="form-field project-field"><span>Project workspace</span><select value={selectedProject} onChange={(event) => setActiveProjectId(event.target.value)}>{projects.map((project) => <option key={project.id} value={project.id}>{project.name}</option>)}</select></label></div>
      <button className="dropzone" onClick={() => inputRef.current?.click()} onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); addFiles(event.dataTransfer.files) }} aria-label="Choose or drop files to add to the demo workspace">
        <span className="upload-icon"><UploadCloud size={21}/></span><b>Drop files here or <i>browse files</i></b><small>PDF, DOC/DOCX, XLS/XLSX, JPG/JPEG or PNG · local demo only</small>
      </button>
      <input ref={inputRef} className="sr-only" type="file" multiple accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png" onChange={(event) => { if (event.target.files) addFiles(event.target.files); event.currentTarget.value = '' }} aria-label="Select supported project documents" />
      {validation && <p className="form-feedback form-error" role="alert">{validation}</p>}
      {uploadNotice > 0 && <div className="local-upload-progress" role="status"><div><Check size={15}/><b>{uploadNotice} file{uploadNotice === 1 ? '' : 's'} added to the local session</b><span>Ready · not processed</span></div><progress max={1} value={1} aria-label="Local file intake complete"/><small>Files remain in this browser. No server upload or analysis was performed.</small></div>}
    </Panel>

    <Panel title="Project files" description={`${projectDocuments.length} file${projectDocuments.length === 1 ? '' : 's'} added to this browser session`} action={<div className="table-toolbar"><label className="table-search"><Search size={15}/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search documents" aria-label="Search documents" /></label><select className="filter-select" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} aria-label="Filter document status"><option>All statuses</option><option>Uploaded</option><option>Processing</option><option>Processed</option><option>Failed</option></select></div>}>
      {visibleDocuments.length ? <div className="table-scroll"><table className="workspace-table"><thead><tr><th>Document</th><th>Category</th><th>Format / size</th><th>Added</th><th>Status</th><th aria-label="Actions"></th></tr></thead><tbody>{visibleDocuments.map((document) => <tr key={document.id}><td><span className="document-cell"><span className="document-type-icon"><DocumentIcon format={document.format}/></span><span><b>{document.name}</b><small>Session-only file</small></span></span></td><td>{document.category}</td><td>{document.format}<small>{formatSize(document.size)}</small></td><td>{document.uploadedAt}</td><td><StatusBadge status={document.status}/></td><td><div className="row-actions"><Button size="icon" variant="ghost" aria-label={`Preview ${document.name}`} onClick={() => openPreview(document)}><Eye /></Button><Button size="icon" variant="ghost" aria-label={`Download ${document.name}`} onClick={() => { if (document.file) { const url = URL.createObjectURL(document.file); const link = window.document.createElement('a'); link.href = url; link.download = document.name; link.click(); URL.revokeObjectURL(url) } else setValidation('The file is not available in this browser session.') }}><Download /></Button><Button size="icon" variant="ghost" aria-label={`Delete ${document.name}`} onClick={() => deleteDocument(document.id)}><Trash2 /></Button></div></td></tr>)}</tbody></table></div> : <EmptyState title={projectDocuments.length ? 'No matching documents' : 'No documents added yet'} detail={projectDocuments.length ? 'Try another search term or status filter.' : 'Add project files to see them listed here. Files are not processed by this frontend demo.'} action={<Button onClick={() => inputRef.current?.click()}><UploadCloud data-icon="inline-start" />Choose files</Button>} />}
    </Panel>

    {selectedDoc && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) closePreview() }}><section className="document-preview-dialog" role="dialog" aria-modal="true" aria-labelledby="document-preview-title"><div className="dialog-heading"><div><span className="page-eyebrow">LOCAL FILE PREVIEW</span><h2 id="document-preview-title">{selectedDoc.name}</h2><p>{selectedDoc.category} · {selectedDoc.format} · {formatSize(selectedDoc.size)}</p></div><Button variant="ghost" size="icon" onClick={closePreview} aria-label="Close preview"><X/></Button></div><div className="document-preview-body">{previewUrl && selectedDoc.format === 'PDF' ? <iframe title={`Preview of ${selectedDoc.name}`} src={previewUrl} /> : previewUrl && ['JPG', 'JPEG', 'PNG'].includes(selectedDoc.format) ? <img src={previewUrl} alt={`Preview of uploaded document ${selectedDoc.name}`} /> : <EmptyState title="Preview unavailable" detail="This file format cannot be previewed in the demo. You can download the file from this device." />}</div><div className="dialog-footer"><span className="demo-file-note"><FolderOpen size={14}/> Local browser session only</span><Button variant="outline" onClick={closePreview}>Close</Button></div></section></div>}
  </div>
}
