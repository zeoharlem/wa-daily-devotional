import { DevotionalRepository } from '../../../domain/devotional/devotional.repository';
import { Inject, Injectable, Logger } from '@nestjs/common';
import { WhatsappService } from '../../../infrastructure/whatsapp/whatsapp.service';
import { ExtractDevotionalTextUseCase } from './extract-devotional-text.usecase';
import * as fs from 'fs';
import * as path from 'path';
import { HttpService } from '@nestjs/axios';

@Injectable()
export class SendDailyDevotionalUseCase {
  private readonly logger = new Logger(SendDailyDevotionalUseCase.name);

  constructor(
    @Inject('DevotionalRepository')
    private readonly devotionalRepo: DevotionalRepository,
    private readonly httpService: HttpService,
    private readonly extractDevotional: ExtractDevotionalTextUseCase,
    private readonly whatsapp: WhatsappService,
  ) {}

  async execute(date?: string) {
    let imageBuffer: Buffer | undefined;

    try {
      await this.whatsapp.ensureReady();
      const today = date ?? new Date().toISOString().split('T')[0];
      const devotional = await this.devotionalRepo.findDevotionalByDate(today);

      if (!devotional) return;

      imageBuffer = await this.downloadImageBuffer(devotional.imagePath);
      const baseCap = await this.extractDevotional.execute(imageBuffer);

      /*
       * Keep group IDs configured separately, as they are today. Individual
       * recipients are configured through WHATSAPP_PHONE_NUMBERS in .env.
       */
      const whatsAppGroupIds: Record<string, string | undefined> = {
        PERAZIM_1: process.env.PERAZIM_1_WHATSAPP_GROUP,
        PERAZIM_2: process.env.PERAZIM_2_WHATSAPP_GROUP,
        TCC_LEADERS: process.env.TCC_LEADERS_WHATSAPP_GROUP,
        TCC_OLOGUNERU: process.env.TCC_OLOGUNERU_WHATSAPP_GROUP,
        PROFESSIONALS: process.env.PROFESSIONALS_WHATSAPP_GROUP,
        WAMI_ORDAINED_MINISTER:
          process.env.WAMI_ORDAINED_MINISTER_WHATSAPP_GROUP,
        TRIUMPHANT_NATION_TN: process.env.TRIUMPHANT_NATION_TN_WHATSAPP_GROUP,
        TRIUMPHANT_NATION_UK: process.env.TRIUMPHANT_NATION_UK_WHATSAPP_GROUP,
      };

      for (const [groupKey, groupId] of Object.entries(whatsAppGroupIds)) {
        if (!groupId) continue;

        const caption = this.captionBuilder(baseCap, groupKey);

        this.logger.log(`Sending devotional to group: ${groupKey}`);

        try {
          await this.whatsapp.sendSingleGroupMessage(
            groupId,
            imageBuffer,
            caption,
          );
        } catch (error) {
          this.logger.error(
            `Failed to send devotional to group ${groupKey}; continuing with other recipients.`,
            error instanceof Error ? error.stack : String(error),
          );
        }

        // Keep the existing randomized delay between recipient sends.
        await this.delay(20_000 + Math.floor(Math.random() * 5000));
      }

      const phoneNumbers = this.getConfiguredPhoneNumbers();

      if (phoneNumbers.length > 0) {
        this.logger.log(
          `Starting individual devotional delivery for ${phoneNumbers.length} configured phone number(s).`,
        );
      }

      for (const phoneNumber of phoneNumbers) {
        try {
          this.logger.log(
            `Sending devotional to individual WhatsApp recipient ending in ${phoneNumber.slice(-4)}.`,
          );

          await this.whatsapp.sendSinglePhoneMessage(
            phoneNumber,
            imageBuffer,
            this.personalCaptionBuilder(baseCap),
          );
        } catch (error) {
          this.logger.error(
            `Failed to send devotional to individual recipient ending in ${phoneNumber.slice(-4)}; continuing with other recipients.`,
            error instanceof Error ? error.stack : String(error),
          );
        }

        // Avoid sending a burst of messages from the WhatsApp account.
        await this.delay(20_000 + Math.floor(Math.random() * 5000));
      }
    } catch (e) {
      this.logger.error('Devotional automation failed:', e);
    } finally {
      await this.whatsapp.destroyClient();

      if (imageBuffer) {
        imageBuffer.fill(0);
        imageBuffer = null;
        this.logger.log('Memory buffer cleared.');
      }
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

      if (!phoneNumber) continue;

      if (!/^\d{8,15}$/.test(phoneNumber) || phoneNumber.startsWith('0')) {
        this.logger.warn(
          `Skipping invalid WHATSAPP_PHONE_NUMBERS entry ending in ${phoneNumber.slice(-4)}. Use international format without a leading zero.`,
        );
        continue;
      }

      uniqueNumbers.add(phoneNumber);
    }

    return [...uniqueNumbers];
  }

  private async downloadImageBuffer(url: string): Promise<Buffer> {
    const response = await this.httpService.axiosRef.get(url, {
      responseType: 'arraybuffer',
    });
    return Buffer.from(response.data);
  }

  private async downloadByImagePath(url: string): Promise<string> {
    const response = await this.httpService.axiosRef.get(url, {
      responseType: 'arraybuffer',
    });

    const tempDir = path.join(process.cwd(), 'tmp');
    if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir);

    const filePath = path.join(tempDir, `devotional-${Date.now()}.jpg`);

    fs.writeFileSync(filePath, response.data);

    return filePath;
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  private personalCaptionBuilder(baseCaption: string): string {
    return `Good morning 🙏

${baseCaption}

Have a blessed day ahead. Remain blessed and fruitful 🌿`;
  }

  private captionBuilder(baseCaption: string, groupKey: string): string {
    const introMap: Record<string, string[]> = {
      PERAZIM_1: [
        'Good morning Perazim family 🙏',
        'Grace and peace to you, Perazim family 🌅',
      ],
      PERAZIM_2: ['Blessed morning everyone 🌤️', 'Good morning dear family 🙏'],
      TCC_LEADERS: [
        'Good morning leaders 🙏',
        'Grace-filled morning, leaders 🌅',
      ],
      TCC_OLOGUNERU: [
        'Good morning church family 🙏',
        'Blessed morning to us all 🌤️',
      ],
      PROFESSIONALS: [
        'Good morning dear professionals 🙏',
        'Wishing you a productive day ahead 🌅',
      ],
      WAMI_ORDAINED_MINISTER: [
        'Good morning dear Ministers of God 🙏',
        'Grace and peace to you 🌅',
      ],
      TRIUMPHANT_NATION_TN: [
        'Good morning TRIUMPHANT NATION TNT family 🙏',
        'Grace-filled morning, TRIUMPHANT NATION TN family 🌅',
      ],
      TRIUMPHANT_NATION_UK: [
        'Good morning TRIUMPHANT NATION UK family 🙏',
        'Grace-filled morning, TRIUMPHANT NATION UK family 🌅',
      ],
    };

    const outroMap: Record<string, string[]> = {
      default: [
        'Have a blessed day ahead 🙏',
        'Remain blessed and fruitful 🌿',
      ],
      leaders: [
        'May God grant you wisdom today 🙏',
        'Strength and grace for leadership today 🌿',
      ],
    };

    const pickRandom = (arr: string[]) =>
      arr[Math.floor(Math.random() * arr.length)];

    const intro = introMap[groupKey]
      ? pickRandom(introMap[groupKey])
      : 'Good morning 🙏';

    const outro =
      groupKey === 'TCC_LEADERS'
        ? pickRandom(outroMap.leaders)
        : pickRandom(outroMap.default);

    return `${intro}\n\n${baseCaption}\n\n${outro}`;
  }
}
