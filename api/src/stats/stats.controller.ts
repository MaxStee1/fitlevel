import { Controller, Get, Query, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard';
import type { AuthedRequest } from '../auth/auth.guard';
import { OverviewQueryDto } from './stats.dto';
import { StatsService } from './stats.service';

@UseGuards(AuthGuard)
@Controller('stats')
export class StatsController {
  constructor(private readonly stats: StatsService) {}

  @Get('muscles')
  muscles(@Req() req: AuthedRequest, @Query() q: OverviewQueryDto) {
    return this.stats.muscles(req.user!.id, q.today);
  }

  @Get('overview')
  overview(@Req() req: AuthedRequest, @Query() q: OverviewQueryDto) {
    return this.stats.overview(req.user!.id, q.today);
  }

  @Get('exercises')
  exercises(@Req() req: AuthedRequest) {
    return this.stats.exercises(req.user!.id);
  }
}
