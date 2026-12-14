'use client'

import Link from 'next/link'
import { useState } from 'react'
import {
  ArrowDown, ArrowRight, ArrowUpRight, BookOpenCheck, BrainCircuit, Check,
  CircleAlert, ClipboardCheck, FileSearch, FileSpreadsheet,
  Layers3, Menu, ScanSearch, ShieldCheck, SlidersHorizontal, Sparkles, Waypoints,
  X, Zap,
} from 'lucide-react'

const problems = [
  { icon: FileSearch, title: 'Manual verification', text: 'Reviewing thousands of pages manually consumes valuable engineering time.' },
  { icon: Waypoints, title: 'Document inconsistencies', text: 'Conflicting values across reports, BOQs, schedules and drawings can go unnoticed.' },
  { icon: BookOpenCheck, title: 'Engineering compliance', text: 'Checking design parameters against applicable IRC and MoRTH requirements takes deep expertise.' },
  { icon: ShieldCheck, title: 'Evidence traceability', text: 'Every discrepancy needs clear document references and supporting evidence.' },
]

const capabilities = [
  { icon: BrainCircuit, title: 'AI document intelligence', text: 'Extract technical, financial and project information from PDFs, spreadsheets and scanned documents.' },
  { icon: Waypoints, title: 'Cross-document verification', text: 'Compare engineering values and quantities across reports, BOQs, estimates and schedules.' },
  { icon: BookOpenCheck, title: 'IRC & MoRTH compliance', text: 'Validate applicable engineering parameters against verified Indian highway standards.' },
  { icon: Layers3, title: 'Engineering drawing analysis', text: 'Analyze road layouts, cross-sections, bridge drawings and technical dimensions.' },
  { icon: ScanSearch, title: 'Intelligent discrepancy detection', text: 'Surface inconsistencies and classify findings by severity for efficient review.' },
  { icon: ClipboardCheck, title: 'Automated audit reports', text: 'Generate structured reports with source references, evidence and corrective actions.' },
]

const workflow = [
  ['01', 'Assemble the DPR', 'Bring the project record into one review workspace.'],
  ['02', 'Structure source data', 'Turn pages, tables and drawings into reviewable information.'],
  ['03', 'Reconcile project records', 'Trace differences across the submitted package.'],
  ['04', 'Check applicable references', 'Review the provisions relevant to the project.'],
  ['05', 'Triage observations', 'Order findings by engineering significance.'],
  ['06', 'Prepare the audit trail', 'Record evidence and reviewer-ready outcomes.'],
]

const severity = [
  { name: 'Critical', color: 'critical', text: 'Potential safety or structural non-compliance requiring urgent engineering review.' },
  { name: 'Major', color: 'major', text: 'Significant technical, quantity or financial inconsistencies.' },
  { name: 'Minor', color: 'minor', text: 'Limited discrepancies requiring correction or clarification.' },
  { name: 'Advisory', color: 'advisory', text: 'Missing information, documentation gaps or recommendations.' },
]

function Brand({ light = false }: { light?: boolean }) {
  return <Link href="#home" aria-label="HighwayDPR AI home" className={`brand ${light ? 'brand-light' : ''}`}><span className="brand-mark"><Waypoints size={23} strokeWidth={2.2} /></span><span>HighwayDPR<span className="brand-ai"> AI</span></span></Link>
}

function Header() {
  const [open, setOpen] = useState(false)
  const links = [['About', '#about'], ['Capabilities', '#capabilities'], ['Workflow', '#workflow'], ['Standards', '#standards'], ['Contact', '#contact']]
  return <header className="site-header"><div className="nav-wrap"><Brand /><nav className={`main-nav ${open ? 'nav-open' : ''}`} aria-label="Main navigation"><Link href="#home" onClick={() => setOpen(false)}>Home</Link>{links.map(([label, href]) => <Link key={href} href={href} onClick={() => setOpen(false)}>{label}</Link>)}</nav><div className="nav-actions"><Link className="login-link" href="/dashboard">Login</Link><Link className="button button-small button-primary" href="/dashboard">Launch platform <ArrowUpRight size={16} /></Link></div><button className="menu-toggle" aria-label={open ? 'Close navigation' : 'Open navigation'} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button></div></header>
}

function SectionHeading({ eyebrow, title, text, centered = false }: { eyebrow: string; title: string; text?: string; centered?: boolean }) {
  return <div className={`section-heading ${centered ? 'centered' : ''}`}><span className="eyebrow">{eyebrow}</span><h2>{title}</h2>{text && <p>{text}</p>}</div>
}

function Hero() {
  return <section className="hero" id="home"><div className="hero-grid"><div className="hero-copy"><div className="eyebrow hero-eyebrow"><span className="live-dot" /> AI-POWERED HIGHWAY ENGINEERING INTELLIGENCE</div><h1>Smarter highway DPR verification. Faster, evidence-based decisions.</h1><p className="hero-description">Review highway DPRs, reconcile project records and prepare evidence-linked findings in one engineering workspace.</p><div className="hero-actions"><Link className="button button-primary" href="/dashboard">Launch Platform <ArrowRight size={17} /></Link><Link className="button button-outline" href="#capabilities">Explore Capabilities <ArrowDown size={16} /></Link></div></div><div className="hero-visual"><div className="hero-photo" role="img" aria-label="Aerial view of a highway winding through green Indian countryside" /><div className="photo-shade" /><div className="visual-topline"><span><span className="live-dot" /> PLATFORM OVERVIEW</span><span className="visual-meta">HIGHWAY ENGINEERING / AI</span></div><div className="analysis-card"><div className="analysis-head"><div className="analysis-icon"><Sparkles size={17} /></div><div><strong>Verification workspace</strong><small>NH753B · Sample project</small></div><span className="status-chip"><span className="live-dot" /> Demo</span></div><div className="analysis-file"><FileSpreadsheet size={17} /><span><b>NH753B_Project_DPR.pdf</b><small>Project documentation · PDF</small></span><Check size={17} className="check-icon" /></div><div className="analysis-progress"><div><span>REVIEW SCOPE</span><b>Sample project</b></div><div className="review-tags"><span>Documents</span><span>Standards</span><span>Evidence</span></div></div><div className="analysis-bottom"><span><SlidersHorizontal size={14} /> Human review included</span><ArrowUpRight size={15} /></div></div><div className="visual-caption"><span className="caption-line" /> <span>INFRASTRUCTURE, VERIFIED.</span></div></div></div></section>
}

function Problems() {
 return <section className="section problem-section" id="about"><div className="section-inner"><SectionHeading eyebrow="THE CHALLENGE" title="DPR review is complex by nature" text="Highway DPRs span reports, estimates, drawings and schedules. Manual review makes it difficult to reconcile a project’s full technical record."/><div className="problem-grid">{problems.map(({icon: Icon,title,text}, i) => <article className="problem-card" key={title}><div className="card-index">0{i + 1}</div><span className="card-icon"><Icon size={20}/></span><h3>{title}</h3><p>{text}</p></article>)}</div></div></section>
}

function Capabilities() {
 return <section className="section capability-section" id="capabilities"><div className="section-inner"><SectionHeading eyebrow="PLATFORM CAPABILITIES" title="A complete toolkit for DPR verification" text="Six connected capabilities support a consistent, evidence-led engineering review."/><div className="capability-grid">{capabilities.map(({icon: Icon,title,text},i)=><article className="capability-card" key={title}><div className="cap-icon"><Icon size={21}/><span>0{i+1}</span></div><h3>{title}</h3><p>{text}</p><div className="card-arrow"><ArrowUpRight size={16}/></div></article>)}</div></div></section>
}

function Workflow() {
 return <section className="section workflow-section" id="workflow"><div className="section-inner"><SectionHeading eyebrow="VERIFICATION WORKFLOW" title="A clear path from submission to review" text="Six traceable stages bring the project record through to a reviewer-ready audit trail." centered/><div className="workflow-grid">{workflow.map(([number,title,text],i)=><article className="workflow-step" key={number}><div className="step-top"><span className="step-number">{number}</span>{i < workflow.length-1 && <span className="step-connector"/>}</div><h3>{title}</h3><p>{text}</p></article>)}</div></div></section>
}

function Severity() {
 return <section className="severity-section"><div className="section-inner severity-layout"><SectionHeading eyebrow="FOCUSED ENGINEERING REVIEW" title="Prioritize what matters most" text="Severity categories help reviewers direct attention to the findings that need it first."/><div className="severity-list">{severity.map(({name,color,text})=><article className={`severity-row ${color}`} key={name}><span className="severity-dot"/><div><h3>{name}</h3><p>{text}</p></div><ArrowUpRight size={16}/></article>)}</div></div></section>
}

function Standards() {
 return <section className="section standards-section" id="standards"><div className="section-inner standards-layout"><div><SectionHeading eyebrow="IRC & MORTH STANDARDS" title="Engineering checks grounded in Indian references" text="Use applicable design guidance and construction specifications as references for project review."/><p className="standards-note"><ShieldCheck size={17}/> Compliance findings are limited to verified references and applicable project conditions.</p></div><div className="standards-cards"><article className="standard-card"><span className="standard-symbol">IRC</span><div><span className="eyebrow">ENGINEERING GUIDANCE</span><h3>Indian Roads Congress</h3><p>Reference-based validation of applicable highway engineering design codes and guidelines.</p></div><ArrowUpRight size={18}/></article><article className="standard-card"><span className="standard-symbol symbol-morth">MoRTH</span><div><span className="eyebrow">CONSTRUCTION SPECIFICATIONS</span><h3>Ministry of Road Transport and Highways</h3><p>Validation against relevant construction specifications for highway projects.</p></div><ArrowUpRight size={18}/></article></div></div></section>
}

function ProjectShowcase() {
 return <section className="project-section"><div className="section-inner"><div className="project-shell"><div className="project-visual"><div className="project-photo" role="img" aria-label="Highway infrastructure project in a green landscape"/><div className="project-photo-overlay"/><div className="project-tag"><span className="live-dot"/> HACKATHON DEMO DATASET</div><div className="project-route"><span>GUJARAT · NH753B</span><strong>Sagbara <i/> Netrang</strong><small>National Highway DPR Verification</small></div><span className="project-compass"><Waypoints size={25}/></span></div><div className="project-copy"><span className="eyebrow">PROJECT SHOWCASE</span><h2>NH753B Sagbara–Netrang</h2><p>Explore the sample project dataset provided for the NHAI hackathon, with an illustrative workflow and no represented processing results.</p><Link href="/dashboard" className="button button-primary">Explore demo project <ArrowRight size={16}/></Link></div></div></div></section>
}

function Trust() {
 const items=[['Evidence-linked findings','Every observation points back to its source.'],['Transparent validation rules','Understand what was checked and why.'],['Confidence-aware extraction','Uncertain results are surfaced for review.'],['Human engineering review','Keep expert judgement in the loop.']]
 return <section className="section trust-section"><div className="section-inner"><SectionHeading eyebrow="RESPONSIBLE BY DESIGN" title="Designed for reliable engineering verification" text="Technology should strengthen engineering oversight—not obscure it." centered/><div className="trust-grid">{items.map(([title,text])=><article className="trust-item" key={title}><span className="trust-check"><Check size={17}/></span><div><h3>{title}</h3><p>{text}</p></div></article>)}</div><div className="trust-statement"><span className="statement-mark"><CircleAlert size={20}/></span><p>AI assists the verification process. Every finding remains traceable to source evidence, and uncertain results are escalated for manual review rather than presented as confirmed errors.</p><span className="statement-label">HUMAN-LED. EVIDENCE-BACKED.</span></div></div></section>
}

function CallToAction() {
 return <section className="cta-section" id="contact"><div className="cta-inner"><span className="eyebrow">READY FOR THE NEXT REVIEW</span><h2>Put engineering attention where it counts.</h2><p>Start with the NH753B demo dataset and explore a review built around clear evidence.</p><div className="cta-actions"><Link href="/dashboard" className="button button-white">Launch platform <ArrowRight size={17}/></Link><Link href="#capabilities" className="cta-text-link">Explore features <ArrowUpRight size={16}/></Link></div><span className="cta-orbit" aria-hidden="true"><Waypoints size={120}/></span></div></section>
}

function Footer() {
 return <footer className="site-footer"><div className="footer-main"><div className="footer-brand"><Brand light/><p>Engineering intelligence for more consistent, evidence-led highway DPR verification.</p><span className="footer-project">NATIONAL-LEVEL HACKATHON PROJECT</span></div><div className="footer-column"><h3>Platform</h3><Link href="#about">About</Link><Link href="#capabilities">Capabilities</Link><Link href="#workflow">Workflow</Link><Link href="/dashboard">Launch platform</Link></div><div className="footer-column"><h3>Verification</h3><Link href="#capabilities">Document intelligence</Link><Link href="#capabilities">Discrepancy detection</Link><Link href="#standards">Engineering standards</Link><Link href="#standards">Evidence traceability</Link></div><div className="footer-column"><h3>Project</h3><Link href="#project">NH753B demo</Link><Link href="#contact">Contact</Link><span>Designed for highway authorities</span></div></div><div className="footer-bottom"><span>© 2026 HighwayDPR AI · Hackathon project</span><span>AI-assisted verification · Human engineering review</span></div></footer>
}

export default function Page() {
 return <><Header/><main><Hero/><Problems/><Capabilities/><Workflow/><Severity/><Standards/><div id="project"><ProjectShowcase/></div><Trust/><CallToAction/></main><Footer/></>
}
