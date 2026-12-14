import WorkspaceModule from '@/components/platform/workspace-module'

type ModulePageProps = {
  params: Promise<{ path: string[] }>
}

export default async function ModulePage({ params }: ModulePageProps) {
  const { path } = await params
  return <WorkspaceModule path={path} />
}
