import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { OtpModule } from './otp.module';

@Module({
  imports: [
    // Load environment variables from .env and make ConfigService global
    ConfigModule.forRoot({ isGlobal: true }),
    // Configure TypeORM with SQLite for local development
    TypeOrmModule.forRoot({
      type: 'sqlite',
      database: 'data.sqlite',
      autoLoadEntities: true,
      synchronize: true, // dev only
    }),
    OtpModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
