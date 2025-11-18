import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { Otp } from './otp.entity';

@Injectable()
export class OtpService {
  private readonly logger = new Logger(OtpService.name);

  constructor(
    @InjectRepository(Otp) private readonly otpRepository: Repository<Otp>,
    private readonly configService: ConfigService,
  ) {}

  // Generate a random 6-digit OTP code
  generateOtpCode(): string {
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    return code;
  }

  async sendOtp(phoneNumber: string): Promise<{ id: number; phoneNumber: string; code: string; createdAt: Date }>{
    const code = this.generateOtpCode();
    const otp = this.otpRepository.create({ phoneNumber, code });
    const saved = await this.otpRepository.save(otp);
  
    const token = this.configService.get<string>('WHATSAPP_TOKEN');
    const phoneId = this.configService.get<string>('WHATSAPP_PHONE_ID');
   
    if (!token || !phoneId) {
      this.logger.log(`OTP sent to ${phoneNumber}: ${code}`);
      return saved;
    }
  
    try {
      const formattedPhone = phoneNumber.replace(/[+\s]/g, '');
      
      // Étape 1: Envoyer hello_world pour initier la conversation
      const url = `https://graph.facebook.com/v22.0/${phoneId}/messages`;
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          to: formattedPhone,
          type: 'template',
          template: {
            name: 'hello_world',
            language: {
              code: 'en_US'
            }
          }
        }),
      });
  
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        this.logger.error(`WhatsApp API error: ${response.status} ${JSON.stringify(errorData)}`);
        return saved;
      }
  
      const result = await response.json();
      this.logger.log(`WhatsApp message sent: ${JSON.stringify(result)}`);
  
      // Étape 2: Attendre 2 secondes puis envoyer l'OTP en texte
      // (Maintenant possible car la conversation est initiée)
     /*  await new Promise(resolve => setTimeout(resolve, 2000));
  
      const otpResponse = await fetch(url, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          to: formattedPhone,
          type: 'text',
          text: { 
            body: `Your verification code is: ${code}\nValid for 5 minutes.` 
          }
        }),
      });
  
      if (otpResponse.ok) {
        const otpResult = await otpResponse.json();
        this.logger.log(`OTP sent successfully: ${JSON.stringify(otpResult)}`);
      } else {
        const errorData = await otpResponse.json().catch(() => ({}));
        this.logger.error(`OTP send failed: ${JSON.stringify(errorData)}`);
      } */
  
    } catch (err) {
      this.logger.error(`Failed to call WhatsApp API: ${(err as Error).message}`);
    }
  
    return saved;
  }

  async getLatestOtp(phoneNumber: string): Promise<Otp | null> {
    return this.otpRepository.findOne({
      where: { phoneNumber },
      order: { createdAt: 'DESC' },
    });
  }
}
