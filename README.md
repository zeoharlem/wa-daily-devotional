<p align="center">
  <a href="http://nestjs.com/" target="blank"><img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" /></a>
</p>

[circleci-image]: https://img.shields.io/circleci/build/github/nestjs/nest/master?token=abc123def456
[circleci-url]: https://circleci.com/gh/nestjs/nest

  <p align="center">A progressive <a href="http://nodejs.org" target="_blank">Node.js</a> framework for building efficient and scalable server-side applications.</p>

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

The application checks each number with WhatsApp before sending. Numbers that are invalid or are not registered on WhatsApp are logged and skipped. A failure for one recipient does not stop delivery to the other configured groups or numbers.

## Resources

- [NestJS Documentation](https://docs.nestjs.com)
- [NestJS Discord](https://discord.gg/G7Qnnhy)

## License

Nest is [MIT licensed](https://github.com/nestjs/nest/blob/master/LICENSE).
