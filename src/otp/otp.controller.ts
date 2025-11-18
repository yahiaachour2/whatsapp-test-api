import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { OtpService } from './otp.service';
import { SendOtpDto } from './send-otp.dto.js';

@Controller('otp')
export class OtpController {
  constructor(private readonly otpService: OtpService) {}

  // POST /otp/send: send an OTP to the provided phone number
  @Post('send')
  async send(@Body() body: SendOtpDto) {
    const result = await this.otpService.sendOtp(body.phoneNumber);
    return { success: true, phoneNumber: result.phoneNumber };
  }

  // GET /otp/:phoneNumber: return the latest OTP for local debugging
  @Get(':phoneNumber')
  async getLatest(@Param('phoneNumber') phoneNumber: string) {
    const latest = await this.otpService.getLatestOtp(phoneNumber);
    return latest ?? {};
  }
}
