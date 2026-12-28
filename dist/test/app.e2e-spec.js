"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const common_1 = require("@nestjs/common");
const supertest_1 = __importDefault(require("supertest"));
const app_module_1 = require("../src/app.module");
const response_interceptor_1 = require("../src/common/interceptors/response.interceptor");
const http_exception_filter_1 = require("../src/common/filters/http-exception.filter");
describe('GymOS Multi-Tenant API Integration Tests (e2e)', () => {
    let app;
    let gymAToken;
    let gymAId;
    let gymBToken;
    let gymBId;
    let gymARefreshToken;
    let gymAMemberId;
    const ts = Date.now();
    beforeAll(async () => {
        const moduleFixture = await testing_1.Test.createTestingModule({
            imports: [app_module_1.AppModule],
        }).compile();
        app = moduleFixture.createNestApplication();
        app.setGlobalPrefix('api/v1');
        app.useGlobalPipes(new common_1.ValidationPipe({ whitelist: true, transform: true }));
        app.useGlobalInterceptors(new response_interceptor_1.ResponseInterceptor());
        app.useGlobalFilters(new http_exception_filter_1.AllExceptionsFilter());
        await app.init();
    });
    afterAll(async () => {
        await app.close();
    });
    it('1. Registers Gym A and Gym B owners (Onboarding Step 1)', async () => {
        const resA = await (0, supertest_1.default)(app.getHttpServer())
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
        const resB = await (0, supertest_1.default)(app.getHttpServer())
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
        await (0, supertest_1.default)(app.getHttpServer())
            .get('/api/v1/members')
            .set('Authorization', `Bearer ${gymAToken}`)
            .set('x-gym-id', gymBId)
            .expect(403);
        await (0, supertest_1.default)(app.getHttpServer())
            .get('/api/v1/reports/dashboard/today')
            .set('Authorization', `Bearer ${gymBToken}`)
            .set('x-gym-id', gymAId)
            .expect(403);
    });
    it('3. Refresh token rotation and reuse detection', async () => {
        const refreshRes = await (0, supertest_1.default)(app.getHttpServer())
            .post('/api/v1/auth/refresh')
            .send({ refreshToken: gymARefreshToken })
            .expect(201);
        const newRefresh = refreshRes.body.data.refreshToken;
        expect(newRefresh).toBeDefined();
        expect(newRefresh).not.toEqual(gymARefreshToken);
        await (0, supertest_1.default)(app.getHttpServer())
            .post('/api/v1/auth/refresh')
            .send({ refreshToken: gymARefreshToken })
            .expect(401);
        gymAToken = refreshRes.body.data.accessToken;
        gymARefreshToken = newRefresh;
    });
    it('4. Creates member in Gym A and verifies idempotent payment + GST invoice', async () => {
        const plansRes = await (0, supertest_1.default)(app.getHttpServer())
            .get('/api/v1/plans')
            .set('Authorization', `Bearer ${gymAToken}`)
            .set('x-gym-id', gymAId)
            .expect(200);
        const monthlyPlan = plansRes.body.data[0];
        expect(monthlyPlan).toBeDefined();
        const memberRes = await (0, supertest_1.default)(app.getHttpServer())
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
        const pay1 = await (0, supertest_1.default)(app.getHttpServer())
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
        const pay2 = await (0, supertest_1.default)(app.getHttpServer())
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
        const qrRes = await (0, supertest_1.default)(app.getHttpServer())
            .get('/api/v1/attendance/qr')
            .set('Authorization', `Bearer ${gymAToken}`)
            .set('x-gym-id', gymAId)
            .expect(200);
        const qrToken = qrRes.body.data.qrToken;
        expect(qrToken).toBeDefined();
        await (0, supertest_1.default)(app.getHttpServer())
            .post('/api/v1/attendance/qr-checkin')
            .set('Authorization', `Bearer ${gymBToken}`)
            .set('x-gym-id', gymBId)
            .send({ qrToken })
            .expect(403);
    });
});
//# sourceMappingURL=app.e2e-spec.js.map