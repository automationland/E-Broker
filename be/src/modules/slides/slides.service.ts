import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreateSlideDto } from './dto/create-slide.dto';
import { UpdateSlideDto } from './dto/update-slide.dto';
import { ReorderSlidesDto } from './dto/reorder-slides.dto';
import { Slide, SlideDocument } from './schemas/slide.schema';
import { ErrorCode } from '../../shared/constants/error-code.enum';

@Injectable()
export class SlidesService {
  constructor(
    @InjectModel(Slide.name) private slideModel: Model<SlideDocument>,
  ) {}

  async create(createSlideDto: CreateSlideDto): Promise<Slide> {
    const createdSlide = new this.slideModel(createSlideDto);
    return createdSlide.save();
  }

  async findAll(courseId?: string, lessonId?: string): Promise<Slide[]> {
    const filter: Record<string, any> = {};
    if (courseId) filter.courseId = courseId;
    if (lessonId) filter.lessonId = lessonId;

    return this.slideModel.find(filter).sort({ order: 1 }).exec();
  }

  async findOne(id: string): Promise<Slide> {
    const slide = await this.slideModel.findById(id).exec();
    if (!slide) {
      throw new NotFoundException(ErrorCode.SLIDE_NOT_FOUND);
    }
    return slide;
  }

  async update(id: string, updateSlideDto: UpdateSlideDto): Promise<Slide> {
    const updatedSlide = await this.slideModel
      .findByIdAndUpdate(id, updateSlideDto, { new: true })
      .exec();
    if (!updatedSlide) {
      throw new NotFoundException(ErrorCode.SLIDE_NOT_FOUND);
    }
    return updatedSlide;
  }

  async remove(id: string): Promise<Slide> {
    const deletedSlide = await this.slideModel.findByIdAndDelete(id).exec();
    if (!deletedSlide) {
      throw new NotFoundException(ErrorCode.SLIDE_NOT_FOUND);
    }
    return deletedSlide;
  }

  async reorder(
    reorderSlidesDto: ReorderSlidesDto,
  ): Promise<{ success: boolean }> {
    const { slideIds, courseId, lessonId } = reorderSlidesDto;

    const bulkOps = slideIds.map((slideId, index) => {
      const filter: Record<string, any> = { _id: slideId, courseId };
      if (lessonId) filter.lessonId = lessonId;

      return {
        updateOne: {
          filter,
          update: { $set: { order: index } },
        },
      };
    });

    if (bulkOps.length > 0) {
      await this.slideModel.bulkWrite(bulkOps);
    }
    return { success: true };
  }
}
