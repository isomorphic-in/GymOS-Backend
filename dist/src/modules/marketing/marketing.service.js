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
exports.MarketingService = exports.CreateTestimonialDto = exports.CreateReferralDto = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
const prisma_service_1 = require("../../prisma/prisma.service");
class CreateReferralDto {
    referrerMemberId;
    referredName;
    referredPhone;
}
exports.CreateReferralDto = CreateReferralDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateReferralDto.prototype, "referrerMemberId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateReferralDto.prototype, "referredName", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateReferralDto.prototype, "referredPhone", void 0);
class CreateTestimonialDto {
    memberId;
    authorName;
    rating;
    quote;
    consentGiven;
}
exports.CreateTestimonialDto = CreateTestimonialDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateTestimonialDto.prototype, "memberId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateTestimonialDto.prototype, "authorName", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ minimum: 1, maximum: 5 }),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(1),
    (0, class_validator_1.Max)(5),
    __metadata("design:type", Number)
], CreateTestimonialDto.prototype, "rating", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateTestimonialDto.prototype, "quote", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], CreateTestimonialDto.prototype, "consentGiven", void 0);
let MarketingService = class MarketingService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    listReferrals(gymId) {
        return this.prisma.referral.findMany({
            where: { gymId },
            include: {
                referrer: { select: { id: true, name: true, memberCode: true } },
            },
            orderBy: { createdAt: 'desc' },
        });
    }
    async createReferral(gymId, dto) {
        const member = await this.prisma.member.findFirst({
            where: { id: dto.referrerMemberId, gymId, AND: [{ OR: [{ deletedAt: null }, { deletedAt: { isSet: false } }] }] },
        });
        if (!member)
            throw new common_1.NotFoundException('Referrer member not found');
        const code = `${member.memberCode}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
        return this.prisma.referral.create({
            data: {
                gymId,
                referrerMemberId: member.id,
                code,
                referredName: dto.referredName,
                referredPhone: dto.referredPhone,
            },
        });
    }
    listTestimonials(gymId) {
        return this.prisma.testimonial.findMany({
            where: { gymId },
            orderBy: { createdAt: 'desc' },
        });
    }
    createTestimonial(gymId, dto) {
        return this.prisma.testimonial.create({
            data: {
                gymId,
                memberId: dto.memberId,
                authorName: dto.authorName,
                rating: dto.rating,
                quote: dto.quote,
                consentGiven: dto.consentGiven,
                isPublished: false,
            },
        });
    }
    async publishTestimonial(gymId, id, publish) {
        const t = await this.prisma.testimonial.findFirst({ where: { id, gymId } });
        if (!t)
            throw new common_1.NotFoundException('Testimonial not found');
        if (publish && !t.consentGiven) {
            throw new common_1.BadRequestException('Cannot publish testimonial without explicit member consent');
        }
        return this.prisma.testimonial.update({
            where: { id },
            data: { isPublished: publish },
        });
    }
    async getCreativeTemplates(gymId) {
        const gym = await this.prisma.gym.findUnique({ where: { id: gymId } });
        return [
            {
                id: 'new-year-offer',
                title: 'Transformation Challenge',
                headline: `Join ${gym?.name ?? 'Our Gym'} Today`,
                subheadline: 'Free Trial Session + Personalised Workout Plan',
                cta: 'Book Your Free Trial',
            },
            {
                id: 'referral-bonus',
                title: 'Refer & Earn',
                headline: 'Train Together, Save Together',
                subheadline: 'Refer a friend and get 15 days extended on your plan',
                cta: 'Share Referral Link',
            },
        ];
    }
};
exports.MarketingService = MarketingService;
exports.MarketingService = MarketingService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], MarketingService);
//# sourceMappingURL=marketing.service.js.map