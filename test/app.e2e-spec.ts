import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { ResponseInterceptor } from '../src/common/interceptors/response.interceptor';
import { AllExceptionsFilter } from '../src/common/filters/http-exception.filter';

describe('GymOS Multi-Tenant API Integration Tests (e2e)', () => {
  let app: INestApplication;
  let gymAToken: string;
  let gymAId: string;
  let gymBToken: string;
  let gymBId: string;
  let gymARefreshToken: string;
  let gymAMemberId: string;

  const ts = Date.now();

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api/v1');
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    app.useGlobalInterceptors(new ResponseInterceptor());
    app.useGlobalFilters(new AllExceptionsFilter());
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('1. Registers Gym A and Gym B owners (Onboarding Step 1)', async () => {
    const resA = await request(app.getHttpServer())
      .post('/api/v1/auth/register-owner')
      .send({
        gymName: `Alpha Gym ${ts}`,
        ownerName: 'Alpha Owner',
        phone: `91000${String(ts).slice(-5)}`,
        email: `alpha_${ts}@gymos.in`,
        password: 'Password123!',
      })
      .expect(201);

    gymAToken = resA.body.data.accessToken;
    gymARefreshToken = resA.body.data.refreshToken;
    gymAId = resA.body.data.user.gyms[0].gymId;
    expect(gymAId).toBeDefined();

    const resB = await request(app.getHttpServer())
      .post('/api/v1/auth/register-owner')
      .send({
        gymName: `Beta Gym ${ts}`,
        ownerName: 'Beta Owner',
        phone: `92000${String(ts).slice(-5)}`,
        email: `beta_${ts}@gymos.in`,
        password: 'Password123!',
      })
      .expect(201);

    gymBToken = resB.body.data.accessToken;
    gymBId = resB.body.data.user.gyms[0].gymId;
    expect(gymBId).toBeDefined();
    expect(gymAId).not.toEqual(gymBId);
  });

  it('2. Enforces strict tenant isolation (User A cannot access Gym B)', async () => {
    await request(app.getHttpServer())
      .get('/api/v1/members')
      .set('Authorization', `Bearer ${gymAToken}`)
      .set('x-gym-id', gymBId)
      .expect(403);

    await request(app.getHttpServer())
      .get('/api/v1/reports/dashboard/today')
      .set('Authorization', `Bearer ${gymBToken}`)
      .set('x-gym-id', gymAId)
      .expect(403);
  });

  it('3. Refresh token rotation and reuse detection', async () => {
    const refreshRes = await request(app.getHttpServer())
      .post('/api/v1/auth/refresh')
      .send({ refreshToken: gymARefreshToken })
      .expect(201);

    const newRefresh = refreshRes.body.data.refreshToken;
    expect(newRefresh).toBeDefined();
    expect(newRefresh).not.toEqual(gymARefreshToken);

    // Reusing old refresh token must fail with 401
    await request(app.getHttpServer())
      .post('/api/v1/auth/refresh')
      .send({ refreshToken: gymARefreshToken })
      .expect(401);

    gymAToken = refreshRes.body.data.accessToken;
    gymARefreshToken = newRefresh;
  });

  it('4. Creates member in Gym A and verifies idempotent payment + GST invoice', async () => {
    const plansRes = await request(app.getHttpServer())
      .get('/api/v1/plans')
      .set('Authorization', `Bearer ${gymAToken}`)
      .set('x-gym-id', gymAId)
      .expect(200);

    const monthlyPlan = plansRes.body.data[0];
    expect(monthlyPlan).toBeDefined();

    const memberRes = await request(app.getHttpServer())
      .post('/api/v1/members')
      .set('Authorization', `Bearer ${gymAToken}`)
      .set('x-gym-id', gymAId)
      .send({
        name: 'Rahul Verma',
        phone: `93000${String(ts).slice(-5)}`,
        planId: monthlyPlan.id,
        paymentMethod: 'UPI',
        amountPaid: 1500,
      })
      .expect(201);

    gymAMemberId = memberRes.body.data.id;
    expect(gymAMemberId).toBeDefined();

    const idempKey = `idem-${ts}`;
    const pay1 = await request(app.getHttpServer())
      .post('/api/v1/payments')
      .set('Authorization', `Bearer ${gymAToken}`)
      .set('x-gym-id', gymAId)
      .send({
        memberId: gymAMemberId,
        amount: 1000,
        method: 'CASH',
        idempotencyKey: idempKey,
      })
      .expect(201);

    const pay2 = await request(app.getHttpServer())
      .post('/api/v1/payments')
      .set('Authorization', `Bearer ${gymAToken}`)
      .set('x-gym-id', gymAId)
      .send({
        memberId: gymAMemberId,
        amount: 1000,
        method: 'CASH',
        idempotencyKey: idempKey,
      })
      .expect(201);

    expect(pay1.body.data.id).toEqual(pay2.body.data.id);
    expect(pay1.body.data.invoice.invoiceNumber).toBeDefined();
  });

  it('5. Rotating 30s QR generation and cross-gym QR rejection', async () => {
    const qrRes = await request(app.getHttpServer())
      .get('/api/v1/attendance/qr')
      .set('Authorization', `Bearer ${gymAToken}`)
      .set('x-gym-id', gymAId)
      .expect(200);

    const qrToken = qrRes.body.data.qrToken;
    expect(qrToken).toBeDefined();

    // Gym B user trying to check in with Gym A's QR must be rejected
    await request(app.getHttpServer())
      .post('/api/v1/attendance/qr-checkin')
      .set('Authorization', `Bearer ${gymBToken}`)
      .set('x-gym-id', gymBId)
      .send({ qrToken })
      .expect(403);
  });
});
