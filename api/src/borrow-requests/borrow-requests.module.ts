import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { BorrowRequestsController } from './borrow-requests.controller';
import { BorrowRequestsService } from './borrow-requests.service';
import { WaitlistModule } from '../waitlist/waitlist.module';

@Module({
  imports: [AuthModule, WaitlistModule],
  controllers: [BorrowRequestsController],
  providers: [BorrowRequestsService]
})
export class BorrowRequestsModule {}
