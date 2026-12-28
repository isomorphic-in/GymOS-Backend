import {
  Body,
  Controller,
  Get,
  Headers,
  Param,
  Post,
  Query,
  Req,
  Res,
} from '@nestjs/common';
import { ApiBearerAuth, ApiHeader, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Request, Response } from 'express';
import { PaymentsService } from './payments.service';
import {
  CreateRazorpayOrderDto,
  ListPaymentsQueryDto,
  RecordPaymentDto,
} from './dto/payments.dto';
import {
  AuthUser,
  CurrentTenant,
  CurrentUser,
  TenantContext,
} from '../../common/decorators/current-user.decorator';
import { Public, RequirePermissions } from '../../common/decorators/auth.decorators';

@ApiTags('Payments & GST Invoices')
@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @ApiBearerAuth()
  @ApiHeader({ name: 'x-gym-id', required: true })
  @Get()
  @RequirePermissions('payments:read')
  @ApiOperation({ summary: 'List payments with filters' })
  findAll(@CurrentTenant() tenant: TenantContext, @Query() query: ListPaymentsQueryDto) {
    return this.paymentsService.findAll(tenant.gymId, query);
  }

  @ApiBearerAuth()
  @ApiHeader({ name: 'x-gym-id', required: true })
  @Post()
  @RequirePermissions('payments:write')
  @ApiOperation({ summary: 'Record payment and auto-generate GST invoice' })
  record(
    @CurrentTenant() tenant: TenantContext,
    @CurrentUser() user: AuthUser,
    @Body() dto: RecordPaymentDto,
  ) {
    return this.paymentsService.recordPayment(
      tenant.gymId,
      dto,
      tenant.gymUserId,
      user.userId,
    );
  }

  @ApiBearerAuth()
  @ApiHeader({ name: 'x-gym-id', required: true })
  @Post('razorpay/order')
  @RequirePermissions('payments:write')
  @ApiOperation({ summary: 'Create Razorpay order' })
  createRazorpayOrder(
    @CurrentTenant() tenant: TenantContext,
    @Body() dto: CreateRazorpayOrderDto,
  ) {
    return this.paymentsService.createRazorpayOrder(tenant.gymId, dto);
  }

  @Public()
  @Post('razorpay/webhook')
  @ApiOperation({ summary: 'Razorpay payment webhook with HMAC signature verification' })
  razorpayWebhook(
    @Req() req: Request & { rawBody?: Buffer },
    @Headers('x-razorpay-signature') signature: string,
  ) {
    const raw = req.rawBody ? req.rawBody.toString('utf8') : JSON.stringify(req.body);
    return this.paymentsService.handleRazorpayWebhook(raw, signature);
  }

  @ApiBearerAuth()
  @ApiHeader({ name: 'x-gym-id', required: true })
  @Get('invoices')
  @RequirePermissions('payments:read')
  @ApiOperation({ summary: 'List GST invoices' })
  listInvoices(@CurrentTenant() tenant: TenantContext) {
    return this.paymentsService.listInvoices(tenant.gymId);
  }

  @ApiBearerAuth()
  @ApiHeader({ name: 'x-gym-id', required: true })
  @Get('invoices/:id/pdf')
  @RequirePermissions('payments:read')
  @ApiOperation({ summary: 'Download GST Invoice PDF' })
  async downloadInvoicePdf(
    @CurrentTenant() tenant: TenantContext,
    @Param('id') id: string,
    @Res() res: Response,
  ) {
    const pdf = await this.paymentsService.generateInvoicePdf(tenant.gymId, id);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="invoice-${id}.pdf"`);
    res.send(pdf);
  }
}
