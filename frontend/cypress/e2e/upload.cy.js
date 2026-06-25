describe('template spec', () => {
  it('passes', () => {
    cy.visit('https://example.cypress.io')
  })
})

describe('File Upload Flow', () => {
  const testEmail = `test${Date.now()}@example.com`;
  const testPassword = 'password123';

  beforeEach(() => {
    cy.visit('http://localhost:5173');

    cy.contains('Register').click();
    cy.get('input[type="email"]').clear().type(testEmail);
    cy.get('input[type="password"]').clear().type(testPassword);
    cy.contains('button', 'Register').click();

    // after registering, switch to login mode and log in
    cy.contains('Log in').click();
    cy.get('input[type="email"]').clear().type(testEmail);
    cy.get('input[type="password"]').clear().type(testPassword);
    cy.contains('button', 'Log in').click();

    cy.contains('My Files').should('exist');
  });

  it('uploads a valid file and shows it in the list', () => {
    cy.get('input[type="file"]').selectFile({
      contents: Cypress.Buffer.from('hello world'),
      fileName: 'test.txt',
      mimeType: 'text/plain',
    });
    cy.contains('button', 'Upload').click();
    cy.contains('test.txt').should('exist');
  });

  it('shows an error when uploading an invalid file type', () => {
    cy.get('input[type="file"]').selectFile({
      contents: Cypress.Buffer.from('fake zip content'),
      fileName: 'test.zip',
      mimeType: 'application/zip',
    });
    cy.contains('not allowed').should('exist');
  });
});