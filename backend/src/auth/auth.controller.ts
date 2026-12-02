import {
  Controller,
  Post,
  Body,
  Get,
  Put,
  Delete,
  Param,
  Query,
} from '@nestjs/common';
import { AuthService } from './auth.service.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  async login(@Body() body: { email: string; pass: string }) {
    return this.authService.login(body.email, body.pass);
  }

  @Post('forgot-password')
  async forgotPassword(@Body() body: { email: string }) {
    return this.authService.forgotPassword(body.email);
  }

  @Get('verify-reset-token')
  async verifyResetToken(
    @Query('email') email: string,
    @Query('token') token: string,
  ) {
    return this.authService.verifyResetToken(email, token);
  }

  @Post('reset-password')
  async resetPassword(
    @Body() body: { email: string; code: string; newPass: string },
  ) {
    return this.authService.resetPassword(body.email, body.code, body.newPass);
  }

  @Post('change-password')
  async changePassword(
    @Body() body: { email: string; currentPass: string; newPass: string },
  ) {
    return this.authService.changePassword(
      body.email,
      body.currentPass,
      body.newPass,
    );
  }

  @Get('users')
  async getAllUsers() {
    return this.authService.getAllUsers();
  }

  @Get('verify/:eid')
  async verifyMember(@Param('eid') eid: string) {
    return this.authService.verifyMemberByEid(eid);
  }

  @Post('users')
  async createUser(
    @Body()
    body: {
      name: string;
      email: string;
      pass: string;
      role: string;
      department?: string;
      sparkBalance?: number;
      eidNumber?: string;
      allowedModules?: string[];
    },
  ) {
    return this.authService.createUser(body);
  }

  @Put('users/:id/scope')
  async updateScope(
    @Param('id') id: string,
    @Body() body: { allowedModules: string[] },
  ) {
    return this.authService.updateUserScope(id, body.allowedModules);
  }

  @Put('profile/:id')
  async updateProfile(
    @Param('id') id: string,
    @Body() body: { name?: string; bio?: string; department?: string; socialLinks?: { label: string; url: string }[]; signatureDataUrl?: string },
  ) {
    return this.authService.updateProfile(id, body);
  }

  @Delete('users/:id')
  async deleteUser(@Param('id') id: string) {
    return this.authService.deleteUser(id);
  }

  @Post('signature-requests')
  async createSignatureRequest(
    @Body()
    body: {
      requesterId: string;
      requesterName: string;
      targetUserId: string;
      contextType: 'DOC' | 'FUND';
      contextId: string;
      contextTitle: string;
    },
  ) {
    return this.authService.createSignatureRequest(body);
  }

  @Get('signature-requests')
  async getSignatureRequests(@Query('contextId') contextId: string) {
    return this.authService.getSignatureRequestsForContext(contextId);
  }

  @Get('signature-consent')
  async getSignatureConsent(@Query('token') token: string) {
    return this.authService.getSignatureConsentDetails(token);
  }

  @Post('signature-consent')
  async respondSignatureConsent(
    @Body() body: { token: string; decision: 'APPROVED' | 'DECLINED' },
  ) {
    return this.authService.respondSignatureConsent(body.token, body.decision);
  }

  @Get('health')
  health() {
    return {
      status: 'healthy',
      platform: 'WON Originals Backend',
      database: 'MongoDB Atlas',
      version: '1.0.0',
    };
  }
}
