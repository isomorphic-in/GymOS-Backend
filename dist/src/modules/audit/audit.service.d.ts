import { PrismaService } from '../../prisma/prisma.service';
export declare class AuditService {
    private prisma;
    constructor(prisma: PrismaService);
    log(params: {
        gymId?: string;
        actorId?: string;
        actorEmail?: string;
        action: string;
        entity: string;
        entityId?: string;
        metadata?: Record<string, any>;
        ipAddress?: string;
    }): Promise<{
        id: string;
        createdAt: Date;
        gymId: string | null;
        actorId: string | null;
        actorEmail: string | null;
        action: string;
        entity: string;
        entityId: string | null;
        metadata: import("@prisma/client/runtime/library").JsonValue | null;
        ipAddress: string | null;
    }>;
}
