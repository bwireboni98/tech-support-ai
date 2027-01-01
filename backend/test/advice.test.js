import assert from 'node:assert/strict';
import http from 'node:http';
import { describe, it } from 'node:test';
import app from '../src/app.js';
import { closePool } from '../src/config/db.js';
import { createAdviceController } from '../src/controllers/adviceController.js';
import { buildTechAdvisorPrompt } from '../src/prompts/techAdvisorPrompt.js';
import { formatMessagesForGemini, generateTechAdvice } from '../src/services/geminiService.js';

function createMockRes() {
  return {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    }
  };
}

describe('Tech Advisor Prompt & Gemini Service', () => {
  it('builds a specialized prompt including structured context when provided', () => {
    const prompt = buildTechAdvisorPrompt({
      device_category: 'laptop',
      work_type: 'software development',
      budget: 1500000,
      currency: 'TZS',
      region: 'Tanzania'
    });

    assert.match(prompt, /Tech Support AI/);
    assert.match(prompt, /Device category: laptop/);
    assert.match(prompt, /Budget: 1500000 TZS/);
    assert.match(prompt, /Region\/location: Tanzania/);
  });

  it('maps stored messages into Gemini contents format', () => {
    const formatted = formatMessagesForGemini([
      { role: 'user', message: 'Best laptop for coding?' },
      { role: 'assistant', message: 'Consider 16GB RAM and SSD.' }
    ]);

    assert.deepEqual(formatted, [
      { role: 'user', parts: [{ text: 'Best laptop for coding?' }] },
      { role: 'model', parts: [{ text: 'Consider 16GB RAM and SSD.' }] }
    ]);
  });

  it('generates tech advice using injected Gemini client', async () => {
    const mockClient = {
      models: {
        async generateContent({ model, contents, config }) {
          assert.equal(model, 'gemini-2.5-flash');
          assert.equal(contents.length, 1);
          assert.ok(config.systemInstruction.includes('Tech Support AI'));
          return { text: '  Recommended: ThinkPad T14 with 16GB RAM.  ' };
        }
      }
    };

    const answer = await generateTechAdvice({
      messages: [{ role: 'user', message: 'Need a laptop for CS university' }],
      client: mockClient,
      model: 'gemini-2.5-flash'
    });

    assert.equal(answer, 'Recommended: ThinkPad T14 with 16GB RAM.');
  });

  it('throws 502 HttpError when Gemini returns empty response', async () => {
    const mockClient = {
      models: {
        async generateContent() {
          return { text: '   ' };
        }
      }
    };

    await assert.rejects(
      () =>
        generateTechAdvice({
          messages: [{ role: 'user', message: 'Hello' }],
          client: mockClient
        }),
      (err) => err.statusCode === 502
    );
  });
});

describe('Advice Controller (ask & history)', () => {
  it('creates a new conversation, saves both messages, and returns advice', async () => {
    const saved = [];
    const controller = createAdviceController({
      createConversation: async (question) => ({
        id: 1,
        uuid: '550e8400-e29b-41d4-a716-446655440000',
        title: question
      }),
      saveMessage: async (entry) => {
        saved.push(entry);
        return entry;
      },
      getRecentMessages: async () => saved.map(({ role, message }) => ({ role, message })),
      generateTechAdvice: async ({ messages }) => {
        assert.equal(messages.length, 1);
        return 'Look for at least 16GB RAM and 512GB NVMe SSD.';
      }
    });

    const req = {
      validatedBody: {
        question: 'Which laptop is best for coding on a budget?',
        context: { work_type: 'coding', budget: 700, currency: 'USD' }
      }
    };
    const res = createMockRes();
    let capturedError = null;

    await controller.ask(req, res, (err) => {
      capturedError = err;
    });

    assert.equal(capturedError, null);
    assert.equal(res.statusCode, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.conversation_uuid, '550e8400-e29b-41d4-a716-446655440000');
    assert.equal(saved.length, 2);
    assert.equal(saved[0].role, 'user');
    assert.equal(saved[1].role, 'assistant');
  });

  it('returns 404 when requesting history for an unknown UUID', async () => {
    const controller = createAdviceController({
      findConversationByUuid: async () => null
    });

    const req = { validatedParams: { uuid: '550e8400-e29b-41d4-a716-446655440000' } };
    const res = createMockRes();
    let capturedError = null;

    await controller.history(req, res, (err) => {
      capturedError = err;
    });

    assert.equal(capturedError.statusCode, 404);
  });
});

describe('HTTP Routes Integration Smoke Test', () => {
  it('returns 200 OK on GET /api/health and 400 on invalid POST /api/advice/ask', async () => {
    const server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, resolve));
    const { port } = server.address();
    const baseUrl = `http://127.0.0.1:${port}`;

    try {
      const healthRes = await fetch(`${baseUrl}/api/health`);
      const healthJson = await healthRes.json();
      assert.equal(healthRes.status, 200);
      assert.equal(healthJson.service, 'tech-support-ai-backend');
      assert.equal(healthJson.ai.provider, 'google-gemini');

      const badAskRes = await fetch(`${baseUrl}/api/advice/ask`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: 'a' })
      });
      const badAskJson = await badAskRes.json();
      assert.equal(badAskRes.status, 400);
      assert.equal(badAskJson.success, false);

      const badHistoryRes = await fetch(`${baseUrl}/api/advice/history/not-a-uuid`);
      assert.equal(badHistoryRes.status, 400);
    } finally {
      await new Promise((resolve) => server.close(resolve));
      await closePool();
    }
  });
});
