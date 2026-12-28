"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReportsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
let ReportsService = class ReportsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    getTodayIst() {
        return new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
    }
    async getTodayDashboard(gymId, userId) {
        const now = new Date();
        const startOfToday = new Date(now);
        startOfToday.setHours(0, 0, 0, 0);
        const endOfToday = new Date(now);
        endOfToday.setHours(23, 59, 59, 999);
        const sevenDaysLater = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
        const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        const todayIst = this.getTodayIst();
        const [todayPaymentsAgg, duesAgg, todayCheckInsCount, newEnquiriesCount, todayTrialsCount, renewalsDueCount, atRiskCount, dailyFollowUps, recentTransactions, recentCheckIns, upcomingTrials, notifications,] = await Promise.all([
            this.prisma.payment.aggregate({
                where: { gymId, status: 'COMPLETED', paidAt: { gte: startOfToday, lte: endOfToday } },
                _sum: { amount: true },
            }),
            this.prisma.member.aggregate({
                where: { gymId, AND: [{ OR: [{ deletedAt: null }, { deletedAt: { isSet: false } }] }] },
                _sum: { outstandingDues: true },
            }),
            this.prisma.attendance.count({
                where: { gymId, checkInDate: todayIst },
            }),
            this.prisma.enquiry.count({
                where: { gymId, AND: [{ OR: [{ deletedAt: null }, { deletedAt: { isSet: false } }] }], createdAt: { gte: startOfToday, lte: endOfToday } },
            }),
            this.prisma.trialBooking.count({
                where: { gymId, bookingDate: todayIst, status: { in: ['BOOKED', 'CONFIRMED', 'ATTENDED'] } },
            }),
            this.prisma.member.count({
                where: { gymId, AND: [{ OR: [{ deletedAt: null }, { deletedAt: { isSet: false } }] }], currentPlanEnd: { gte: now, lte: sevenDaysLater } },
            }),
            this.prisma.member.count({
                where: {
                    gymId,
                    AND: [{ OR: [{ deletedAt: null }, { deletedAt: { isSet: false } }] }],
                    status: 'ACTIVE',
                    OR: [
                        { lastCheckInAt: { lt: sevenDaysAgo } },
                        { lastCheckInAt: null, joinDate: { lt: sevenDaysAgo } },
                    ],
                },
            }),
            this.prisma.enquiry.findMany({
                where: {
                    gymId,
                    AND: [{ OR: [{ deletedAt: null }, { deletedAt: { isSet: false } }] }],
                    stage: { notIn: ['CONVERTED', 'LOST'] },
                    OR: [{ nextFollowUpAt: { lte: endOfToday } }, { nextFollowUpAt: null }],
                },
                orderBy: [{ score: 'desc' }, { nextFollowUpAt: 'asc' }],
                take: 10,
            }),
            this.prisma.payment.findMany({
                where: { gymId, status: 'COMPLETED' },
                include: { member: { select: { name: true, memberCode: true } } },
                orderBy: { paidAt: 'desc' },
                take: 10,
            }),
            this.prisma.attendance.findMany({
                where: { gymId, checkInDate: todayIst },
                include: { member: { select: { name: true, memberCode: true } } },
                orderBy: { checkInAt: 'desc' },
                take: 10,
            }),
            this.prisma.trialBooking.findMany({
                where: { gymId, bookingDate: { gte: todayIst }, status: { in: ['BOOKED', 'CONFIRMED'] } },
                include: { slot: true },
                orderBy: { bookingDate: 'asc' },
                take: 10,
            }),
            this.prisma.notification.findMany({
                where: { userId, readAt: null },
                orderBy: { createdAt: 'desc' },
                take: 10,
            }),
        ]);
        return {
            metrics: {
                todayCollection: todayPaymentsAgg._sum.amount ?? 0,
                outstandingDues: duesAgg._sum.outstandingDues ?? 0,
                checkIns: todayCheckInsCount,
                newEnquiries: newEnquiriesCount,
                todayTrials: todayTrialsCount,
                renewalsDueIn7Days: renewalsDueCount,
                atRiskMembers: atRiskCount,
            },
            dailyFollowUpList: dailyFollowUps,
            recentTransactions,
            recentCheckIns,
            upcomingTrials,
            notifications,
        };
    }
    async getAnalytics(gymId, days = 30) {
        const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
        const [collectionsAgg, duesAgg, paymentMethods, totalMembers, activeMembers, expiredMembers, totalEnquiries, convertedEnquiries, totalTrials, attendedTrials, attendanceCount, subscriptionsSold,] = await Promise.all([
            this.prisma.payment.aggregate({
                where: { gymId, status: 'COMPLETED', paidAt: { gte: since } },
                _sum: { amount: true },
                _count: true,
            }),
            this.prisma.member.aggregate({
                where: { gymId, AND: [{ OR: [{ deletedAt: null }, { deletedAt: { isSet: false } }] }] },
                _sum: { outstandingDues: true },
            }),
            this.prisma.payment.groupBy({
                by: ['method'],
                where: { gymId, status: 'COMPLETED', paidAt: { gte: since } },
                _sum: { amount: true },
                _count: true,
            }),
            this.prisma.member.count({ where: { gymId, AND: [{ OR: [{ deletedAt: null }, { deletedAt: { isSet: false } }] }] } }),
            this.prisma.member.count({ where: { gymId, AND: [{ OR: [{ deletedAt: null }, { deletedAt: { isSet: false } }] }], status: 'ACTIVE' } }),
            this.prisma.member.count({ where: { gymId, AND: [{ OR: [{ deletedAt: null }, { deletedAt: { isSet: false } }] }], status: 'EXPIRED' } }),
            this.prisma.enquiry.count({ where: { gymId, AND: [{ OR: [{ deletedAt: null }, { deletedAt: { isSet: false } }] }], createdAt: { gte: since } } }),
            this.prisma.enquiry.count({
                where: { gymId, AND: [{ OR: [{ deletedAt: null }, { deletedAt: { isSet: false } }] }], stage: 'CONVERTED', createdAt: { gte: since } },
            }),
            this.prisma.trialBooking.count({ where: { gymId, createdAt: { gte: since } } }),
            this.prisma.trialBooking.count({
                where: { gymId, status: { in: ['ATTENDED', 'CONVERTED'] }, createdAt: { gte: since } },
            }),
            this.prisma.attendance.count({ where: { gymId, checkInAt: { gte: since } } }),
            this.prisma.subscription.count({ where: { gymId, createdAt: { gte: since } } }),
        ]);
        const renewalRate = activeMembers + expiredMembers > 0
            ? Number(((activeMembers / (activeMembers + expiredMembers)) * 100).toFixed(1))
            : 0;
        const trialShowUpRate = totalTrials > 0 ? Number(((attendedTrials / totalTrials) * 100).toFixed(1)) : 0;
        const leadConversionRate = totalEnquiries > 0 ? Number(((convertedEnquiries / totalEnquiries) * 100).toFixed(1)) : 0;
        return {
            periodDays: days,
            collections: collectionsAgg._sum.amount ?? 0,
            paymentCount: collectionsAgg._count,
            outstandingDues: duesAgg._sum.outstandingDues ?? 0,
            membershipSales: subscriptionsSold,
            totalMembers,
            activeMembers,
            renewalRate,
            trialShowUpRate,
            leadConversionRate,
            attendanceCount,
            paymentMethods: paymentMethods.map((pm) => ({
                method: pm.method,
                amount: pm._sum.amount ?? 0,
                count: pm._count,
            })),
        };
    }
    async exportPaymentsCsv(gymId) {
        const payments = await this.prisma.payment.findMany({
            where: { gymId },
            include: { member: { select: { memberCode: true, name: true, phone: true } } },
            orderBy: { paidAt: 'desc' },
            take: 1000,
        });
        const header = 'Date,Member Code,Member Name,Phone,Method,Amount,Status,Reference';
        const lines = payments.map((p) => [
            p.paidAt.toISOString(),
            p.member.memberCode,
            `"${p.member.name.replace(/"/g, '""')}"`,
            p.member.phone,
            p.method,
            p.amount,
            p.status,
            p.transactionRef ?? '',
        ].join(','));
        return [header, ...lines].join('\n');
    }
};
exports.ReportsService = ReportsService;
exports.ReportsService = ReportsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ReportsService);
//# sourceMappingURL=reports.service.js.map