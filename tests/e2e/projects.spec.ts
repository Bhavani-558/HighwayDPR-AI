import { randomUUID } from 'node:crypto'
import { expect, test, type APIRequestContext, type Response } from '@playwright/test'

const apiBaseUrl = new URL(
  process.env.NEXT_PUBLIC_PLATFORM_API_URL ?? 'http://localhost:8000/api/v1',
)
const projectsUrl = `${apiBaseUrl.origin}${apiBaseUrl.pathname.replace(/\/$/, '')}/projects`

function isProjectResponse(response: Response, method: string, projectId?: string) {
  const expectedPath = projectId
    ? `${new URL(projectsUrl).pathname}/${encodeURIComponent(projectId)}`
    : new URL(projectsUrl).pathname
  const url = new URL(response.url())
  return url.origin === apiBaseUrl.origin
    && url.pathname === expectedPath
    && response.request().method() === method
}

function findProjectId(records: unknown, projectName: string): string | undefined {
  if (!Array.isArray(records)) return undefined
  const match = records.find((record: unknown): record is { id: string; project_name: string } =>
    typeof record === 'object'
    && record !== null
    && 'project_name' in record
    && 'id' in record
    && typeof record.id === 'string',
  )
  return match?.project_name === projectName ? match.id : undefined
}

async function cleanupProject(
  request: APIRequestContext,
  projectName: string,
  projectId?: string,
) {
  let id = projectId
  if (!id) {
    const response = await request.get(projectsUrl)
    if (!response.ok()) throw new Error(`Cleanup could not list projects (${response.status()}).`)
    id = findProjectId(await response.json(), projectName)
  }
  if (!id) return

  const response = await request.delete(`${projectsUrl}/${encodeURIComponent(id)}`)
  if (response.status() !== 204 && response.status() !== 404) {
    throw new Error(`Cleanup could not delete test project (${response.status()}).`)
  }
}

test('Projects CRUD persists through the real FastAPI backend', async ({ page, request }) => {
  const projectName = `Playwright E2E ${randomUUID()}`
  const updatedName = `${projectName} updated`
  let projectId: string | undefined
  let deleted = false

  try {
    const listResponsePromise = page.waitForResponse((response) =>
      isProjectResponse(response, 'GET'),
    )
    await page.goto('/dashboard/projects')
    const listResponse = await listResponsePromise
    expect(listResponse.status()).toBe(200)
    await expect(page.getByRole('heading', { name: 'Projects' })).toBeVisible()

    await page.getByRole('button', { name: 'Create project' }).click()
    const dialog = page.getByRole('dialog')
    await dialog.getByLabel('Project name').fill(projectName)
    const createResponsePromise = page.waitForResponse((response) =>
      isProjectResponse(response, 'POST'),
    )
    await dialog.getByRole('button', { name: 'Create project' }).click()
    const createResponse = await createResponsePromise
    expect(createResponse.status()).toBe(201)
    projectId = findProjectId([await createResponse.json()], projectName)
    expect(projectId).toBeDefined()
    const projectLink = page.getByRole('link', { name: new RegExp(projectName) })
    await expect(projectLink).toBeVisible()

    const initialDetailResponsePromise = page.waitForResponse((response) =>
      isProjectResponse(response, 'GET', projectId),
    )
    await projectLink.click()
    const initialDetailResponse = await initialDetailResponsePromise
    expect(initialDetailResponse.status()).toBe(200)
    await expect(page.getByRole('heading', { name: projectName })).toBeVisible()
    await expect(page.getByText('Persistent record')).toBeVisible()

    await page.getByRole('button', { name: 'Edit project' }).click()
    const editDialog = page.getByRole('dialog')
    await editDialog.getByLabel('Project name').fill(updatedName)
    const updateResponsePromise = page.waitForResponse((response) =>
      isProjectResponse(response, 'PUT', projectId),
    )
    await editDialog.getByRole('button', { name: 'Save changes' }).click()
    const updateResponse = await updateResponsePromise
    expect(updateResponse.status()).toBe(200)
    await expect(page.getByRole('heading', { name: updatedName })).toBeVisible()

    const detailResponsePromise = page.waitForResponse((response) =>
      isProjectResponse(response, 'GET', projectId),
    )
    await page.reload()
    const detailResponse = await detailResponsePromise
    expect(detailResponse.status()).toBe(200)
    await expect(page.getByRole('heading', { name: updatedName })).toBeVisible()

    await page.goto('/dashboard/projects')
    const updatedProjectLink = page.getByRole('link', { name: new RegExp(updatedName) })
    await expect(updatedProjectLink).toBeVisible()
    const projectRow = page.getByRole('row').filter({ has: updatedProjectLink })
    const deleteResponsePromise = page.waitForResponse((response) =>
      isProjectResponse(response, 'DELETE', projectId),
    )
    const dialogPromise = page.waitForEvent('dialog')
    await projectRow.getByRole('button', { name: `Delete ${updatedName}` }).click()
    await (await dialogPromise).accept()
    const deleteResponse = await deleteResponsePromise
    expect(deleteResponse.status()).toBe(204)
    deleted = true
    await expect(updatedProjectLink).toHaveCount(0)
  } finally {
    if (!deleted) await cleanupProject(request, projectName, projectId)
  }
})
