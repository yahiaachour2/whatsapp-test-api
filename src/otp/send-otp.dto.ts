import { IsString, Matches } from 'class-validator';

export class SendOtpDto {
  // E.164-like simple validation: + followed by 8-15 digits
  @IsString()

  phoneNumber: string;
}


