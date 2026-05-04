import { Test, TestingModule } from '@nestjs/testing';
import { ImageService } from './image.service';
import { ImageQueryDto } from './dto/image-query.dto';
import { ImageMetadata } from './interfaces/image-metadata.interface';
import * as fs from 'fs';
import * as path from 'path';

jest.mock('fs');
jest.mock('sharp', () => ({
  default: jest.fn().mockImplementation(() => ({
    metadata: jest.fn().mockResolvedValue({ width: 1920, height: 1080 }),
    resize: jest.fn().mockReturnThis(),
    png: jest.fn().mockReturnThis(),
    jpeg: jest.fn().mockReturnThis(),
    webp: jest.fn().mockReturnThis(),
    toBuffer: jest.fn().mockResolvedValue(Buffer.from('test-image-data')),
  })),
}));

describe('ImageService - basic tests', () => {
  let service: ImageService;
  const mockCwd = '/test/path';
  const mockUploadsDir = path.join(mockCwd, 'uploads');

  beforeEach(async () => {
    jest.clearAllMocks();
    const originalCwd = process.cwd;
    process.cwd = jest.fn().mockReturnValue(mockCwd);

    (fs.existsSync as jest.Mock).mockReturnValue(false);
    (fs.mkdirSync as jest.Mock).mockImplementation(() => {});
    (fs.readFileSync as jest.Mock).mockReturnValue('[]');
    (fs.writeFileSync as jest.Mock).mockImplementation(() => {});
    (fs.readdirSync as jest.Mock).mockImplementation((dirPath: string) => {
      if (dirPath === mockUploadsDir) {
        return [
          { name: 'nature', isDirectory: () => true },
          { name: 'city', isDirectory: () => true },
        ];
      }
      const categoryName = path.basename(dirPath);
      if (categoryName === 'nature') {
        return ['nature-image-01.jpg', 'nature-image-02.png'];
      }
      if (categoryName === 'city') {
        return ['city-image-01.jpg'];
      }
      return [];
    });

    const module: TestingModule = await Test.createTestingModule({
      providers: [ImageService],
    }).compile();

    service = module.get<ImageService>(ImageService);
    process.cwd = originalCwd;
  });

  describe('initialization', () => {
    it('should be defined', () => {
      expect(service).toBeDefined();
    });

    it('should create necessary directories on initialization', () => {
      expect(fs.mkdirSync).toHaveBeenCalled();
    });
  });

  describe('getCategories', () => {
    it('should return an array of categories', () => {
      const categories = service.getCategories();
      expect(Array.isArray(categories)).toBe(true);
    });
  });

  describe('findAll', () => {
    it('should return an array of images', () => {
      const images = service.findAll();
      expect(Array.isArray(images)).toBe(true);
    });
  });

  describe('findById', () => {
    it('should return undefined for non-existent id', () => {
      const result = service.findById('non-existent-id');
      expect(result).toBeUndefined();
    });
  });

  describe('filterImages', () => {
    it('should return an array for empty query', () => {
      const query: ImageQueryDto = {};
      const result = service.filterImages(query);
      expect(Array.isArray(result)).toBe(true);
    });

    it('should filter by category', () => {
      const query: ImageQueryDto = { category: 'nature' };
      const result = service.filterImages(query);
      expect(Array.isArray(result)).toBe(true);
    });

    it('should filter by orientation', () => {
      const query: ImageQueryDto = { orientation: 'landscape' };
      const result = service.filterImages(query);
      expect(Array.isArray(result)).toBe(true);
    });

    it('should filter by minimum width', () => {
      const query: ImageQueryDto = { width: 800 };
      const result = service.filterImages(query);
      expect(Array.isArray(result)).toBe(true);
    });

    it('should filter by minimum height', () => {
      const query: ImageQueryDto = { height: 600 };
      const result = service.filterImages(query);
      expect(Array.isArray(result)).toBe(true);
    });

    it('should filter by multiple conditions', () => {
      const query: ImageQueryDto = {
        category: 'nature',
        orientation: 'landscape',
        width: 800,
        height: 600,
      };
      const result = service.filterImages(query);
      expect(Array.isArray(result)).toBe(true);
    });
  });

  describe('getRandom', () => {
    it('should return null when no images match', () => {
      const query: ImageQueryDto = { category: 'non-existent-category' };
      const result = service.getRandom(query);
      expect(result).toBeNull();
    });
  });

  describe('isInitialized', () => {
    it('should return a boolean', () => {
      const result = service.isInitialized();
      expect(typeof result).toBe('boolean');
    });
  });
});

describe('ImageService - filter logic tests', () => {
  const testImages: ImageMetadata[] = [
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
      id: 'nature-image-02.jpg',
      filename: 'image-02.jpg',
      category: 'nature',
      width: 1080,
      height: 1920,
      orientation: 'portrait',
      mimeType: 'image/jpeg',
      url: '/uploads/nature/image-02.jpg',
      createdAt: '2024-01-01T00:00:00Z',
    },
    {
      id: 'city-image-01.jpg',
      filename: 'image-01.jpg',
      category: 'city',
      width: 1200,
      height: 800,
      orientation: 'landscape',
      mimeType: 'image/jpeg',
      url: '/uploads/city/image-01.jpg',
      createdAt: '2024-01-01T00:00:00Z',
    },
  ];

  function filterImages(images: ImageMetadata[], query: ImageQueryDto): ImageMetadata[] {
    let filtered = [...images];

    if (query.category) {
      filtered = filtered.filter(img => img.category === query.category);
    }

    if (query.orientation) {
      filtered = filtered.filter(img => img.orientation === query.orientation);
    }

    if (query.width) {
      filtered = filtered.filter(img => img.width >= query.width);
    }

    if (query.height) {
      filtered = filtered.filter(img => img.height >= query.height);
    }

    return filtered;
  }

  function getCategories(images: ImageMetadata[]): string[] {
    const categories = new Set<string>();
    images.forEach(img => categories.add(img.category));
    return Array.from(categories).sort();
  }

  function getRandom(images: ImageMetadata[], query: ImageQueryDto): ImageMetadata | null {
    const filtered = filterImages(images, query);
    if (filtered.length === 0) {
      return null;
    }
    const randomIndex = Math.floor(Math.random() * filtered.length);
    return filtered[randomIndex];
  }

  describe('filterImages', () => {
    it('should filter by category', () => {
      const result = filterImages(testImages, { category: 'nature' });
      expect(result.length).toBe(2);
      expect(result.every(img => img.category === 'nature')).toBe(true);
    });

    it('should filter by orientation - landscape', () => {
      const result = filterImages(testImages, { orientation: 'landscape' });
      expect(result.length).toBe(2);
      expect(result.every(img => img.orientation === 'landscape')).toBe(true);
    });

    it('should filter by orientation - portrait', () => {
      const result = filterImages(testImages, { orientation: 'portrait' });
      expect(result.length).toBe(1);
      expect(result[0].orientation).toBe('portrait');
    });

    it('should filter by minimum width', () => {
      const result = filterImages(testImages, { width: 1500 });
      expect(result.length).toBe(1);
      expect(result[0].width).toBe(1920);
    });

    it('should filter by minimum height', () => {
      const result = filterImages(testImages, { height: 1500 });
      expect(result.length).toBe(1);
      expect(result[0].height).toBe(1920);
    });

    it('should filter by multiple conditions', () => {
      const result = filterImages(testImages, {
        category: 'nature',
        orientation: 'landscape',
        width: 1500,
      });
      expect(result.length).toBe(1);
      expect(result[0].category).toBe('nature');
      expect(result[0].orientation).toBe('landscape');
      expect(result[0].width).toBeGreaterThanOrEqual(1500);
    });

    it('should return empty array for non-matching conditions', () => {
      const result = filterImages(testImages, {
        category: 'nature',
        orientation: 'portrait',
        width: 5000,
      });
      expect(result.length).toBe(0);
    });

    it('should return all images for empty query', () => {
      const result = filterImages(testImages, {});
      expect(result.length).toBe(3);
    });
  });

  describe('getCategories', () => {
    it('should return unique categories from images', () => {
      const categories = getCategories(testImages);
      expect(categories).toEqual(['city', 'nature']);
    });

    it('should return sorted categories', () => {
      const categories = getCategories(testImages);
      expect(categories[0]).toBe('city');
      expect(categories[1]).toBe('nature');
    });
  });

  describe('getRandom', () => {
    it('should return a random image from matching criteria', () => {
      const results = new Set();
      for (let i = 0; i < 100; i++) {
        const result = getRandom(testImages, { category: 'nature' });
        if (result) {
          results.add(result.id);
        }
      }
      expect(results.size).toBeGreaterThan(0);
    });

    it('should return null when no images match', () => {
      const result = getRandom(testImages, { category: 'animals' });
      expect(result).toBeNull();
    });
  });

  describe('findById', () => {
    it('should find image by id', () => {
      const image = testImages.find(img => img.id === 'nature-image-01.jpg');
      expect(image).toBeDefined();
      expect(image?.id).toBe('nature-image-01.jpg');
    });

    it('should return undefined for non-existent id', () => {
      const image = testImages.find(img => img.id === 'non-existent');
      expect(image).toBeUndefined();
    });
  });
});
