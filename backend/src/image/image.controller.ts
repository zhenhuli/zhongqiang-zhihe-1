import {
  Controller,
  Get,
  Query,
  Param,
  Res,
  HttpStatus,
  NotFoundException,
  Header,
} from '@nestjs/common';
import { Response } from 'express';
import { ImageService } from './image.service';
import { ImageQueryDto } from './dto/image-query.dto';
import { ImageMetadata } from './interfaces/image-metadata.interface';

@Controller('image')
export class ImageController {
  constructor(private readonly imageService: ImageService) {}

  @Get('categories')
  getCategories() {
    return {
      success: true,
      data: this.imageService.getCategories(),
    };
  }

  @Get('list')
  getImages(@Query() query: ImageQueryDto) {
    const images = this.imageService.filterImages(query);
    return {
      success: true,
      count: images.length,
      data: images,
    };
  }

  @Get('refresh/metadata')
  async refreshMetadata() {
    await this.imageService.refreshMetadata();
    return {
      success: true,
      message: 'Metadata refreshed successfully',
    };
  }

  @Get('random')
  async getRandom(
    @Query() query: ImageQueryDto,
    @Res() res: Response,
  ) {
    const image = this.imageService.getRandom(query);
    
    if (!image) {
      throw new NotFoundException('No images found matching the criteria');
    }

    const returnType = query.returnType || 'image';

    if (returnType === 'json') {
      res.status(HttpStatus.OK).json({
        success: true,
        data: this.buildImageResponse(image),
      });
      return;
    }

    await this.serveImage(image, query, res);
  }

  @Get('random/:category')
  async getRandomByCategory(
    @Param('category') category: string,
    @Query() query: ImageQueryDto,
    @Res() res: Response,
  ) {
    const categoryQuery = { ...query, category };
    const image = this.imageService.getRandom(categoryQuery);
    
    if (!image) {
      throw new NotFoundException(`No images found in category: ${category}`);
    }

    const returnType = query.returnType || 'image';

    if (returnType === 'json') {
      res.status(HttpStatus.OK).json({
        success: true,
        data: this.buildImageResponse(image),
      });
      return;
    }

    await this.serveImage(image, query, res);
  }

  @Get(':id')
  getImageById(@Param('id') id: string, @Query() query: ImageQueryDto) {
    const image = this.imageService.findById(id);
    if (!image) {
      throw new NotFoundException(`Image with id ${id} not found`);
    }
    return {
      success: true,
      data: image,
    };
  }

  private buildImageResponse(image: ImageMetadata) {
    return {
      id: image.id,
      filename: image.filename,
      category: image.category,
      width: image.width,
      height: image.height,
      orientation: image.orientation,
      mimeType: image.mimeType,
      url: image.url,
      createdAt: image.createdAt,
    };
  }

  private async serveImage(
    image: ImageMetadata,
    query: ImageQueryDto,
    res: Response,
  ) {
    try {
      const { buffer, mimeType } = await this.imageService.processImage(image, query);
      
      res.setHeader('Content-Type', mimeType);
      res.setHeader('Cache-Control', 'public, max-age=31536000');
      res.setHeader('X-Image-Id', image.id);
      res.setHeader('X-Image-Category', image.category);
      res.setHeader('X-Image-Orientation', image.orientation);
      
      res.status(HttpStatus.OK).send(buffer);
    } catch (error) {
      throw new NotFoundException('Failed to process image');
    }
  }
}
