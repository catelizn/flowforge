import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from './app.module';
import { configureApp } from './app.setup';

describe('App (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    process.env.AI_BASE_URL = 'http://127.0.0.1:1/v1';

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    configureApp(app);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('/health (GET)', () => {
    return request(app.getHttpServer()).get('/health').expect(200);
  });

  it('registers a user and protects /workflows', async () => {
    const email = `e2e-${Date.now()}@flowforge.local`;

    const register = await request(app.getHttpServer())
      .post('/auth/register')
      .send({ email, password: 'supersecret123', name: 'E2E' })
      .expect(201);

    expect(register.body.access_token).toBeDefined();

    await request(app.getHttpServer()).get('/workflows').expect(401);

    const { access_token } = register.body;

    const created = await request(app.getHttpServer())
      .post('/workflows')
      .set('Authorization', `Bearer ${access_token}`)
      .send({ name: 'E2E workflow', definition: { nodes: [], edges: [] } })
      .expect(201);

    const list = await request(app.getHttpServer())
      .get('/workflows')
      .set('Authorization', `Bearer ${access_token}`)
      .expect(200);

    expect(list.body.meta.total).toBeGreaterThanOrEqual(1);

    await request(app.getHttpServer())
      .delete(`/workflows/${created.body.id}`)
      .set('Authorization', `Bearer ${access_token}`)
      .expect(200);
  });

  it('runs a workflow through the queue', async () => {
    const email = `e2e-exec-${Date.now()}@flowforge.local`;

    const register = await request(app.getHttpServer())
      .post('/auth/register')
      .send({ email, password: 'supersecret123' })
      .expect(201);

    const { access_token } = register.body;
    const auth = { Authorization: `Bearer ${access_token}` };

    const workflow = await request(app.getHttpServer())
      .post('/workflows')
      .set(auth)
      .send({
        name: 'Queue test',
        definition: {
          nodes: [
            { id: 'a', type: 'fetch' },
            { id: 'b', type: 'transform' },
            { id: 'c', type: 'send' },
          ],
        },
      })
      .expect(201);

    const execution = await request(app.getHttpServer())
      .post(`/workflows/${workflow.body.id}/executions`)
      .set(auth)
      .expect(201);

    const executionId = execution.body.id;
    let status = execution.body.status;
    let checkpoints: unknown[] = [];

    for (let i = 0; i < 30 && status !== 'completed'; i++) {
      await new Promise((resolve) => setTimeout(resolve, 250));

      const res = await request(app.getHttpServer())
        .get(`/executions/${executionId}`)
        .set(auth)
        .expect(200);

      status = res.body.status;
      checkpoints = res.body.checkpoint ?? [];
    }

    expect(status).toBe('completed');
    expect(checkpoints).toHaveLength(3);

    const restored = await request(app.getHttpServer())
      .post(`/executions/${executionId}/checkpoints/1/restore`)
      .set(auth)
      .expect(201);

    expect(restored.body.status).toBe('restored');
    expect(restored.body.checkpoint).toHaveLength(2);
  });

  it('degrades gracefully when the AI service is down', async () => {
    const email = `e2e-ai-${Date.now()}@flowforge.local`;

    const register = await request(app.getHttpServer())
      .post('/auth/register')
      .send({ email, password: 'supersecret123' })
      .expect(201);

    const auth = { Authorization: `Bearer ${register.body.access_token}` };

    await request(app.getHttpServer())
      .post('/ai/analyze')
      .set(auth)
      .send({ name: 'W', definition: { nodes: [] } })
      .expect(503);

    const health = await request(app.getHttpServer()).get('/health').expect(200);

    expect(health.body.ai).toBe('down');
  });
});
