import { Inject, Injectable, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { DevotionalRepository } from '../../../domain/devotional/devotional.repository';
import { WhatsappService } from '../../../infrastructure/whatsapp/whatsapp.service';
import { ExtractDevotionalTextUseCase } from './extract-devotional-text.usecase';

@Injectable()
export class SendDailyDevotionalToPhoneNumbersUseCase {
  private readonly logger = new Logger(
    SendDailyDevotionalToPhoneNumbersUseCase.name,
  );

  constructor(
    @Inject('DevotionalRepository')
    private readonly devotionalRepo: DevotionalRepository,
    private readonly httpService: HttpService,
    private readonly extractDevotional: ExtractDevotionalTextUseCase,
    private readonly whatsapp: WhatsappService,
  ) {}

  async execute(date?: string): Promise<void> {
    let imageBuffer: Buffer | undefined;
    let whatsappInitialized = false;

    try {
      const phoneNumbers = this.getConfiguredPhoneNumbers();

      if (phoneNumbers.length === 0) {
        this.logger.log(
          'No individual WhatsApp recipients configured. Skipping phone delivery.',
        );
        return;
      }

      await this.whatsapp.ensureReady();
      whatsappInitialized = true;

      const today = date ?? new Date().toISOString().split('T')[0];
      const devotional = await this.devotionalRepo.findDevotionalByDate(today);

      if (!devotional) {
        this.logger.warn(`No devotional found for ${today}; skipping individual delivery.`);
        return;
      }

      const response = await this.httpService.axiosRef.get(
        devotional.imagePath,
        { responseType: 'arraybuffer' },
      );
      imageBuffer = Buffer.from(response.data);

      const caption = this.personalCaptionBuilder(
        await this.extractDevotional.execute(imageBuffer),
      );

      this.logger.log(
        `Starting individual devotional delivery for ${phoneNumbers.length} recipient(s).`,
      );

      for (const phoneNumber of phoneNumbers) {
        try {
          this.logger.log(
            `Sending devotional to individual recipient ending in ${phoneNumber.slice(-4)}.`,
          );

          await this.whatsapp.sendSinglePhoneMessage(
            phoneNumber,
            imageBuffer,
            caption,
          );
        } catch (error) {
          this.logger.error(
            `Failed to send devotional to individual recipient ending in ${phoneNumber.slice(-4)}; continuing with other recipients.`,
            error instanceof Error ? error.stack : String(error),
          );
        }

        // Keep individual sends spaced out rather than sending in a burst.
        await this.delay(20_000 + Math.floor(Math.random() * 5000));
      }
    } catch (error) {
      this.logger.error(
        'Individual devotional delivery failed.',
        error instanceof Error ? error.stack : String(error),
      );
    } finally {
      if (whatsappInitialized) {
        await this.whatsapp.destroyClient();
      }

      if (imageBuffer) {
        imageBuffer.fill(0);
        imageBuffer = undefined;
        this.logger.log('Individual delivery image buffer cleared.');
      }
    }
  }


  /** Deliver a prepared devotional without owning the WhatsApp client or buffer. */
  async executePrepared(imageBuffer: Buffer, baseCaption: string): Promise<void> {
    const phoneNumbers = this.getConfiguredPhoneNumbers();
    if (phoneNumbers.length === 0) {
      this.logger.log('No individual WhatsApp recipients configured. Skipping phone delivery.');
      return;
    }
    const caption = this.personalCaptionBuilder(baseCaption);
    this.logger.log(`Starting individual devotional delivery for ${phoneNumbers.length} recipient(s).`);
    for (const phoneNumber of phoneNumbers) {
      try {
        this.logger.log(`Sending devotional to individual recipient ending in ${phoneNumber.slice(-4)}.`);
        await this.whatsapp.sendSinglePhoneMessage(phoneNumber, imageBuffer, caption);
      } catch (error) {
        this.logger.error(
          `Failed to send devotional to individual recipient ending in ${phoneNumber.slice(-4)}; continuing with other recipients.`,
          error instanceof Error ? error.stack : String(error),
        );
      }
      await this.delay(20_000 + Math.floor(Math.random() * 5000));
    }
  }

  private getConfiguredPhoneNumbers(): string[] {
    const configuredNumbers = process.env.WHATSAPP_PHONE_NUMBERS;

    if (!configuredNumbers?.trim()) {
      return [];
    }

    const uniqueNumbers = new Set<string>();

    for (const entry of configuredNumbers.split(',')) {
      const phoneNumber = entry.trim().replace(/[^\d]/g, '');

      if (!phoneNumber) {
        continue;
      }

      if (!/^\d{8,15}$/.test(phoneNumber) || phoneNumber.startsWith('0')) {
        this.logger.warn(
          `Skipping invalid WHATSAPP_PHONE_NUMBERS entry ending in ${phoneNumber.slice(-4)}. Use international format with the country code and no leading zero.`,
        );
        continue;
      }

      uniqueNumbers.add(phoneNumber);
    }

    return [...uniqueNumbers];
  }

  private personalCaptionBuilder(baseCaption: string): string {
    return `Good morning 🙏

${baseCaption}

Have a blessed day ahead. Remain blessed and fruitful 🌿`;
  }

  private delay(milliseconds: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, milliseconds));
  }
}
