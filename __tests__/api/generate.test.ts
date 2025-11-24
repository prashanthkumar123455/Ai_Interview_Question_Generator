import { createMocks } from 'node-mocks-http';

// Mock the Google Generative AI
jest.mock('@google/generative-ai', () => ({
    GoogleGenerativeAI: jest.fn().mockImplementation(() => ({
        getGenerativeModel: jest.fn().mockReturnValue({
            generateContent: jest.fn().mockResolvedValue({
                response: {
                    text: jest.fn().mockReturnValue('1. What is React?\n2. Explain hooks.'),
                },
            }),
        }),
    })),
}));

describe('/api/generate', () => {
    const OLD_ENV = process.env;

    beforeEach(() => {
        jest.resetModules(); // Most important - it clears the cache
        process.env = { ...OLD_ENV, GEMINI_API_KEY: 'test-api-key' };
    });

    afterAll(() => {
        process.env = OLD_ENV;
    });

    test('returns generated questions on POST', async () => {
        const { default: handler } = await import('@/pages/api/generate');
        const { req, res } = createMocks({
            method: 'POST',
            headers: {
                'content-type': 'application/json',
            },
            connection: {
                remoteAddress: '127.0.0.1',
            },
            body: {
                prompt: 'Generate questions',
                jobRole: 'Developer',
                domain: 'Web',
                difficulty: 'Intermediate', // Changed to match valid values
                questionType: 'Theory',
                subject: 'React',
            },
        });

        await handler(req, res);

        expect(res._getStatusCode()).toBe(200);
        expect(res._getData()).toContain('1. What is React?');
    });

    test('returns 400 for non-POST requests', async () => {
        const { default: handler } = await import('@/pages/api/generate');
        const { req, res } = createMocks({
            method: 'GET',
            headers: {
                'content-type': 'application/json',
            },
        });

        await handler(req, res);

        expect(res._getStatusCode()).toBe(400);
    });
});
