import { Test, TestingModule } from '@nestjs/testing';
import { ImageController } from './image.controller';
import { ImageService } from './image.service';
import { ImageMetadata } from './interfaces/image-metadata.interface';
import { ImageQueryDto } from './dto/image-query.dto';
import { Response } from 'express';

const mockTestImages: ImageMetadata[] = [
  {
    id: 'nature-image-01.jpg',
    filename: 'image-01.jpg',
    category: 'nature',
    width: 1920,
    height: 1080,
    orientation: 'landscape',
    mimeType: 'image/jpeg',
    url: '/uploads/nature/image-01.jpg',
    createdAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'city-image-01.jpg',
    filename: 'image-01.jpg',
    category: 'city',
    width: 1080,
    height: 1920,
    orientation: 'portrait',
    mimeType: 'image/jpeg',
    url: '/uploads/city/image-01.jpg',
    createdAt: '2024-01-01T00:00:00Z',
  },
];

describe('ImageController', () => {
  let controller: ImageController;
  let service: jest.Mocked<ImageService>;

  beforeEach(async () => {
    const mockImageService = {
      getCategories: jest.fn(),
      filterImages: jest.fn(),
      getRandom: jest.fn(),
      findById: jest.fn(),
      processImage: jest.fn(),
      refreshMetadata: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [ImageController],
      providers: [
        {
          provide: ImageService,
          useValue: mockImageService,
        },
      ],
    }).compile();

    controller = module.get<ImageController>(ImageController);
    service = module.get(ImageService) as jest.Mocked<ImageService>;
  });

  describe('getCategories', () => {
    it('should return categories with success status', () => {
      service.getCategories.mockReturnValue(['nature', 'city', 'animals']);

      const result = controller.getCategories();

      expect(result).toEqual({
        success: true,
        data: ['nature', 'city', 'animals'],
      });
      expect(service.getCategories).toHaveBeenCalled();
    });

    it('should return empty array when no categories exist', () => {
      service.getCategories.mockReturnValue([]);

      const result = controller.getCategories();

      expect(result.data).toEqual([]);
    });
  });

  describe('getImages', () => {
    it('should return filtered images with count', () => {
      const query: ImageQueryDto = { category: 'nature' };
      service.filterImages.mockReturnValue(mockTestImages);

      const result = controller.getImages(query);

      expect(result).toEqual({
        success: true,
        count: 2,
        data: mockTestImages,
      });
      expect(service.filterImages).toHaveBeenCalledWith(query);
    });

    it('should return empty array when no images match', () => {
      const query: ImageQueryDto = { category: 'non-existent' };
      service.filterImages.mockReturnValue([]);

      const result = controller.getImages(query);

      expect(result.count).toBe(0);
      expect(result.data).toEqual([]);
    });
  });

  describe('refreshMetadata', () => {
    it('should return success message after refresh', async () => {
      service.refreshMetadata.mockResolvedValue();

      const result = await controller.refreshMetadata();

      expect(result).toEqual({
        success: true,
        message: 'Metadata refreshed successfully',
      });
      expect(service.refreshMetadata).toHaveBeenCalled();
    });
  });

  describe('getImageById', () => {
    it('should return image by id', () => {
      const image = mockTestImages[0];
      service.findById.mockReturnValue(image);

      const result = controller.getImageById('nature-image-01.jpg', {});

      expect(result).toEqual({
        success: true,
        data: image,
      });
      expect(service.findById).toHaveBeenCalledWith('nature-image-01.jpg');
    });

    it('should throw NotFoundException for non-existent id', () => {
      service.findById.mockReturnValue(undefined);

      expect(() => {
        controller.getImageById('non-existent-id', {});
      }).toThrow('Image with id non-existent-id not found');
    });
  });
});

describe('ImageController - getRandom', () => {
  let controller: ImageController;
  let service: jest.Mocked<ImageService>;
  let mockResponse: jest.Mocked<Response>;

  beforeEach(async () => {
    const mockImageService = {
      getCategories: jest.fn(),
      filterImages: jest.fn(),
      getRandom: jest.fn(),
      findById: jest.fn(),
      processImage: jest.fn(),
      refreshMetadata: jest.fn(),
    };

    mockResponse = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
      send: jest.fn().mockReturnThis(),
      setHeader: jest.fn().mockReturnThis(),
    } as unknown as jest.Mocked<Response>;

    const module: TestingModule = await Test.createTestingModule({
      controllers: [ImageController],
      providers: [
        {
          provide: ImageService,
          useValue: mockImageService,
        },
      ],
    }).compile();

    controller = module.get<ImageController>(ImageController);
    service = module.get(ImageService) as jest.Mocked<ImageService>;
  });

  describe('getRandom', () => {
    it('should return JSON response when returnType is json', async () => {
      const image = mockTestImages[0];
      const query: ImageQueryDto = { returnType: 'json' };
      service.getRandom.mockReturnValue(image);

      await controller.getRandom(query, mockResponse);

      expect(mockResponse.status).toHaveBeenCalledWith(200);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: true,
        data: {
          id: image.id,
          filename: image.filename,
          category: image.category,
          width: image.width,
          height: image.height,
          orientation: image.orientation,
          mimeType: image.mimeType,
          url: image.url,
          createdAt: image.createdAt,
        },
      });
    });

    it('should serve image when returnType is image (default)', async () => {
      const image = mockTestImages[0];
      const query: ImageQueryDto = {};
      const mockBuffer = Buffer.from('test-image-data');
      service.getRandom.mockReturnValue(image);
      service.processImage.mockResolvedValue({
        buffer: mockBuffer,
        mimeType: 'image/jpeg',
      });

      await controller.getRandom(query, mockResponse);

      expect(service.processImage).toHaveBeenCalledWith(image, query);
      expect(mockResponse.setHeader).toHaveBeenCalledWith('Content-Type', 'image/jpeg');
      expect(mockResponse.send).toHaveBeenCalledWith(mockBuffer);
    });

    it('should throw NotFoundException when no images found', async () => {
      const query: ImageQueryDto = { category: 'non-existent' };
      service.getRandom.mockReturnValue(null);

      await expect(controller.getRandom(query, mockResponse)).rejects.toThrow(
        'No images found matching the criteria'
      );
    });
  });

  describe('getRandomByCategory', () => {
    it('should filter by category and return JSON', async () => {
      const image = mockTestImages[0];
      const query: ImageQueryDto = { returnType: 'json' };
      service.getRandom.mockReturnValue(image);

      await controller.getRandomByCategory('nature', query, mockResponse);

      expect(service.getRandom).toHaveBeenCalledWith({ ...query, category: 'nature' });
      expect(mockResponse.status).toHaveBeenCalledWith(200);
    });

    it('should throw NotFoundException for non-existent category', async () => {
      const query: ImageQueryDto = {};
      service.getRandom.mockReturnValue(null);

      await expect(
        controller.getRandomByCategory('non-existent', query, mockResponse)
      ).rejects.toThrow('No images found in category: non-existent');
    });
  });
});
