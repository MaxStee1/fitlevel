import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard';
import type { AuthedRequest } from '../auth/auth.guard';
import { ExercisesService } from './exercises.service';
import { CreateExerciseDto } from './training.dto';

@UseGuards(AuthGuard)
@Controller('exercises')
export class ExercisesController {
  constructor(private readonly exercises: ExercisesService) {}

  @Get()
  list(@Req() req: AuthedRequest) {
    return this.exercises.list(req.user!.id);
  }

  @Post()
  create(@Req() req: AuthedRequest, @Body() dto: CreateExerciseDto) {
    return this.exercises.create(req.user!.id, dto);
  }
}
