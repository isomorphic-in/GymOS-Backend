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
exports.TrialsService = exports.UpdateTrialStatusDto = exports.BookTrialDto = exports.CreateTrialSlotDto = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
const client_1 = require("@prisma/client");
const prisma_service_1 = require("../../prisma/prisma.service");
class CreateTrialSlotDto {
    dayOfWeek;
    startTime;
    endTime;
    capacity = 5;
}
exports.CreateTrialSlotDto = CreateTrialSlotDto;
__decorate([
    (0, swagger_1.ApiProperty)({ minimum: 0, maximum: 6 }),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(0),
    (0, class_validator_1.Max)(6),
    __metadata("design:type", Number)
], CreateTrialSlotDto.prototype, "dayOfWeek", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '07:00' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateTrialSlotDto.prototype, "startTime", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '08:00' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateTrialSlotDto.prototype, "endTime", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ default: 5 }),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(1),
    __metadata("design:type", Number)
], CreateTrialSlotDto.prototype, "capacity", void 0);
class BookTrialDto {
    slotId;
    bookingDate;
    guestName;
    guestPhone;
    enquiryId;
    notes;
}
exports.BookTrialDto = BookTrialDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], BookTrialDto.prototype, "slotId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '2026-12-29' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], BookTrialDto.prototype, "bookingDate", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], BookTrialDto.prototype, "guestName", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], BookTrialDto.prototype, "guestPhone", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], BookTrialDto.prototype, "enquiryId", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], BookTrialDto.prototype, "notes", void 0);
class UpdateTrialStatusDto {
    status;
    newSlotId;
    newBookingDate;
}
exports.UpdateTrialStatusDto = UpdateTrialStatusDto;
__decorate([
    (0, swagger_1.ApiProperty)({ enum: client_1.TrialStatus }),
    (0, class_validator_1.IsEnum)(client_1.TrialStatus),
    __metadata("design:type", String)
], UpdateTrialStatusDto.prototype, "status", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateTrialStatusDto.prototype, "newSlotId", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateTrialStatusDto.prototype, "newBookingDate", void 0);
let TrialsService = class TrialsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    listSlots(gymId) {
        return this.prisma.trialSlot.findMany({
            where: { gymId, isActive: true },
            orderBy: [{ dayOfWeek: 'asc' }, { startTime: 'asc' }],
        });
    }
    createSlot(gymId, dto) {
        return this.prisma.trialSlot.create({
            data: { gymId, ...dto },
        });
    }
    listBookings(gymId, date) {
        return this.prisma.trialBooking.findMany({
            where: {
                gymId,
                ...(date ? { bookingDate: date } : {}),
            },
            include: {
                slot: true,
                enquiry: { select: { id: true, name: true, score: true } },
            },
            orderBy: [{ bookingDate: 'asc' }, { createdAt: 'desc' }],
            take: 100,
        });
    }
    async bookTrial(gymId, dto) {
        return this.prisma.$transaction(async (tx) => {
            const slot = await tx.trialSlot.findFirst({
                where: { id: dto.slotId, gymId, isActive: true },
            });
            if (!slot)
                throw new common_1.NotFoundException('Trial slot not found');
            const activeCount = await tx.trialBooking.count({
                where: {
                    gymId,
                    slotId: dto.slotId,
                    bookingDate: dto.bookingDate,
                    status: { in: ['BOOKED', 'CONFIRMED', 'RESCHEDULED'] },
                },
            });
            if (activeCount >= slot.capacity) {
                throw new common_1.ConflictException('Trial slot capacity is full for this date');
            }
            const booking = await tx.trialBooking.create({
                data: {
                    gymId,
                    slotId: dto.slotId,
                    enquiryId: dto.enquiryId,
                    guestName: dto.guestName.trim(),
                    guestPhone: dto.guestPhone.trim(),
                    bookingDate: dto.bookingDate,
                    notes: dto.notes,
                    status: 'BOOKED',
                },
                include: { slot: true },
            });
            if (dto.enquiryId) {
                await tx.enquiry.updateMany({
                    where: { id: dto.enquiryId, gymId },
                    data: { stage: 'TRIAL_BOOKED' },
                });
            }
            return booking;
        });
    }
    async updateStatus(gymId, id, dto) {
        const existing = await this.prisma.trialBooking.findFirst({
            where: { id, gymId },
        });
        if (!existing)
            throw new common_1.NotFoundException('Trial booking not found');
        return this.prisma.trialBooking.update({
            where: { id },
            data: {
                status: dto.status,
                ...(dto.newSlotId ? { slotId: dto.newSlotId } : {}),
                ...(dto.newBookingDate ? { bookingDate: dto.newBookingDate } : {}),
            },
            include: { slot: true },
        });
    }
};
exports.TrialsService = TrialsService;
exports.TrialsService = TrialsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], TrialsService);
//# sourceMappingURL=trials.service.js.map