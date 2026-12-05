import { Module } from '@nestjs/common';
import { HealthController } from './health.controller';
import { AuthModule } from './auth/auth.module';
import { PrismaModule } from './prisma/prisma.module';
import { BooksModule } from './books/books.module';
import { GenresModule } from './genres/genres.module';
import { ReadingListModule } from './reading-list/reading-list.module';

@Module({
  imports: [PrismaModule, AuthModule, BooksModule, GenresModule, ReadingListModule],
  controllers: [HealthController]
})
export class AppModule {}
