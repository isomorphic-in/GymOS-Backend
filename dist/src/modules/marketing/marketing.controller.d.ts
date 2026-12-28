import { CreateReferralDto, CreateTestimonialDto, MarketingService } from './marketing.service';
import { TenantContext } from '../../common/decorators/current-user.decorator';
export declare class MarketingController {
    private readonly marketingService;
    constructor(marketingService: MarketingService);
    listReferrals(tenant: TenantContext): import(".prisma/client").Prisma.PrismaPromise<({
        referrer: {
            id: string;
            name: string;
            memberCode: string;
        };
    } & {
        id: string;
        code: string;
        createdAt: Date;
        updatedAt: Date;
        status: string;
        gymId: string;
        referrerMemberId: string;
        referredName: string | null;
        referredPhone: string | null;
        rewardNotes: string | null;
    })[]>;
    createReferral(tenant: TenantContext, dto: CreateReferralDto): Promise<{
        id: string;
        code: string;
        createdAt: Date;
        updatedAt: Date;
        status: string;
        gymId: string;
        referrerMemberId: string;
        referredName: string | null;
        referredPhone: string | null;
        rewardNotes: string | null;
    }>;
    listTestimonials(tenant: TenantContext): import(".prisma/client").Prisma.PrismaPromise<{
        id: string;
        createdAt: Date;
        gymId: string;
        memberId: string | null;
        authorName: string;
        rating: number;
        quote: string;
        consentGiven: boolean;
        isPublished: boolean;
    }[]>;
    createTestimonial(tenant: TenantContext, dto: CreateTestimonialDto): import(".prisma/client").Prisma.Prisma__TestimonialClient<{
        id: string;
        createdAt: Date;
        gymId: string;
        memberId: string | null;
        authorName: string;
        rating: number;
        quote: string;
        consentGiven: boolean;
        isPublished: boolean;
    }, never, import("@prisma/client/runtime/library").DefaultArgs>;
    publish(tenant: TenantContext, id: string, body: {
        publish: boolean;
    }): Promise<{
        id: string;
        createdAt: Date;
        gymId: string;
        memberId: string | null;
        authorName: string;
        rating: number;
        quote: string;
        consentGiven: boolean;
        isPublished: boolean;
    }>;
    creatives(tenant: TenantContext): Promise<{
        id: string;
        title: string;
        headline: string;
        subheadline: string;
        cta: string;
    }[]>;
}
