import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiQuery,
  ApiCreatedResponse,
  ApiOkResponse,
} from '@nestjs/swagger';
import { SlidesService } from './slides.service';
import { CreateSlideDto } from './dto/create-slide.dto';
import { UpdateSlideDto } from './dto/update-slide.dto';
import { ReorderSlidesDto } from './dto/reorder-slides.dto';
import { Slide } from './schemas/slide.schema';
import {
  SwaggerBadRequestResponse,
  SwaggerNotFoundResponse,
} from 'src/shared/decorators/swagger-response.decorator';

@ApiTags('Slides')
@Controller('slides')
export class SlidesController {
  constructor(private readonly slidesService: SlidesService) {}

  @Post()
  @ApiOperation({ summary: 'Tạo slide mới' })
  @ApiCreatedResponse({ description: 'Slide được tạo thành công', type: Slide })
  @ApiCreatedResponse({ description: 'Slide được tạo thành công', type: Slide })
  @SwaggerBadRequestResponse(
    'Data không đúng chuẩn mảng elements/triggers (Validation Error)',
    ['type should not be empty'],
  )
  create(@Body() createSlideDto: CreateSlideDto) {
    return this.slidesService.create(createSlideDto);
  }

  @Get()
  @ApiOperation({
    summary: 'Lấy tất cả các slide trong một khóa học hoặc bài học cụ thể',
  })
  @ApiOkResponse({
    description: 'Trả về mảng Slide Array',
    type: [Slide],
  })
  @ApiQuery({ name: 'courseId', required: false, type: String })
  @ApiQuery({ name: 'lessonId', required: false, type: String })
  findAll(
    @Query('courseId') courseId?: string,
    @Query('lessonId') lessonId?: string,
  ) {
    return this.slidesService.findAll(courseId, lessonId);
  }

  @Patch('reorder')
  @ApiOperation({
    summary:
      'Đổi và sắp xếp lại thứ tự (order) các slide (Thích hợp cho UI Kéo thả)',
  })
  @ApiOkResponse({
    description: 'Thứ tự đã được cập nhật bằng BulkWrite',
    schema: { example: { success: true } },
  })
  reorder(@Body() reorderSlidesDto: ReorderSlidesDto) {
    return this.slidesService.reorder(reorderSlidesDto);
  }

  @Get(':id')
  @ApiOperation({
    summary:
      'Lấy chi tiết một slide (Content JSON bao gồm Elements, Triggers, Animations)',
  })
  @ApiOkResponse({
    description: 'Trả về Object Slide',
    type: Slide,
  })
  @ApiOkResponse({
    description: 'Trả về Object Slide',
    type: Slide,
  })
  @SwaggerNotFoundResponse('Không tìm thấy Slide', 'SLIDE_NOT_FOUND')
  findOne(@Param('id') id: string) {
    return this.slidesService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Cập nhật lại cấu trúc/Nội dung của một Slide' })
  @ApiOkResponse({ description: 'Slide đã cập nhật', type: Slide })
  @ApiOkResponse({ description: 'Slide đã cập nhật', type: Slide })
  @SwaggerNotFoundResponse('Không tìm thấy Slide', 'SLIDE_NOT_FOUND')
  update(@Param('id') id: string, @Body() updateSlideDto: UpdateSlideDto) {
    return this.slidesService.update(id, updateSlideDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Xóa Slide khỏi hệ thống' })
  @ApiOkResponse({ description: 'Đã xóa Slide' })
  @ApiOkResponse({ description: 'Đã xóa Slide' })
  @SwaggerNotFoundResponse('Không tìm thấy Slide', 'SLIDE_NOT_FOUND')
  remove(@Param('id') id: string) {
    return this.slidesService.remove(id);
  }
}
