import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiCreatedResponse,
  ApiOkResponse,
} from '@nestjs/swagger';
import { GamesService } from './games.service';
import { CreateGameDto } from './dto/create-game.dto';
import { UpdateGameDto } from './dto/update-game.dto';
import {
  SwaggerBadRequestResponse,
  SwaggerNotFoundResponse,
} from 'src/shared/decorators/swagger-response.decorator';

@ApiTags('Games')
@Controller('games')
export class GamesController {
  constructor(private readonly gamesService: GamesService) {}

  @Post()
  @ApiOperation({ summary: 'Tạo game kết quả mới' })
  @ApiCreatedResponse({ description: 'Tạo thành công' })
  @SwaggerBadRequestResponse('Dữ liệu không hợp lệ')
  create(@Body() createGameDto: CreateGameDto) {
    return this.gamesService.create(createGameDto);
  }

  @Get()
  @ApiOperation({ summary: 'Lấy các games' })
  @ApiOkResponse({ description: 'Trả về danh sách games' })
  findAll() {
    return this.gamesService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Lấy chi tiết game' })
  @ApiOkResponse({ description: 'Chi tiết game' })
  @SwaggerNotFoundResponse('Không tìm thấy game', 'GAME_NOT_FOUND')
  findOne(@Param('id') id: string) {
    return this.gamesService.findOne(+id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Cập nhật nội dung game' })
  @ApiOkResponse({ description: 'Game đã được cập nhật' })
  @SwaggerNotFoundResponse('Không tìm thấy game', 'GAME_NOT_FOUND')
  update(@Param('id') id: string, @Body() updateGameDto: UpdateGameDto) {
    return this.gamesService.update(+id, updateGameDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Xóa game' })
  @ApiOkResponse({ description: 'Đã xóa game' })
  @SwaggerNotFoundResponse('Không tìm thấy game', 'GAME_NOT_FOUND')
  remove(@Param('id') id: string) {
    return this.gamesService.remove(+id);
  }
}
