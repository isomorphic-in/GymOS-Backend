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
exports.FitnessService = exports.AssignMemberPlanDto = exports.CreateDietTemplateDto = exports.CreateWorkoutTemplateDto = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
const client_1 = require("@prisma/client");
const prisma_service_1 = require("../../prisma/prisma.service");
class CreateWorkoutTemplateDto {
    name;
    goal;
    level;
    days;
}
exports.CreateWorkoutTemplateDto = CreateWorkoutTemplateDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateWorkoutTemplateDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateWorkoutTemplateDto.prototype, "goal", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateWorkoutTemplateDto.prototype, "level", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, class_validator_1.IsArray)(),
    __metadata("design:type", Array)
], CreateWorkoutTemplateDto.prototype, "days", void 0);
class CreateDietTemplateDto {
    name;
    goal;
    totalKcal;
    meals;
}
exports.CreateDietTemplateDto = CreateDietTemplateDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateDietTemplateDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateDietTemplateDto.prototype, "goal", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], CreateDietTemplateDto.prototype, "totalKcal", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, class_validator_1.IsArray)(),
    __metadata("design:type", Array)
], CreateDietTemplateDto.prototype, "meals", void 0);
class AssignMemberPlanDto {
    memberIds;
    type;
    templateId;
    title;
    customContent;
}
exports.AssignMemberPlanDto = AssignMemberPlanDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, class_validator_1.IsArray)(),
    __metadata("design:type", Array)
], AssignMemberPlanDto.prototype, "memberIds", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ enum: client_1.PlanType }),
    (0, class_validator_1.IsEnum)(client_1.PlanType),
    __metadata("design:type", String)
], AssignMemberPlanDto.prototype, "type", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], AssignMemberPlanDto.prototype, "templateId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], AssignMemberPlanDto.prototype, "title", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Object)
], AssignMemberPlanDto.prototype, "customContent", void 0);
let FitnessService = class FitnessService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    listWorkoutTemplates(gymId) {
        return this.prisma.workoutTemplate.findMany({
            where: { gymId },
            orderBy: { createdAt: 'desc' },
        });
    }
    createWorkoutTemplate(gymId, dto) {
        return this.prisma.workoutTemplate.create({
            data: { gymId, ...dto },
        });
    }
    listDietTemplates(gymId) {
        return this.prisma.dietTemplate.findMany({
            where: { gymId },
            orderBy: { createdAt: 'desc' },
        });
    }
    createDietTemplate(gymId, dto) {
        return this.prisma.dietTemplate.create({
            data: { gymId, ...dto },
        });
    }
    async assignPlans(gymId, dto) {
        const created = [];
        for (const memberId of dto.memberIds) {
            const member = await this.prisma.member.findFirst({
                where: { id: memberId, gymId, AND: [{ OR: [{ deletedAt: null }, { deletedAt: { isSet: false } }] }] },
            });
            if (!member)
                continue;
            const plan = await this.prisma.memberPlan.create({
                data: {
                    gymId,
                    memberId,
                    type: dto.type,
                    workoutTemplateId: dto.type === 'WORKOUT' ? dto.templateId : null,
                    dietTemplateId: dto.type === 'DIET' ? dto.templateId : null,
                    title: dto.title,
                    customContent: dto.customContent,
                },
            });
            created.push(plan);
        }
        return created;
    }
    getMemberPlans(gymId, memberId) {
        return this.prisma.memberPlan.findMany({
            where: { gymId, memberId, isActive: true },
            orderBy: { assignedAt: 'desc' },
        });
    }
    async customizeMemberPlan(gymId, planId, customContent, title) {
        const existing = await this.prisma.memberPlan.findFirst({
            where: { id: planId, gymId },
        });
        if (!existing)
            throw new common_1.NotFoundException('Member plan not found');
        return this.prisma.memberPlan.update({
            where: { id: planId },
            data: {
                customContent,
                ...(title ? { title } : {}),
            },
        });
    }
};
exports.FitnessService = FitnessService;
exports.FitnessService = FitnessService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], FitnessService);
//# sourceMappingURL=fitness.service.js.map