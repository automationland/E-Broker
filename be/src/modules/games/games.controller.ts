import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiCreatedResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { GamesService } from './games.service';
import { SubmitGameDto } from './dto/submit-game.dto';
import { SubmitGameResponseDto } from './dto/submit-game-response.dto';
import {
  SwaggerBadRequestResponse,
  SwaggerNotFoundResponse,
} from 'src/shared/decorators/swagger-response.decorator';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';

@ApiTags('Games')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('games')
export class GamesController {
  constructor(private readonly gamesService: GamesService) {}

  @Post('submit')
  @ApiOperation({
    summary: 'Nộp kết quả game',
    description:
      'Nhận câu trả lời, tự động tính điểm và lưu Game_Results. ' +
      'Hỗ trợ: Quiz, Match (mở rộng thêm các loại khác).',
  })
  @ApiCreatedResponse({
    description: 'Kết quả đã được tính và lưu thành công',
    type: SubmitGameResponseDto,
  })
  @SwaggerBadRequestResponse('Dữ liệu không hợp lệ', [
    'GAME_INVALID_SLIDE_TYPE',
    'GAME_NO_CONFIG',
    'GAME_MAX_ATTEMPTS_REACHED',
    'GAME_TIME_EXCEEDED',
  ])
  @SwaggerNotFoundResponse('Không tìm thấy slide', 'SLIDE_NOT_FOUND')
  async submit(
    @Body() submitGameDto: SubmitGameDto,
  ): Promise<SubmitGameResponseDto> {
    return this.gamesService.submitGame(submitGameDto);
  }
}
