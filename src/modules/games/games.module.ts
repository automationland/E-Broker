import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { GamesService } from './games.service';
import { GamesController } from './games.controller';
import { GameResult, GameResultSchema } from './schemas/game-result.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: GameResult.name, schema: GameResultSchema },
    ]),
  ],
  controllers: [GamesController],
  providers: [GamesService],
  exports: [MongooseModule],
})
export class GamesModule {}
