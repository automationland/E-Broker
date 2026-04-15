import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';
import { UpdateCourseBrandingDto } from './dto/update-branding.dto';
import { GetCoursesDto } from './dto/get-courses.dto';
import { Course, CourseDocument } from './schemas/course.schema';
import { ErrorCode } from 'src/shared/constants/error-code.enum';

@Injectable()
export class CoursesService {
  constructor(
    @InjectModel(Course.name) private courseModel: Model<CourseDocument>,
  ) {}

  async create(createCourseDto: CreateCourseDto): Promise<Course> {
    const createdCourse = new this.courseModel(createCourseDto);
    return createdCourse.save();
  }

  async findAll(query: GetCoursesDto) {
    const { page = 1, limit = 10 } = query;
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.courseModel
        .find()
        .select(
          '_id title thumbnail categoryId tags instructorId tenantId config.isPublished config.themeColor config.logo',
        )
        .skip(skip)
        .limit(limit)
        .exec(),
      this.courseModel.countDocuments().exec(),
    ]);

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: string): Promise<Course> {
    const course = await this.courseModel.findById(id).exec();
    if (!course) {
      throw new NotFoundException(ErrorCode.COURSE_NOT_FOUND);
    }
    return course;
  }

  async update(id: string, updateCourseDto: UpdateCourseDto): Promise<Course> {
    const existingCourse = await this.courseModel
      .findByIdAndUpdate(id, updateCourseDto, { new: true })
      .exec();
    if (!existingCourse) {
      throw new NotFoundException(ErrorCode.COURSE_NOT_FOUND);
    }
    return existingCourse;
  }

  async remove(id: string): Promise<Course> {
    const deletedCourse = await this.courseModel.findByIdAndDelete(id).exec();
    if (!deletedCourse) {
      throw new NotFoundException(ErrorCode.COURSE_NOT_FOUND);
    }
    return deletedCourse;
  }

  async updateBranding(
    id: string,
    updateBrandingDto: UpdateCourseBrandingDto,
  ): Promise<Course> {
    const updateQuery: Record<string, string> = {};
    if (updateBrandingDto.themeColor !== undefined) {
      updateQuery['config.themeColor'] = updateBrandingDto.themeColor;
    }
    if (updateBrandingDto.logo !== undefined) {
      updateQuery['config.logo'] = updateBrandingDto.logo;
    }

    const updatedCourse = await this.courseModel
      .findByIdAndUpdate(id, { $set: updateQuery }, { new: true })
      .exec();

    if (!updatedCourse) {
      throw new NotFoundException(ErrorCode.COURSE_NOT_FOUND);
    }
    return updatedCourse;
  }
}
