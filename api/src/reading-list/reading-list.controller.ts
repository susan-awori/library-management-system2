import { Controller, Delete, Get, Param, Post, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { JwtPayload } from '../auth/auth.types';
import { ReadingListService } from './reading-list.service';

interface AuthenticatedRequest {
  user: JwtPayload;
}

@Controller('reading-list')
@UseGuards(JwtAuthGuard)
export class ReadingListController {
  constructor(private readonly readingListService: ReadingListService) {}

  @Get()
  findMine(@Req() request: AuthenticatedRequest) {
    return this.readingListService.findMine(request.user.sub);
  }

  @Post(':bookId')
  add(@Req() request: AuthenticatedRequest, @Param('bookId') bookId: string) {
    return this.readingListService.add(request.user.sub, bookId);
  }

  @Delete(':bookId')
  remove(@Req() request: AuthenticatedRequest, @Param('bookId') bookId: string): Promise<void> {
    return this.readingListService.remove(request.user.sub, bookId);
  }
}
