import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OtpController } from './otp/otp.controller';
import { OtpService } from './otp/otp.service';
import { Otp } from './otp/otp.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Otp])],
  controllers: [OtpController],
  providers: [OtpService],
  exports: [TypeOrmModule],
})
export class OtpModule {}
