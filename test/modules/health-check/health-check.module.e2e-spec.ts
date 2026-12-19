import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { generateTestApp } from '../../utils/app.utils.js';

describe('HealthCheckController (e2e)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    app = await generateTestApp();
  });

  it('GET /api/public/health', () => {
    return request(app.getHttpServer())
      .get('/api/public/health')
      .expect(200)
      .expect('OK');
  });

  it('GET /api/public/health/memory', () => {
    return request(app.getHttpServer()).get('/api/public/health/memory').expect(200);
  });
});
