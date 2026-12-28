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
exports.ClassesService = exports.BookClassDto = exports.CreateClassDto = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
const prisma_service_1 = require("../../prisma/prisma.service");
class CreateClassDto {
    title;
    description;
    trainerId;
    dayOfWeek;
    startTime;
    endTime;
    capacity = 20;
}
exports.CreateClassDto = CreateClassDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateClassDto.prototype, "title", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateClassDto.prototype, "description", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateClassDto.prototype, "trainerId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ minimum: 0, maximum: 6 }),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(0),
    (0, class_validator_1.Max)(6),
    __metadata("design:type", Number)
], CreateClassDto.prototype, "dayOfWeek", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '07:00' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateClassDto.prototype, "startTime", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '08:00' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateClassDto.prototype, "endTime", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ default: 20 }),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(1),
    __metadata("design:type", Number)
], CreateClassDto.prototype, "capacity", void 0);
class BookClassDto {
    memberId;
    sessionDate;
}
exports.BookClassDto = BookClassDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], BookClassDto.prototype, "memberId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '2026-12-29' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], BookClassDto.prototype, "sessionDate", void 0);
let ClassesService = class ClassesService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    listClasses(gymId) {
        return this.prisma.gymClass.findMany({
            where: { gymId, isActive: true },
            include: {
                trainer: { include: { user: { select: { id: true, name: true } } } },
                _count: { select: { bookings: true } },
            },
            orderBy: [{ dayOfWeek: 'asc' }, { startTime: 'asc' }],
        });
    }
    createClass(gymId, dto) {
        return this.prisma.gymClass.create({
            data: { gymId, ...dto },
        });
    }
    async bookClass(gymId, classId, dto) {
        return this.prisma.$transaction(async (tx) => {
            const gymClass = await tx.gymClass.findFirst({
                where: { id: classId, gymId, isActive: true },
            });
            if (!gymClass)
                throw new common_1.NotFoundException('Class not found');
            const existing = await tx.classBooking.findUnique({
                where: {
                    classId_memberId_sessionDate: {
                        classId,
                        memberId: dto.memberId,
                        sessionDate: dto.sessionDate,
                    },
                },
            });
            if (existing && existing.status !== 'CANCELLED') {
                throw new common_1.ConflictException('Member already booked for this class session');
            }
            const confirmedCount = await tx.classBooking.count({
                where: {
                    classId,
                    sessionDate: dto.sessionDate,
                    status: 'CONFIRMED',
                },
            });
            const isWaitlisted = confirmedCount >= gymClass.capacity;
            const waitlistCount = isWaitlisted
                ? await tx.classBooking.count({
                    where: {
                        classId,
                        sessionDate: dto.sessionDate,
                        status: 'WAITLISTED',
                    },
                })
                : 0;
            if (existing) {
                return tx.classBooking.update({
                    where: { id: existing.id },
                    data: {
                        status: isWaitlisted ? 'WAITLISTED' : 'CONFIRMED',
                        position: isWaitlisted ? waitlistCount + 1 : 1,
                    },
                });
            }
            return tx.classBooking.create({
                data: {
                    gymId,
                    classId,
                    memberId: dto.memberId,
                    sessionDate: dto.sessionDate,
                    status: isWaitlisted ? 'WAITLISTED' : 'CONFIRMED',
                    position: isWaitlisted ? waitlistCount + 1 : 1,
                },
            });
        });
    }
    async cancelBooking(gymId, bookingId) {
        return this.prisma.$transaction(async (tx) => {
            const booking = await tx.classBooking.findFirst({
                where: { id: bookingId, gymId },
            });
            if (!booking)
                throw new common_1.NotFoundException('Booking not found');
            const wasConfirmed = booking.status === 'CONFIRMED';
            const cancelled = await tx.classBooking.update({
                where: { id: bookingId },
                data: { status: 'CANCELLED' },
            });
            let promoted = null;
            if (wasConfirmed) {
                const nextWaitlisted = await tx.classBooking.findFirst({
                    where: {
                        gymId,
                        classId: booking.classId,
                        sessionDate: booking.sessionDate,
                        status: 'WAITLISTED',
                    },
                    orderBy: { position: 'asc' },
                });
                if (nextWaitlisted) {
                    promoted = await tx.classBooking.update({
                        where: { id: nextWaitlisted.id },
                        data: { status: 'CONFIRMED', position: 1 },
                    });
                }
            }
            return { cancelled, promoted };
        });
    }
    async markAttendance(gymId, bookingId) {
        const booking = await this.prisma.classBooking.findFirst({
            where: { id: bookingId, gymId },
        });
        if (!booking)
            throw new common_1.NotFoundException('Booking not found');
        return this.prisma.classBooking.update({
            where: { id: bookingId },
            data: { status: 'ATTENDED' },
        });
    }
    listSessionBookings(gymId, classId, sessionDate) {
        return this.prisma.classBooking.findMany({
            where: { gymId, classId, sessionDate },
            include: {
                member: { select: { id: true, name: true, phone: true, memberCode: true } },
            },
            orderBy: [{ status: 'asc' }, { position: 'asc' }],
        });
    }
};
exports.ClassesService = ClassesService;
exports.ClassesService = ClassesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ClassesService);
//# sourceMappingURL=classes.service.js.map