import { Body, Controller, Get, Param, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { JwtPayload } from '../auth/auth.types';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';
import { BorrowRequestsService } from './borrow-requests.service';

interface AuthenticatedRequest {
  user: JwtPayload;
}

@Controller('borrow-requests')
@UseGuards(JwtAuthGuard)
export class BorrowRequestsController {
  constructor(private readonly borrowRequestsService: BorrowRequestsService) {}

  @Post()
  @UseGuards(RolesGuard)
  @Roles(UserRole.PATRON)
  create(@Req() request: AuthenticatedRequest, @Body() dto: CreateBorrowRequestDto) {
    return this.borrowRequestsService.create(request.user.sub, dto.bookId);
  }

  @Get('mine')
  findMine(@Req() request: AuthenticatedRequest) {
    return this.borrowRequestsService.findMine(request.user.sub);
  }

  @Get()
  @UseGuards(RolesGuard)
  @Roles(UserRole.LIBRARIAN, UserRole.ADMIN)
  findAll() {
    return this.borrowRequestsService.findAll();
  }

  @Patch(':id/approve')
  @UseGuards(RolesGuard)
  @Roles(UserRole.LIBRARIAN, UserRole.ADMIN)
  approve(@Param('id') id: string) {
    return this.borrowRequestsService.approve(id);
  }

  @Patch(':id/reject')
  @UseGuards(RolesGuard)
  @Roles(UserRole.LIBRARIAN, UserRole.ADMIN)
  reject(@Param('id') id: string) {
    return this.borrowRequestsService.reject(id);
  }

  @Patch(':id/borrow')
  @UseGuards(RolesGuard)
  @Roles(UserRole.LIBRARIAN, UserRole.ADMIN)
  markBorrowed(@Param('id') id: string) {
    return this.borrowRequestsService.markBorrowed(id);
  }

  @Patch(':id/return')
  @UseGuards(RolesGuard)
  @Roles(UserRole.LIBRARIAN, UserRole.ADMIN)
  markReturned(@Param('id') id: string) {
    return this.borrowRequestsService.markReturned(id);
  }
}
