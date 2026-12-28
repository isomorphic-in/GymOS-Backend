import { ConfigureWhatsAppDto, SendWhatsAppDto, WhatsAppService } from './whatsapp.service';
import { TenantContext } from '../../common/decorators/current-user.decorator';
export declare class WhatsAppController {
    private readonly whatsappService;
    constructor(whatsappService: WhatsAppService);
    getConnection(tenant: TenantContext): import(".prisma/client").Prisma.Prisma__WhatsAppConnectionClient<{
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
    configure(tenant: TenantContext, dto: ConfigureWhatsAppDto): import(".prisma/client").Prisma.Prisma__WhatsAppConnectionClient<{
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
    templates(): {
        key: string;
        label: string;
        body: string;
    }[];
    send(tenant: TenantContext, dto: SendWhatsAppDto): Promise<{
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
    logs(tenant: TenantContext): import(".prisma/client").Prisma.PrismaPromise<{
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
