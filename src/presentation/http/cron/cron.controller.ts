import { Controller, Post, Body } from '@nestjs/common';
import { SendDailyDevotionalUseCase } from '../../../application/devotional/usecases/send-daily-devotional.usecase';
import { GetGroupIdByNameUseCase } from '../../../application/devotional/usecases/get-group-id-by-name.usecase';
import { TargetSendDailyDevotionalUseCase } from '../../../application/devotional/usecases/target-send-daily-devotional.usecase';
import { SendDailyDevotionalToPhoneNumbersUseCase } from '../../../application/devotional/usecases/send-daily-devotional-to-phone-numbers.usecase';

export class SearchQuery {
  readonly value: string;
}

@Controller('cron')
export class CronController {
  constructor(
    private readonly sendDailyDevotional: SendDailyDevotionalUseCase,
    private readonly sendDailyDevotionalToPhoneNumbersUseCase: SendDailyDevotionalToPhoneNumbersUseCase,
    private readonly groupIdByNameUseCase: GetGroupIdByNameUseCase,
    private readonly targetSendDailyDevotionalUseCase: TargetSendDailyDevotionalUseCase,
  ) {}

  /* hit this endpoint if you are using http cronjob */
  @Post('devotional')
  async handleDailyDevotional() {
    await this.sendDailyDevotional.execute();
    return { status: 'ok' };
  }

  @Post('devotional/phones')
  async handlePhoneContactDevotional() {
    await this.sendDailyDevotionalToPhoneNumbersUseCase.execute();
    return { status: 'ok' };
  }

  @Post('devotional/find-group')
  async getGroupIdByName(@Body() query: SearchQuery) {
    await this.groupIdByNameUseCase.execute(query.value);
  }

  @Post('devotional/single-group')
  async handleSingleTargetDailyDevotional() {
    await this.targetSendDailyDevotionalUseCase.execute();
    return { status: 'ok' };
  }
}
