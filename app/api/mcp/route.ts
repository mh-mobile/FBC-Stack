import { createMcpHandler } from 'mcp-handler'
import { z } from 'zod'
import {
  getFilteredPostsData,
  getPostToolIDs,
  getSortedPostsData,
} from '../../lib/posts'
import { getAllToolsData } from '../../lib/tools'
import { getToolUsageCounts } from '../../lib/stats'
import {
  getCoUsedTools,
  getRelatedPosts,
  getToolYearlyAdoption,
} from '../../lib/related'
import { excerpt } from '../../lib/summary'
import { SITE_URL } from '../../lib/site'
import type { PostData } from '../../../types/postData'
import type { ToolData } from '../../../types/toolData'

// 公開・認証なし・読み取り専用の MCP エンドポイント（レート制限は Vercel Firewall 側で行う）
export const maxDuration = 10

// ツール詳細ページと同じく、採用が少ないツールでは年別推移・併用ツールを出さない
const MIN_SAMPLE = 3
const SUMMARY_MAX = 200

const serviceUrl = (id: string) => `${SITE_URL}/posts/${id}`
const technologyUrl = (id: string) => `${SITE_URL}/tools/${id}`

const ok = (data: unknown) => ({
  content: [{ type: 'text' as const, text: JSON.stringify(data) }],
})
const fail = (message: string) => ({
  isError: true,
  content: [{ type: 'text' as const, text: message }],
})

const normalize = (s: string) => s.toLowerCase().replace(/[\s._\-/()]+/g, '')
const namesOf = (t: ToolData) => [t.toolID, t.toolName, ...(t.alias ?? [])]

// 表記ゆれ（大小・空白・記号）を吸収して技術を引く。見つからなければ候補つきのエラー文を返す
function resolveTechnology(name: string): ToolData | string {
  const tools = getAllToolsData()
  const key = normalize(name)
  const hit =
    key && tools.find((t) => namesOf(t).some((n) => normalize(n) === key))
  if (hit) return hit

  const counts = getToolUsageCounts()
  const candidates = tools
    // "Next" → Next.js のような前方一致に加え、"Rails 7" → Rails のようにバージョン付きの名前も拾う（短すぎる名前は誤爆するので除く）
    .filter(
      (t) =>
        key &&
        namesOf(t).some((n) => {
          const name = normalize(n)
          return name.includes(key) || (name.length >= 3 && key.includes(name))
        }),
    )
    .sort((a, b) => (counts[b.toolID] || 0) - (counts[a.toolID] || 0))
    .slice(0, 5)
    .map((t) => t.toolName)
  return candidates.length > 0
    ? `Technology "${name}" not found. Did you mean: ${candidates.join(', ')}?`
    : `No technology matching "${name}" is registered in FBC Stack. Use list_technologies to see registered names.`
}

function technologyNames(post: PostData): string[] {
  const nameByID = new Map(getAllToolsData().map((t) => [t.toolID, t.toolName]))
  return Array.from(getPostToolIDs(post)).map((id) => nameByID.get(id) ?? id)
}

const year = z.coerce.number().int().min(2000).max(2100)

const mcpHandler = createMcpHandler(
  (server) => {
    server.registerTool(
      'search_services',
      {
        title: 'Search services',
        description:
          'Search web services built by Fjord Boot Camp (FBC) graduates (content is mostly Japanese). No arguments = newest first. ' +
          '`technologies`: AND filter by technology name/alias (e.g. "Rails", "Next.js"); Hotwire also matches services that list only Turbo/Stimulus. ' +
          '`year`: year the service was registered. `query`: keywords matched in title, author, technology names and description; spaces = AND. ' +
          'Prefer `technologies` over `query` for technology filtering. To list every service using one technology, get_technology does it in one call.',
        inputSchema: z.object({
          query: z.string().max(100).nullish(),
          technologies: z.array(z.string().min(1).max(50)).max(10).nullish(),
          year: year.nullish(),
          limit: z.coerce.number().int().min(1).max(50).default(20),
          offset: z.coerce.number().int().min(0).max(1000).default(0),
        }),
        annotations: { readOnlyHint: true, openWorldHint: false },
      },
      async ({ query, technologies, year, limit, offset }) => {
        let posts = getSortedPostsData()

        if (technologies?.length) {
          const resolved = technologies.map(resolveTechnology)
          const error = resolved.find((r): r is string => typeof r === 'string')
          if (error) return fail(error)
          const ids = (resolved as ToolData[]).map((t) => t.toolID)
          posts = posts.filter((post) => {
            const postIDs = getPostToolIDs(post)
            return ids.every((id) => postIDs.has(id))
          })
        }
        if (year)
          posts = posts.filter(({ date }) => date.startsWith(String(year)))
        const terms = (query ?? '').toLowerCase().split(/\s+/).filter(Boolean)
        if (terms.length > 0) {
          posts = posts.filter((post) => {
            const stackNames = post.stack.flatMap(({ detail }) =>
              detail.map(({ name }) => name),
            )
            const text = [
              post.title,
              post.author,
              ...stackNames,
              post.markdownContent,
            ]
              .join('\n')
              .toLowerCase()
            return terms.every((term) => text.includes(term))
          })
        }

        return ok({
          total: posts.length,
          offset,
          services: posts.slice(offset, offset + limit).map((post) => ({
            id: post.id,
            title: post.title,
            author: post.author,
            date: post.date,
            url: serviceUrl(post.id),
            summary: excerpt(post.markdownContent ?? '').slice(0, SUMMARY_MAX),
            technologies: technologyNames(post),
          })),
        })
      },
    )

    server.registerTool(
      'get_service',
      {
        title: 'Get service',
        description:
          'One service by id (from search_services) or exact title: tech stack by category with versions, GitHub repositories, website, blog, description, and similar services.',
        inputSchema: z.object({ id: z.string().min(1).max(100) }),
        annotations: { readOnlyHint: true, openWorldHint: false },
      },
      async ({ id }) => {
        // 公開中の一覧からだけ引く（getPostData(id) は未公開記事やパス区切り入りの id も読めてしまう）
        const post = getSortedPostsData().find(
          (p) => p.id === id || p.title === id,
        )
        if (!post)
          return fail(
            `Service "${id}" not found. Use search_services to find the id.`,
          )

        return ok({
          id: post.id,
          title: post.title,
          author: post.author,
          date: post.date,
          url: serviceUrl(post.id),
          website: post.website,
          blog: post.blog,
          repositories: (post.code ?? []).map(
            ({ repository, description }) => ({
              url: repository,
              description,
            }),
          ),
          stack: post.stack.map(({ name, detail }) => ({
            category: name,
            technologies: detail.map(({ name, version }) => ({
              name,
              version,
              id: post.toolPathInfo?.[name],
            })),
          })),
          description: post.markdownContent,
          similarServices: getRelatedPosts(post.id, 3).map((p) => ({
            id: p.id,
            title: p.title,
            url: serviceUrl(p.id),
          })),
        })
      },
    )

    server.registerTool(
      'list_technologies',
      {
        title: 'List technologies',
        description:
          'Technologies ranked by the number of FBC graduate services using them, all-time or for one registration `year` ' +
          '(serviceCount, rate = % of that period\'s services, totalServices). Use for questions like "most used in 2024" and to find exact technology names. ' +
          '`query` filters by name/alias substring.',
        inputSchema: z.object({
          year: year.nullish(),
          query: z.string().max(50).nullish(),
          limit: z.coerce.number().int().min(1).max(100).default(30),
          offset: z.coerce.number().int().min(0).max(1000).default(0),
        }),
        annotations: { readOnlyHint: true, openWorldHint: false },
      },
      async ({ year, query, limit, offset }) => {
        const posts = getSortedPostsData().filter(
          ({ date }) => !year || date.startsWith(String(year)),
        )
        const counts = getToolUsageCounts(posts)
        const key = normalize(query ?? '')

        const technologies = getAllToolsData()
          .filter(({ toolID }) => counts[toolID] > 0)
          .filter(
            (t) => !key || namesOf(t).some((n) => normalize(n).includes(key)),
          )
          .map((t) => ({
            id: t.toolID,
            name: t.toolName,
            aliases: t.alias ?? [],
            serviceCount: counts[t.toolID],
            rate: Math.round((counts[t.toolID] / posts.length) * 100),
            url: technologyUrl(t.toolID),
          }))
          .sort(
            (a, b) =>
              b.serviceCount - a.serviceCount || a.name.localeCompare(b.name),
          )

        return ok({
          year: year ?? null,
          totalServices: posts.length,
          total: technologies.length,
          offset,
          technologies: technologies.slice(offset, offset + limit),
        })
      },
    )

    server.registerTool(
      'get_technology',
      {
        title: 'Get technology',
        description:
          'One technology by name, alias or id: number of services using it, adoption by year, technologies most often used with it, and every service using it. ' +
          'Hotwire counts services that list only Turbo/Stimulus. Yearly adoption and co-used technologies are omitted when fewer than 3 services use it.',
        inputSchema: z.object({ name: z.string().min(1).max(50) }),
        annotations: { readOnlyHint: true, openWorldHint: false },
      },
      async ({ name }) => {
        const tool = resolveTechnology(name)
        if (typeof tool === 'string') return fail(tool)

        const posts = getFilteredPostsData(tool)
        return ok({
          id: tool.toolID,
          name: tool.toolName,
          aliases: tool.alias ?? [],
          officialUrl: tool.url,
          url: technologyUrl(tool.toolID),
          serviceCount: posts.length,
          ...(posts.length >= MIN_SAMPLE
            ? {
                yearlyAdoption: getToolYearlyAdoption(tool),
                coUsedTechnologies: getCoUsedTools(tool).map(
                  ({ toolID, toolName, count, rate }) => ({
                    id: toolID,
                    name: toolName,
                    count,
                    rate,
                  }),
                ),
              }
            : {}),
          services: posts.map((p) => ({
            id: p.id,
            title: p.title,
            date: p.date,
            url: serviceUrl(p.id),
          })),
        })
      },
    )
  },
  {
    serverInfo: { name: 'fbc-stack', version: '1.0.0' },
    instructions:
      'FBC Stack: tech stacks of web services built by Fjord Boot Camp graduates. ' +
      'Use search_services / get_service for services, list_technologies / get_technology for technologies and adoption statistics.',
    capabilities: { tools: { listChanged: false } },
    // ツール一覧は固定なので、関数を開いたままにする subscriptions/listen は受け付けない
    maxSubscriptions: 0,
  },
)

// JSON-RPC バッチは1リクエストに最大100件の呼び出しを詰められ、Firewall のリクエスト数制限をすり抜けるので受け付けない
// （2025-06-18 以降のクライアントはバッチを送らない）
async function handler(request: Request) {
  if (
    request.method === 'POST' &&
    (await request.clone().text()).trimStart().startsWith('[')
  ) {
    return Response.json(
      {
        jsonrpc: '2.0',
        id: null,
        error: { code: -32600, message: 'Batch requests are not supported' },
      },
      { status: 400 },
    )
  }
  return mcpHandler(request)
}

export { handler as GET, handler as POST }
