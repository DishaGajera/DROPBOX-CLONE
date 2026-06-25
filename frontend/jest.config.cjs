module.exports = {
    testEnvironment: 'jsdom',
    setupFilesAfterEach: [],
    setupFilesAfterEnv: ['@testing-library/jest-dom'],
    moduleNameMapper: {
        '\\.(css|less|scss)$': 'identity-obj-proxy',
    },
};