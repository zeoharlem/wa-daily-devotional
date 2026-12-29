import { Injectable } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { SendDailyDevotionalToPhoneNumbersUseCase } from '../application/devotional/usecases/send-daily-devotional-to-phone-numbers.usecase';

@Injectable()
export class IndividualDevotionalScheduler {
  constructor(
    private readonly sendToPhoneNumbers: SendDailyDevotionalToPhoneNumbersUseCase,
  ) {}

  @Cron('0 6 * * *', { timeZone: 'Africa/Lagos' })
  async handleIndividualDailyDevotional() {
    await this.sendToPhoneNumbers.execute();
  }
}
