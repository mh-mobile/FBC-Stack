// MCP エンドポイント（2025 世代 Streamable HTTP）。応答は SSE なので data: 行の JSON を取り出す
const rpc = (method: string, params?: object) =>
  cy
    .request({
      method: 'POST',
      url: 'http://localhost:3000/api/mcp',
      headers: { Accept: 'application/json, text/event-stream' },
      body: { jsonrpc: '2.0', id: 1, method, params },
    })
    .then(
      ({ body }) => JSON.parse(String(body).match(/^data: (.*)$/m)![1]).result,
    )

const callTool = (name: string, args: object) =>
  rpc('tools/call', { name, arguments: args }).then((result) => ({
    isError: Boolean(result.isError),
    text: result.content[0].text as string,
  }))

describe('MCP', () => {
  it('lists the four tools', () => {
    rpc('tools/list').then(({ tools }) => {
      expect(tools.map((t: { name: string }) => t.name)).to.have.members([
        'search_services',
        'get_service',
        'list_technologies',
        'get_technology',
      ])
    })
  })

  it('counts services listing only Stimulus/Turbo as Hotwire', () => {
    callTool('search_services', { technologies: ['hotwire'], limit: 50 }).then(
      ({ isError, text }) => {
        expect(isError).to.equal(false)
        const ids = JSON.parse(text).services.map((s: { id: string }) => s.id)
        // こえだよりは Stimulus のみを記載している
        expect(ids).to.include('koedayori')
      },
    )
  })

  it('returns a published service with its page path', () => {
    callTool('get_service', { id: 'koedayori' }).then(({ isError, text }) => {
      expect(isError).to.equal(false)
      expect(JSON.parse(text).url).to.match(/\/posts\/koedayori$/)
    })
  })

  it('does not expose unpublished posts or arbitrary paths', () => {
    // anopost は published: false
    for (const id of ['anopost', '../package']) {
      // 例外による isError ではなく、公開一覧に無いことによる not found であること
      callTool('get_service', { id }).then(({ isError, text }) => {
        expect(isError).to.equal(true)
        expect(text).to.include('not found. Use search_services')
      })
    }
  })

  it('suggests candidates for a variant technology name', () => {
    callTool('get_technology', { name: 'Postgres' }).then(
      ({ isError, text }) => {
        expect(isError).to.equal(true)
        expect(text).to.include('PostgreSQL')
      },
    )
  })

  it('suggests the technology for a versioned name', () => {
    callTool('get_technology', { name: 'Rails 7' }).then(
      ({ isError, text }) => {
        expect(isError).to.equal(true)
        expect(text).to.include('Ruby on Rails')
      },
    )
  })

  it('rejects JSON-RPC batch requests', () => {
    cy.request({
      method: 'POST',
      url: 'http://localhost:3000/api/mcp',
      headers: { Accept: 'application/json, text/event-stream' },
      body: [
        { jsonrpc: '2.0', id: 1, method: 'tools/list' },
        { jsonrpc: '2.0', id: 2, method: 'tools/list' },
      ],
      failOnStatusCode: false,
    })
      .its('status')
      .should('equal', 400)
  })

  it('ranks technologies for a year', () => {
    callTool('list_technologies', { limit: 1 }).then(({ text }) => {
      const allTime = JSON.parse(text)
      callTool('list_technologies', { year: 2024, limit: 5, offset: 1 }).then(
        ({ text }) => {
          const result = JSON.parse(text)
          expect(result.year).to.equal(2024)
          // 年で絞り込まれていれば、分母は全期間より小さい
          expect(result.totalServices)
            .to.be.greaterThan(0)
            .and.lessThan(allTime.totalServices)
          expect(result.technologies).to.have.length(5)
          for (const { serviceCount } of result.technologies) {
            expect(serviceCount).to.be.at.most(result.totalServices)
          }
          expect(result.technologies[0].rate).to.equal(
            Math.round(
              (result.technologies[0].serviceCount / result.totalServices) *
                100,
            ),
          )
        },
      )
    })
  })
})

export {}
