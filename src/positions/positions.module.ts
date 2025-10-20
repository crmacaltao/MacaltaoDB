import { Module } from '@nestjs/common';
import { PositionsController } from './positions.controller';
import { PositionsService } from './positions.service';
import { DatabaseService } from '../database/database.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Module({
  controllers: [PositionsController],
  providers: [PositionsService, DatabaseService, JwtAuthGuard],
})
export class PositionsModule {}
