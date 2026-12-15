import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard';
import type { AuthedRequest } from '../auth/auth.guard';
import { EntriesService } from './entries.service';
import { CreateEntryDto, ListEntriesDto, UpdateEntryDto } from './training.dto';

@UseGuards(AuthGuard)
@Controller('entries')
export class EntriesController {
  constructor(private readonly entries: EntriesService) {}

  @Get()
  list(@Req() req: AuthedRequest, @Query() q: ListEntriesDto) {
    return this.entries.list(req.user!.id, q);
  }

  @Post()
  create(@Req() req: AuthedRequest, @Body() dto: CreateEntryDto) {
    return this.entries.create(req.user!.id, dto);
  }

  @Patch(':id')
  update(
    @Req() req: AuthedRequest,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateEntryDto,
  ) {
    return this.entries.update(req.user!.id, id, dto);
  }

  @HttpCode(204)
  @Delete(':id')
  remove(@Req() req: AuthedRequest, @Param('id', ParseUUIDPipe) id: string) {
    return this.entries.remove(req.user!.id, id);
  }
}
