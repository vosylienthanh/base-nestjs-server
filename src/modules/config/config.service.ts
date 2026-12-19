import { Global } from '@nestjs/common';
import * as dotenv from 'dotenv';

@Global()
export class ConfigService {
  constructor() {
    const path = `${__dirname}/../../../.env`;
    // Use this to change env following NODE_ENV
    // if (this.NODE_ENV) {
    //   path = `${path}.${this.NODE_ENV}`;
    // }

    dotenv.config({
      path,
    });
  }

  get PORT(): number {
    return Number(process.env.PORT || 3000);
  }

  get NODE_ENV(): string {
    return process.env.NODE_ENV || 'development';
  }

  get IS_DEVELOPMENT_MODE(): boolean {
    return process.env.IS_DEVELOPMENT_MODE === 'development';
  }

  get LOG_LEVEL(): string {
    return process.env.LOG_LEVEL || 'debug';
  }

  get DATABASE_OPTIONS() {
    const databaseUrl = process.env.DATABASE_URL || '';
    const params = new URL(databaseUrl).searchParams;

    return {
      databaseUrl,
      schema: params.get('schema') || undefined,
      connectionLimit: Number(params.get('connection_limit')) || undefined,
      poolTimeoutMs: Number(params.get('pool_timeout')) * 1000 || undefined,
    };
  }

  get SALT_ROUNDS(): number {
    return Number(process.env.SALT_ROUNDS || 13);
  }

  get ENCRYPTION_KEY(): string {
    return process.env.ENCRYPTION_KEY || '';
  }
}

export const configService = new ConfigService();
