import { Module } from '@nestjs/common';
import { DeliverDailyDevotionalUseCase } from './devotional/usecases/deliver-daily-devotional.usecase';
import { SendDailyDevotionalUseCase } from './devotional/usecases/send-daily-devotional.usecase';
import { SendDailyDevotionalToPhoneNumbersUseCase } from './devotional/usecases/send-daily-devotional-to-phone-numbers.usecase';
import { ExtractDevotionalTextUseCase } from './devotional/usecases/extract-devotional-text.usecase';
import { FirestoreDevotionalRepository } from '../infrastructure/firestore/firestore.respository';
import { AiModule } from '../infrastructure/ai/ai.module';
import { HttpModule } from '@nestjs/axios';
import { WhatsappModule } from '../infrastructure/whatsapp/whatsapp.module';
import { FirestoreModule } from '../infrastructure/firestore/firestore.module';
import { GetGroupIdByNameUseCase } from './devotional/usecases/get-group-id-by-name.usecase';
import { TargetSendDailyDevotionalUseCase } from './devotional/usecases/target-send-daily-devotional.usecase';

@Module({
  imports: [AiModule, HttpModule, WhatsappModule, FirestoreModule],
  providers: [
    DeliverDailyDevotionalUseCase,
    SendDailyDevotionalUseCase,
    SendDailyDevotionalToPhoneNumbersUseCase,
    ExtractDevotionalTextUseCase,
    GetGroupIdByNameUseCase,
    TargetSendDailyDevotionalUseCase,
    {
      provide: 'DevotionalRepository',
      useClass: FirestoreDevotionalRepository,
    },
  ],
  exports: [
    DeliverDailyDevotionalUseCase,
    SendDailyDevotionalUseCase,
    SendDailyDevotionalToPhoneNumbersUseCase,
    GetGroupIdByNameUseCase,
    TargetSendDailyDevotionalUseCase,
  ],
})
export class DevotionalModule {}
