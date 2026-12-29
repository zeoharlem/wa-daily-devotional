import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SchedulerRegistry } from '@nestjs/schedule';
import { CronJob } from 'cron';
import { SendDailyDevotionalToPhoneNumbersUseCase } from '../application/devotional/usecases/send-daily-devotional-to-phone-numbers.usecase';

@Injectable()
export class IndividualDevotionalScheduler implements OnModuleInit {
  private readonly logger = new Logger(IndividualDevotionalScheduler.name);

  constructor(
    private readonly configService: ConfigService,
    private readonly schedulerRegistry: SchedulerRegistry,
    private readonly sendToPhoneNumbers: SendDailyDevotionalToPhoneNumbersUseCase,
  ) {}

  onModuleInit(): void {
    const cronExpression =
      this.configService.get<string>('WHATSAPP_PHONE_NUMBERS_CRON') ??
      '0 6 * * *';

    const job = new CronJob(
      cronExpression,
      () => {
        void this.handleIndividualDailyDevotional();
      },
      null,
      false,
      'Africa/Lagos',
    );

    this.schedulerRegistry.addCronJob('individual-daily-devotional', job);
    job.start();

    this.logger.log(
      `Individual devotional delivery scheduled with "${cronExpression}" (Africa/Lagos).`,
    );
  }

  async handleIndividualDailyDevotional(): Promise<void> {
    await this.sendToPhoneNumbers.execute();
  }
}
