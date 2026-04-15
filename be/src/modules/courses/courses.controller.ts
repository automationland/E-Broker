import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import {
  SwaggerBadRequestResponse,
  SwaggerNotFoundResponse,
} from '../../shared/decorators/swagger-response.decorator';
import { CoursesService } from './courses.service';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';
import { UpdateCourseBrandingDto } from './dto/update-branding.dto';
import { GetCoursesDto } from './dto/get-courses.dto';
import { Course } from './schemas/course.schema';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { RolesGuard } from 'src/auth/guards/roles.guard';

@ApiTags('Courses')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('courses')
export class CoursesController {
  constructor(private readonly coursesService: CoursesService) {}

  @Post()
  @ApiOperation({ summary: 'Tạo khóa học mới' })
  @ApiCreatedResponse({
    description: 'Tạo thành công',
    type: Course,
  })
  @SwaggerBadRequestResponse(
    'Dữ liệu JSON gửi lên không hợp lệ (Validation Error)',
    ['title should not be empty', 'tenantId must be a string'],
  )
  create(@Body() createCourseDto: CreateCourseDto) {
    return this.coursesService.create(createCourseDto);
  }

  @Get()
  @ApiOperation({ summary: 'Lấy danh sách khóa học (hỗ trợ phân trang)' })
  @ApiOkResponse({
    description: 'Trả về mảng khóa học kèm phân trang',
    type: [Course],
  })
  findAll(@Query() query: GetCoursesDto) {
    return this.coursesService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Lấy chi tiết cấu hình 1 khóa học' })
  @ApiOkResponse({
    description: 'Trả về toàn bộ thông tin khóa học',
    type: Course,
  })
  @SwaggerNotFoundResponse('Không tìm thấy khóa học', 'COURSE_NOT_FOUND')
  findOne(@Param('id') id: string) {
    return this.coursesService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Cập nhật thông tin cơ bản khóa học' })
  @ApiOkResponse({
    description: 'Khóa học được cập nhật thành công',
    type: Course,
  })
  @SwaggerNotFoundResponse('Không tìm thấy khóa học', 'COURSE_NOT_FOUND')
  update(@Param('id') id: string, @Body() updateCourseDto: UpdateCourseDto) {
    return this.coursesService.update(id, updateCourseDto);
  }

  @Patch(':id/branding')
  @ApiOperation({
    summary:
      'Cập nhật bộ nhận diện thương hiệu (Logo, Theme Color) cho Course/Tenant',
  })
  @ApiOkResponse({
    description: 'Cập nhật Logo và/hoặc Theme Color thành công',
  })
  @SwaggerNotFoundResponse('Không tìm thấy khóa học', 'COURSE_NOT_FOUND')
  updateBranding(
    @Param('id') id: string,
    @Body() updateBrandingDto: UpdateCourseBrandingDto,
  ) {
    return this.coursesService.updateBranding(id, updateBrandingDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Xóa khóa học' })
  @ApiOkResponse({ description: 'Xóa thành công khóa học' })
  @SwaggerNotFoundResponse('Không tìm thấy khóa học để xóa', 'COURSE_NOT_FOUND')
  remove(@Param('id') id: string) {
    return this.coursesService.remove(id);
  }
}
