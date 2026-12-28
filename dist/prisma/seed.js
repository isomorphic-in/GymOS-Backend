"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcrypt = __importStar(require("bcryptjs"));
const prisma = new client_1.PrismaClient();
const PERMISSIONS = [
    { code: 'gym:read', module: 'gym', description: 'Read gym profile' },
    { code: 'gym:write', module: 'gym', description: 'Update gym profile' },
    { code: 'settings:write', module: 'settings', description: 'Update gym settings' },
    { code: 'staff:read', module: 'staff', description: 'List staff members' },
    { code: 'staff:write', module: 'staff', description: 'Invite and manage staff' },
    { code: 'plans:read', module: 'plans', description: 'View membership plans' },
    { code: 'plans:write', module: 'plans', description: 'Create/edit membership plans' },
    { code: 'members:read', module: 'members', description: 'View members' },
    { code: 'members:write', module: 'members', description: 'Create/edit/renew members' },
    { code: 'payments:read', module: 'payments', description: 'View payments & invoices' },
    { code: 'payments:write', module: 'payments', description: 'Record payments' },
    { code: 'attendance:read', module: 'attendance', description: 'View attendance & reception QR' },
    { code: 'attendance:write', module: 'attendance', description: 'Record check-ins' },
    { code: 'enquiries:read', module: 'enquiries', description: 'View enquiries & follow-ups' },
    { code: 'enquiries:write', module: 'enquiries', description: 'Manage enquiries & follow-ups' },
    { code: 'trials:read', module: 'trials', description: 'View trial slots & bookings' },
    { code: 'trials:write', module: 'trials', description: 'Book & manage trials' },
    { code: 'classes:read', module: 'classes', description: 'View class timetable' },
    { code: 'classes:write', module: 'classes', description: 'Manage classes & bookings' },
    { code: 'fitness:read', module: 'fitness', description: 'View workout & diet plans' },
    { code: 'fitness:write', module: 'fitness', description: 'Create/assign workout & diet plans' },
    { code: 'whatsapp:read', module: 'whatsapp', description: 'View WhatsApp logs & templates' },
    { code: 'whatsapp:write', module: 'whatsapp', description: 'Send WhatsApp & configure Cloud API' },
    { code: 'marketing:read', module: 'marketing', description: 'View referrals & testimonials' },
    { code: 'marketing:write', module: 'marketing', description: 'Manage referrals & testimonials' },
    { code: 'reports:read', module: 'reports', description: 'View dashboard & analytics reports' },
];
const ROLE_PERMISSIONS = {
    SUPER_ADMIN: PERMISSIONS.map((p) => p.code),
    GYM_OWNER: PERMISSIONS.map((p) => p.code),
    GYM_MANAGER: [
        'gym:read', 'staff:read', 'plans:read', 'plans:write',
        'members:read', 'members:write', 'payments:read', 'payments:write',
        'attendance:read', 'attendance:write', 'enquiries:read', 'enquiries:write',
        'trials:read', 'trials:write', 'classes:read', 'classes:write',
        'fitness:read', 'whatsapp:read', 'whatsapp:write', 'marketing:read', 'reports:read',
    ],
    FRONT_DESK: [
        'gym:read', 'plans:read', 'members:read', 'members:write',
        'payments:read', 'payments:write', 'attendance:read', 'attendance:write',
        'enquiries:read', 'enquiries:write', 'trials:read', 'trials:write',
        'classes:read', 'classes:write',
    ],
    SALES_EXECUTIVE: [
        'gym:read', 'plans:read', 'members:read',
        'enquiries:read', 'enquiries:write', 'trials:read', 'trials:write',
        'whatsapp:read', 'whatsapp:write', 'marketing:read',
    ],
    TRAINER: [
        'gym:read', 'members:read', 'attendance:read',
        'classes:read', 'classes:write', 'fitness:read', 'fitness:write',
    ],
    GYM_MEMBER: [
        'gym:read', 'plans:read', 'attendance:write',
        'classes:read', 'fitness:read', 'payments:read', 'marketing:read',
    ],
};
async function main() {
    console.log('Seeding GymOS permissions and roles...');
    for (const perm of PERMISSIONS) {
        await prisma.permission.upsert({
            where: { code: perm.code },
            update: { module: perm.module, description: perm.description },
            create: perm,
        });
    }
    const allPerms = await prisma.permission.findMany();
    const permByCode = new Map(allPerms.map((p) => [p.code, p.id]));
    const roleNames = {
        SUPER_ADMIN: 'Super Admin',
        GYM_OWNER: 'Gym Owner',
        GYM_MANAGER: 'Gym Manager',
        FRONT_DESK: 'Front Desk',
        SALES_EXECUTIVE: 'Sales Executive',
        TRAINER: 'Trainer',
        GYM_MEMBER: 'Gym Member',
    };
    for (const code of Object.keys(ROLE_PERMISSIONS)) {
        const role = await prisma.role.upsert({
            where: { code },
            update: { name: roleNames[code] },
            create: { code, name: roleNames[code] },
        });
        await prisma.rolePermission.deleteMany({ where: { roleId: role.id } });
        const permIds = ROLE_PERMISSIONS[code]
            .map((c) => permByCode.get(c))
            .filter((id) => Boolean(id));
        await prisma.rolePermission.createMany({
            data: permIds.map((permissionId) => ({ roleId: role.id, permissionId })),
        });
    }
    console.log('Seeding SaaS plans...');
    const starterPlan = await prisma.saasPlan.upsert({
        where: { code: 'STARTER' },
        update: {},
        create: {
            code: 'STARTER',
            name: 'Starter',
            monthlyPrice: 1499,
            annualPrice: 14990,
            maxMembers: 300,
            maxStaff: 10,
            features: { whatsappCloud: false, multiBranch: false, gstInvoices: true },
        },
    });
    await prisma.saasPlan.upsert({
        where: { code: 'GROWTH' },
        update: {},
        create: {
            code: 'GROWTH',
            name: 'Growth',
            monthlyPrice: 2999,
            annualPrice: 29990,
            maxMembers: 1000,
            maxStaff: 30,
            features: { whatsappCloud: true, multiBranch: false, gstInvoices: true },
        },
    });
    await prisma.saasPlan.upsert({
        where: { code: 'PRO' },
        update: {},
        create: {
            code: 'PRO',
            name: 'Pro Multi-Branch',
            monthlyPrice: 5999,
            annualPrice: 59990,
            maxMembers: 5000,
            maxStaff: 100,
            features: { whatsappCloud: true, multiBranch: true, gstInvoices: true },
        },
    });
    const superEmail = process.env.SUPER_ADMIN_EMAIL || 'superadmin@gymos.in';
    const superPassword = process.env.SUPER_ADMIN_PASSWORD || 'SuperAdmin@2026!';
    const superHash = await bcrypt.hash(superPassword, 12);
    const existingSuper = await prisma.user.findFirst({ where: { email: superEmail } });
    if (existingSuper) {
        await prisma.user.update({ where: { id: existingSuper.id }, data: { isSuperAdmin: true } });
    }
    else {
        await prisma.user.create({
            data: {
                name: 'GymOS Platform Admin',
                email: superEmail,
                phone: '9000000000',
                passwordHash: superHash,
                isSuperAdmin: true,
            },
        });
    }
    if (process.env.NODE_ENV !== 'production') {
        console.log('Seeding development demo gym and role accounts...');
        const demoHash = await bcrypt.hash('GymOS@2026', 10);
        const gym = await prisma.gym.upsert({
            where: { slug: 'ironcore-indiranagar' },
            update: {},
            create: {
                name: 'IronCore Fitness',
                slug: 'ironcore-indiranagar',
                address: '100 Feet Road, Indiranagar',
                city: 'Bengaluru',
                state: 'Karnataka',
                stateCode: '29',
                pincode: '560038',
                phone: '9880011223',
                email: 'owner@ironcore.in',
                gstin: '29AABCI1234F1Z5',
                status: 'ACTIVE',
                onboardingStep: 7,
                onboardingDone: true,
                saasPlanId: starterPlan.id,
                saasExpiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
                openingHours: {
                    mon: { open: '05:30', close: '22:00' },
                    tue: { open: '05:30', close: '22:00' },
                    wed: { open: '05:30', close: '22:00' },
                    thu: { open: '05:30', close: '22:00' },
                    fri: { open: '05:30', close: '22:00' },
                    sat: { open: '06:00', close: '21:00' },
                    sun: { open: '07:00', close: '14:00' },
                },
                settings: {
                    create: {
                        currency: 'INR',
                        gstEnabled: true,
                        gstRate: 18,
                        invoicePrefix: 'ICF',
                    },
                },
                whatsappConn: {
                    create: { isConnected: false },
                },
            },
        });
        const roles = await prisma.role.findMany();
        const roleMap = new Map(roles.map((r) => [r.code, r.id]));
        const demoAccounts = [
            { name: 'Vikram Mehta', email: 'owner@ironcore.in', phone: '9880011223', role: 'GYM_OWNER' },
            { name: 'Ananya Rao', email: 'manager@ironcore.in', phone: '9880011224', role: 'GYM_MANAGER' },
            { name: 'Karan Verma', email: 'frontdesk@ironcore.in', phone: '9880011225', role: 'FRONT_DESK' },
            { name: 'Sneha Kapoor', email: 'sales@ironcore.in', phone: '9880011226', role: 'SALES_EXECUTIVE' },
            { name: 'Rohan Nair', email: 'trainer@ironcore.in', phone: '9880011227', role: 'TRAINER' },
            { name: 'Aarav Sharma', email: 'member@ironcore.in', phone: '9880011228', role: 'GYM_MEMBER' },
        ];
        let trainerGymUserId;
        let memberGymUserId;
        for (const acc of demoAccounts) {
            let user = await prisma.user.findFirst({ where: { email: acc.email } });
            if (!user) {
                user = await prisma.user.create({
                    data: {
                        name: acc.name,
                        email: acc.email,
                        phone: acc.phone,
                        passwordHash: demoHash,
                    },
                });
            }
            const gu = await prisma.gymUser.upsert({
                where: { gymId_userId: { gymId: gym.id, userId: user.id } },
                update: { roleId: roleMap.get(acc.role) },
                create: {
                    gymId: gym.id,
                    userId: user.id,
                    roleId: roleMap.get(acc.role),
                    joinedAt: new Date(),
                },
            });
            if (acc.role === 'TRAINER')
                trainerGymUserId = gu.id;
            if (acc.role === 'GYM_MEMBER')
                memberGymUserId = gu.id;
        }
        const planCount = await prisma.membershipPlan.count({ where: { gymId: gym.id } });
        if (planCount === 0) {
            await prisma.membershipPlan.createMany({
                data: [
                    { gymId: gym.id, name: 'Monthly', durationDays: 30, price: 2000, isDefault: true },
                    { gymId: gym.id, name: 'Quarterly', durationDays: 90, price: 5400, isDefault: true },
                    { gymId: gym.id, name: 'Half-Yearly', durationDays: 180, price: 9600, isDefault: true },
                    { gymId: gym.id, name: 'Annual', durationDays: 365, price: 16500, isDefault: true },
                ],
            });
        }
        const monthlyPlan = await prisma.membershipPlan.findFirst({
            where: { gymId: gym.id, name: 'Monthly' },
        });
        if (monthlyPlan && memberGymUserId) {
            const existingMember = await prisma.member.findUnique({
                where: { gymId_phone: { gymId: gym.id, phone: '9880011228' } },
            });
            if (!existingMember) {
                const end = new Date(Date.now() + 22 * 24 * 60 * 60 * 1000);
                const member = await prisma.member.create({
                    data: {
                        gymId: gym.id,
                        gymUserId: memberGymUserId,
                        trainerId: trainerGymUserId,
                        memberCode: 'GYM-0001',
                        name: 'Aarav Sharma',
                        phone: '9880011228',
                        email: 'member@ironcore.in',
                        address: '12th Main, Indiranagar, Bengaluru',
                        emergencyContact: '9880099887',
                        status: 'ACTIVE',
                        currentPlanEnd: end,
                        referralCode: 'REF-GYM-0001',
                    },
                });
                await prisma.subscription.create({
                    data: {
                        gymId: gym.id,
                        memberId: member.id,
                        planId: monthlyPlan.id,
                        startDate: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000),
                        endDate: end,
                        amount: 2000,
                        netAmount: 2000,
                        status: 'ACTIVE',
                    },
                });
            }
        }
    }
    console.log('Seed complete.');
}
main()
    .catch((e) => {
    console.error(e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
//# sourceMappingURL=seed.js.map