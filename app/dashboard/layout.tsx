import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { PlatformProvider } from '@/components/platform/platform-context'
import { PlatformShell } from '@/components/platform/platform-shell'
import './platform.css'

export const metadata: Metadata = {
  title: 'Workspace | HighwayDPR AI',
  description: 'Frontend demonstration workspace for highway DPR review and verification.',
  robots: { index: false, follow: false },
}

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return <PlatformProvider><PlatformShell>{children}</PlatformShell></PlatformProvider>
}
