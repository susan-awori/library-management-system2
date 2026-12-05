import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSpaceDto } from './dto/create-space.dto';

@Injectable()
export class SpacesService {
  constructor(private readonly prisma: PrismaService) {}

  findActive() {
    return this.prisma.space.findMany({
      where: { isActive: true },
      orderBy: { name: 'asc' }
    });
  }

  create(dto: CreateSpaceDto) {
    return this.prisma.space.create({
      data: { name: dto.name.trim(), capacity: dto.capacity, description: dto.description.trim() }
    });
  }
}
