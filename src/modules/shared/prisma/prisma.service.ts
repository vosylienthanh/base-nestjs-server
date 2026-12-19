import 'dotenv/config';

import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../../../generated/prisma/client.js';
import { ConfigService } from '../../config/config.service.js';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  constructor(configService: ConfigService) {
    const databaseOptions = configService.DATABASE_OPTIONS;
    const adapter = new PrismaPg(
      {
        connectionString: databaseOptions.databaseUrl,
        max: databaseOptions.connectionLimit,
        connectionTimeoutMillis: databaseOptions.poolTimeoutMs,
      },
      {
        schema: databaseOptions.schema,
      },
    );
    super({ adapter });
  }

  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
