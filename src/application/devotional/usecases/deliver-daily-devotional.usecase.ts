import { Inject, Injectable, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { DevotionalRepository } from '../../../domain/devotional/devotional.repository';
import { WhatsappService } from '../../../infrastructure/whatsapp/whatsapp.service';
import { ExtractDevotionalTextUseCase } from './extract-devotional-text.usecase';
import { SendDailyDevotionalUseCase } from './send-daily-devotional.usecase';
import { SendDailyDevotionalToPhoneNumbersUseCase } from './send-daily-devotional-to-phone-numbers.usecase';

@Injectable()
export class DeliverDailyDevotionalUseCase {
  private readonly logger = new Logger(DeliverDailyDevotionalUseCase.name);

  constructor(
    @Inject('DevotionalRepository')
    private readonly devotionalRepo: DevotionalRepository,
    private readonly httpService: HttpService,
    private readonly extractDevotional: ExtractDevotionalTextUseCase,
    private readonly whatsapp: WhatsappService,
    private readonly sendToGroups: SendDailyDevotionalUseCase,
    private readonly sendToPhoneNumbers: SendDailyDevotionalToPhoneNumbersUseCase,
  ) {}

  async execute(date?: string): Promise<void> {
    let imageBuffer: Buffer | undefined;
    let whatsappReady = false;
    try {
      const devotionalDate = date ?? new Date().toISOString().split('T')[0];
      const devotional =
        await this.devotionalRepo.findDevotionalByDate(devotionalDate);
      if (!devotional) {
        this.logger.warn(
          `No devotional found for ${devotionalDate}; skipping delivery.`,
        );
        return;
      }
      const response = await this.httpService.axiosRef.get(
        devotional.imagePath,
        {
          responseType: 'arraybuffer',
        },
      );
      imageBuffer = Buffer.from(response.data);
      const baseCaption = await this.extractDevotional.execute(imageBuffer);
      await this.whatsapp.ensureReady();
      whatsappReady = true;

      try {
        await this.sendToGroups.executePrepared(imageBuffer, baseCaption);
      } catch (error) {
        this.logger.error(
          'Group devotional delivery failed; continuing with individual recipients.',
          error instanceof Error ? error.stack : String(error),
        );
      }

      try {
        await this.sendToPhoneNumbers.executePrepared(imageBuffer, baseCaption);
      } catch (error) {
        this.logger.error(
          'Individual devotional delivery failed.',
          error instanceof Error ? error.stack : String(error),
        );
      }
    } catch (error) {
      this.logger.error(
        'Daily devotional preparation or delivery failed.',
        error instanceof Error ? error.stack : String(error),
      );
    } finally {
      if (whatsappReady) await this.whatsapp.destroyClient();
      if (imageBuffer) {
        imageBuffer.fill(0);
        this.logger.log('Shared devotional image buffer cleared.');
      }
    }
  }
}
