require('dotenv').config();
const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const path = require('path');
const fs = require('fs');
const app = require('../app');

let mongoServer;
let authToken;

beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();
    await mongoose.connect(uri);

    // register and log in a test user, get a real token
    await request(app).post('/api/auth/register').send({
        email: 'test@example.com',
        password: 'password123',
    });

    const loginRes = await request(app).post('/api/auth/login').send({
        email: 'test@example.com',
        password: 'password123',
    });

    authToken = loginRes.body.token;
});

afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
});

describe('POST /api/files/upload', () => {
    const testFilePath = path.join(__dirname, 'test-fixture.txt');

    beforeAll(() => {
        fs.writeFileSync(testFilePath, 'sample content');
    });

    afterAll(() => {
        fs.unlinkSync(testFilePath);
    });

    test('uploads a valid file successfully', async () => {
        const res = await request(app)
            .post('/api/files/upload')
            .set('Authorization', `Bearer ${authToken}`)
            .attach('file', testFilePath);

        expect(res.status).toBe(201);
        expect(res.body.originalName).toBe('test-fixture.txt');
    });

});

describe('POST /api/files/upload - invalid type', () => {
    const badFilePath = path.join(__dirname, 'test-fixture.zip');

    beforeAll(() => {
        fs.writeFileSync(badFilePath, 'fake zip content');
    });

    afterAll(() => {
        fs.unlinkSync(badFilePath);
    });

    test('rejects an invalid file type', async () => {
        const res = await request(app)
            .post('/api/files/upload')
            .set('Authorization', `Bearer ${authToken}`)
            .attach('file', badFilePath);

        expect(res.status).toBe(400);
        expect(res.body.error).toMatch(/not allowed/);
    });
});