import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableShutdownHooks();

  //const port = process.env.PORT || 3000;
  await app.listen(3005);
  console.log(`Application running at ${await app.getUrl()}`);
}

bootstrap();
