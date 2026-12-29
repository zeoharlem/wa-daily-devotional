import { DeliverDailyDevotionalUseCase } from '../application/devotional/usecases/deliver-daily-devotional.usecase';
import { Injectable } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';

@Injectable()
export class DevotionalScheduler {
  constructor(
    private readonly deliverDailyDevotional: DeliverDailyDevotionalUseCase,
  ) {}

  /** @Cron('0 6 * * *'): 6AM cronjob **/
  @Cron('0 5 * * *', { timeZone: 'Africa/Lagos' })
  async handleDailyDevotional() {
    await this.deliverDailyDevotional.execute();
  }
}
