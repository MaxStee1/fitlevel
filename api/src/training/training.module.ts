import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { EntriesController } from './entries.controller';
import { EntriesService } from './entries.service';
import { ExercisesController } from './exercises.controller';
import { ExercisesService } from './exercises.service';

@Module({
  imports: [AuthModule],
  controllers: [ExercisesController, EntriesController],
  providers: [ExercisesService, EntriesService],
})
export class TrainingModule {}
