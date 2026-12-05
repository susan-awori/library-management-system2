import { Controller, Delete, Get, Param, Post, Req, UseGuards } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { JwtPayload } from '../auth/auth.types';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { WaitlistService } from './waitlist.service';

interface AuthenticatedRequest {
  user: JwtPayload;
}

@Controller()
@UseGuards(JwtAuthGuard)
export class WaitlistController {
  constructor(private readonly waitlistService: WaitlistService) {}

  @Post('books/:id/waitlist')
  @UseGuards(RolesGuard)
  @Roles(UserRole.PATRON)
  join(@Req() request: AuthenticatedRequest, @Param('id') bookId: string) {
    return this.waitlistService.join(request.user.sub, bookId);
  }

  @Delete('books/:id/waitlist')
  @UseGuards(RolesGuard)
  @Roles(UserRole.PATRON)
  cancel(@Req() request: AuthenticatedRequest, @Param('id') bookId: string): Promise<void> {
    return this.waitlistService.cancel(request.user.sub, bookId);
  }

  @Get('waitlist/mine')
  findMine(@Req() request: AuthenticatedRequest) {
    return this.waitlistService.findMine(request.user.sub);
  }

  @Get('waitlist')
  @UseGuards(RolesGuard)
  @Roles(UserRole.LIBRARIAN, UserRole.ADMIN)
  findAll() {
    return this.waitlistService.findAll();
  }
}
