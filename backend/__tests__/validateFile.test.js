const { validateFile } = require('../utils/validateFile');

test('rejects disallowed file type', () => {
    const file = { mimetype: 'application/zip', size: 1000 };
    const result = validateFile(file);
    expect(result.valid).toBe(false);
});

test('accepts a valid file', () => {
    const file = { mimetype: 'text/plain', size: 1000 };
    const result = validateFile(file);
    expect(result.valid).toBe(true);
});

test('accepts a valid file size', () => {
    const file = { mimetype: 'text/plain', size: 5 * 1024 * 1024 };
    const result = validateFile(file);
    expect(result.valid).toBe(true);
});

test('rejects file exceeding size limit', () => {
    const file = { mimetype: 'text/plain', size: 6 * 1024 * 1024 };
    const result = validateFile(file);
    expect(result.valid).toBe(false);
});