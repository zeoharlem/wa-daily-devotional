<p align="center">
  <a href="http://nestjs.com/" target="blank"><img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" /></a>
</p>

[circleci-image]: https://img.shields.io/circleci/build/github/nestjs/nest/master?token=abc123def456
[circleci-url]: https://circleci.com/gh/nestjs/nest

  <p align="center">A progressive <a href="http://nodejs.org" target="_blank">Node.js</a> framework for building efficient and scalable server-side applications.</p>
    <p align="center">
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/v/@nestjs/core.svg" alt="NPM Version" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/l/@nestjs/core.svg" alt="Package License" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/dm/@nestjs/common.svg" alt="NPM Downloads" /></a>
<a href="https://circleci.com/gh/nestjs/nest" target="_blank"><img src="https://img.shields.io/circleci/build/github/nestjs/nest/master" alt="CircleCI" /></a>
<a href="https://coveralls.io/github/nestjs/nest?branch=master" target="_blank"><img src="https://coveralls.io/repos/github/nestjs/nest/badge.svg?branch=master#9" alt="Coverage" /></a>
<a href="https://discord.gg/G7Qnnhy" target="_blank"><img src="https://img.shields.io/badge/discord-online-brightgreen.svg" alt="Discord" /></a>
<a href="https://opencollective.com/nest#backer" target="_blank"><img src="https://opencollective.com/nest/backers/badge.svg" alt="Backers" /></a>
<a href="https://opencollective.com/nest#sponsor" target="_blank"><img src="https://opencollective.com/nest/sponsors/badge.svg" alt="Sponsors" /></a>
</p>

## Description

[Nest](https://github.com/nestjs/nest) framework TypeScript starter repository.

## Project setup

```bash
pnpm install
```

## Compile and run the project

```bash
# development
pnpm start

# watch mode
pnpm start:dev

# production mode
pnpm start:prod
```

## Run tests

```bash
pnpm test
pnpm test:e2e
pnpm test:cov
```

## Resources

Check out the [NestJS documentation](https://docs.nestjs.com).

## WhatsApp recipients

The daily devotional can be sent to the configured WhatsApp groups and to individual WhatsApp numbers. Individual recipients are optional and are configured with the `WHATSAPP_PHONE_NUMBERS` environment variable.

Add the following to your deployment environment or local `.env` file:

```env
WHATSAPP_PHONE_NUMBERS=2348012345678,2348098765432
```

- Use international phone-number format, including the country calling code.
- Enter digits only (do not include `+`, spaces, brackets, or hyphens).
- For Nigerian numbers, use `234` followed by the number without its leading local `0`.
- Separate multiple recipients with commas.
- Leave the variable unset or empty to disable individual delivery. Existing group delivery is unaffected.

Individual delivery has its own use case and scheduler, independent of group delivery. Both schedulers use NestJS `@nestjs/schedule` and the `@Cron` decorator. The existing group schedule remains 5:00 AM Africa/Lagos, while individual delivery runs at 6:00 AM Africa/Lagos. The two schedules are separate so they can be adjusted independently in their respective scheduler classes.

The application checks each number with WhatsApp before sending. Numbers that are invalid or are not registered on WhatsApp are logged and skipped. A failure for one individual recipient does not stop delivery to the remaining individual recipients.
