import { PrismaService } from '../../prisma/prisma.service';
export declare class CreateReferralDto {
    referrerMemberId: string;
    referredName: string;
    referredPhone: string;
}
export declare class CreateTestimonialDto {
    memberId?: string;
    authorName: string;
    rating: number;
    quote: string;
    consentGiven: boolean;
}
export declare class MarketingService {
    private prisma;
    constructor(prisma: PrismaService);
    listReferrals(gymId: string): import(".prisma/client").Prisma.PrismaPromise<({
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
    createReferral(gymId: string, dto: CreateReferralDto): Promise<{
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
    listTestimonials(gymId: string): import(".prisma/client").Prisma.PrismaPromise<{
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
    createTestimonial(gymId: string, dto: CreateTestimonialDto): import(".prisma/client").Prisma.Prisma__TestimonialClient<{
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
    publishTestimonial(gymId: string, id: string, publish: boolean): Promise<{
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
    getCreativeTemplates(gymId: string): Promise<{
        id: string;
        title: string;
        headline: string;
        subheadline: string;
        cta: string;
    }[]>;
}
