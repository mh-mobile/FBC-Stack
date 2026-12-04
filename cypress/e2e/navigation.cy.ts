describe('Navigation', () => {
  it('should navigate to the top page', () => {
    cy.visit('http://localhost:3000/')
    cy.get('h2').contains('サービス')
    cy.get('nav').contains('FBC Stackについて')
    cy.get('nav').contains('ツール')
    cy.get('div').contains('利用規約')
    cy.get('div').contains('プライバシーポリシー')
  })

  it('should navigate to the fbc stack page', () => {
    cy.visit('http://localhost:3000/terms')
    cy.get('div').contains('利用規約')
  })

  it('should navigate to the fbc stack page', () => {
    cy.visit('http://localhost:3000/privacy')
    cy.get('div').contains('プライバシーポリシー')
  })

  it('should navigate to the fbc stack page', () => {
    cy.visit('http://localhost:3000/posts/fbc_stack')
    cy.get('div').contains('FBC Stack')
  })

  it('should navigate to the about page', () => {
    cy.visit('http://localhost:3000/')
    cy.get('a[href*="about"]').click()
    cy.url().should('include', '/about')
    cy.get('div').contains(
      'FBC Stackは、FBC(Fjord Boot Camp)の卒業生が作成したサービスの技術スタックデータベースです。',
    )
  })

  it('should navigate to the tools page', () => {
    cy.visit('http://localhost:3000/tools')
    cy.contains('みんなのツール')
    cy.get('input').type('acm')
    cy.contains('AWS Certificate Manager')
    cy.contains('Twitter API').should('not.exist')

    cy.get('input').clear()

    cy.get('input').type('twitter')
    cy.contains('Twitter API')
    cy.contains('AWS Certificate Manager').should('not.exist')
  })

  it('should navigate to the fjord choice page from top', () => {
    cy.visit('http://localhost:3000/')
    cy.get('input').type('Fjord Choice')
    cy.get('a[href*="posts/fjord_choice"]').click()
  })

  it('should filter services by selected tools', () => {
    cy.visit('http://localhost:3000/')
    cy.contains('件のサービス')
      .invoke('text')
      .then((before) => {
        cy.contains('button', 'Ruby on Rails').click()
        cy.contains('button', 'Ruby on Rails').should(
          'have.attr',
          'aria-pressed',
          'true',
        )
        cy.contains('件のサービス').invoke('text').should('not.eq', before)
        cy.get('a[href*="posts/okusuring"]').should('exist')
        cy.url().should('include', 'tools=ruby_on_rails')
        cy.contains('条件をクリア').click()
        cy.contains('件のサービス').invoke('text').should('eq', before)
      })
  })

  it('should restore filters from the URL', () => {
    cy.visit('http://localhost:3000/?tools=ruby_on_rails&year=2026')
    cy.contains('button', 'Ruby on Rails').should('have.attr', 'aria-pressed', 'true')
    cy.contains('button', '2026').should('have.attr', 'aria-pressed', 'true')
    cy.get('a[href*="posts/okusuring"]').should('exist')
  })

  it('should count services listing only Stimulus/Turbo as Hotwire', () => {
    cy.visit('http://localhost:3000/?tools=hotwire')
    cy.contains('button', 'Hotwire').should('have.attr', 'aria-pressed', 'true')
    // こえだよりは Stimulus のみを記載している
    cy.get('a[href*="posts/koedayori"]').should('exist')
  })

  it('should not serve unpublished post markdown', () => {
    cy.request('http://localhost:3000/posts/fbc_stack.md')
      .its('status')
      .should('equal', 200)
    // anopost は published: false
    cy.request({
      url: 'http://localhost:3000/posts/anopost.md',
      failOnStatusCode: false,
    })
      .its('status')
      .should('not.equal', 200)
  })
})

export {}
