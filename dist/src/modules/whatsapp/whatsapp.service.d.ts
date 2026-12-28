import { PrismaService } from '../../prisma/prisma.service';
export declare class ConfigureWhatsAppDto {
    phoneNumberId?: string;
    wabaId?: string;
    accessToken?: string;
    isConnected?: boolean;
    autoWelcome?: boolean;
    autoTrialRemind?: boolean;
    autoReceipt?: boolean;
    autoRenewal?: boolean;
    autoWinBack?: boolean;
    autoOwnerSummary?: boolean;
}
export declare class SendWhatsAppDto {
    recipientPhone: string;
    body: string;
    templateKey?: string;
    manualClickToChat?: boolean;
}
export declare class WhatsAppService {
    private prisma;
    private readonly logger;
    constructor(prisma: PrismaService);
    getConnection(gymId: string): import(".prisma/client").Prisma.Prisma__WhatsAppConnectionClient<{
        id: string;
        updatedAt: Date;
        phoneNumberId: string | null;
        wabaId: string | null;
        isConnected: boolean;
        autoWelcome: boolean;
        autoTrialRemind: boolean;
        autoReceipt: boolean;
        autoRenewal: boolean;
        autoWinBack: boolean;
        autoOwnerSummary: boolean;
        gymId: string;
    } | null, null, import("@prisma/client/runtime/library").DefaultArgs>;
    configure(gymId: string, dto: ConfigureWhatsAppDto): import(".prisma/client").Prisma.Prisma__WhatsAppConnectionClient<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        phoneNumberId: string | null;
        wabaId: string | null;
        accessTokenEnc: string | null;
        isConnected: boolean;
        autoWelcome: boolean;
        autoTrialRemind: boolean;
        autoReceipt: boolean;
        autoRenewal: boolean;
        autoWinBack: boolean;
        autoOwnerSummary: boolean;
        gymId: string;
    }, never, import("@prisma/client/runtime/library").DefaultArgs>;
    getTemplates(): {
        key: string;
        label: string;
        body: string;
    }[];
    sendMessage(gymId: string, dto: SendWhatsAppDto): Promise<{
        mode: string;
        clickToChatUrl: string;
        log: {
            error: string | null;
            id: string;
            createdAt: Date;
            status: import(".prisma/client").$Enums.MessageStatus;
            gymId: string;
            channel: import(".prisma/client").$Enums.MessageChannel;
            body: string;
            templateKey: string | null;
            recipient: string;
            externalId: string | null;
        };
    }>;
    listLogs(gymId: string): import(".prisma/client").Prisma.PrismaPromise<{
        error: string | null;
        id: string;
        createdAt: Date;
        status: import(".prisma/client").$Enums.MessageStatus;
        gymId: string;
        channel: import(".prisma/client").$Enums.MessageChannel;
        body: string;
        templateKey: string | null;
        recipient: string;
        externalId: string | null;
    }[]>;
}
