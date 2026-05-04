import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'fs';
import { join } from 'path';
import sharp from 'sharp';
import { ImageMetadata } from './interfaces/image-metadata.interface';
import { ImageQueryDto } from './dto/image-query.dto';

@Injectable()
export class ImageService implements OnModuleInit {
  private readonly uploadsDir: string;
  private readonly metadataFile: string;
  private metadata: ImageMetadata[] = [];
  private readonly logger = new Logger(ImageService.name);
  private initialized = false;

  constructor() {
    this.uploadsDir = join(process.cwd(), 'uploads');
    this.metadataFile = join(this.uploadsDir, 'metadata.json');
    this.ensureDirectories();
  }

  async onModuleInit() {
    await this.initializeMetadata();
    this.initialized = true;
    this.logger.log(`Image service initialized with ${this.metadata.length} images`);
  }

  private ensureDirectories() {
    if (!existsSync(this.uploadsDir)) {
      mkdirSync(this.uploadsDir, { recursive: true });
    }
    const categories = ['landscape', 'portrait', 'city', 'nature', 'animals', 'food', 'architecture', 'abstract'];
    categories.forEach(category => {
      const categoryDir = join(this.uploadsDir, category);
      if (!existsSync(categoryDir)) {
        mkdirSync(categoryDir, { recursive: true });
      }
    });
  }

  private async initializeMetadata() {
    if (existsSync(this.metadataFile)) {
      try {
        const content = readFileSync(this.metadataFile, 'utf-8');
        const savedMetadata = JSON.parse(content);
        if (Array.isArray(savedMetadata) && savedMetadata.length > 0) {
          const hasValidDimensions = savedMetadata.every(
            (img: ImageMetadata) => img.width > 0 && img.height > 0
          );
          if (hasValidDimensions) {
            this.metadata = savedMetadata;
            this.logger.log(`Loaded ${this.metadata.length} images from metadata.json`);
            return;
          }
        }
      } catch (e) {
        this.logger.warn('Failed to load metadata.json, will rescan directories');
      }
    }
    
    await this.refreshMetadata();
  }

  private saveMetadata() {
    try {
      writeFileSync(this.metadataFile, JSON.stringify(this.metadata, null, 2));
    } catch (e) {
      this.logger.error('Failed to save metadata.json');
    }
  }

  private async scanDirectoryAndBuildMetadata(): Promise<ImageMetadata[]> {
    const newMetadata: ImageMetadata[] = [];
    
    if (!existsSync(this.uploadsDir)) {
      return newMetadata;
    }

    const categories = readdirSync(this.uploadsDir, { withFileTypes: true })
      .filter(dirent => dirent.isDirectory())
      .map(dirent => dirent.name);

    this.logger.log(`Found ${categories.length} categories: ${categories.join(', ')}`);

    for (const category of categories) {
      const categoryDir = join(this.uploadsDir, category);
      
      try {
        const files = readdirSync(categoryDir).filter(file => 
          /\.(jpg|jpeg|png|gif|webp)$/i.test(file)
        );

        this.logger.log(`Category ${category}: ${files.length} images found`);

        for (const file of files) {
          const filePath = join(categoryDir, file);
          const dimensions = await this.getImageDimensions(filePath);
          
          newMetadata.push({
            id: `${category}-${file}`,
            filename: file,
            category: category,
            width: dimensions.width,
            height: dimensions.height,
            orientation: dimensions.width >= dimensions.height ? 'landscape' : 'portrait',
            mimeType: this.getMimeType(file),
            url: `/uploads/${category}/${file}`,
            createdAt: new Date().toISOString(),
          });
        }
      } catch (e) {
        this.logger.error(`Failed to scan category ${category}: ${e}`);
      }
    }

    return newMetadata;
  }

  private getMimeType(filename: string): string {
    const ext = filename.toLowerCase().split('.').pop();
    const mimeTypes: Record<string, string> = {
      'jpg': 'image/jpeg',
      'jpeg': 'image/jpeg',
      'png': 'image/png',
      'gif': 'image/gif',
      'webp': 'image/webp',
    };
    return mimeTypes[ext] || 'image/jpeg';
  }

  private async getImageDimensions(filePath: string): Promise<{ width: number; height: number }> {
    try {
      const metadata = await sharp(filePath).metadata();
      return {
        width: metadata.width || 800,
        height: metadata.height || 600,
      };
    } catch (e) {
      this.logger.warn(`Failed to get dimensions for ${filePath}, using defaults`);
      return { width: 800, height: 600 };
    }
  }

  getCategories(): string[] {
    const categories = new Set<string>();
    this.metadata.forEach(img => categories.add(img.category));
    return Array.from(categories).sort();
  }

  findAll(): ImageMetadata[] {
    return this.metadata;
  }

  findById(id: string): ImageMetadata | undefined {
    return this.metadata.find(img => img.id === id);
  }

  findByCategory(category: string): ImageMetadata[] {
    return this.metadata.filter(img => img.category === category);
  }

  filterImages(query: ImageQueryDto): ImageMetadata[] {
    let filtered = [...this.metadata];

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

  getRandom(query: ImageQueryDto): ImageMetadata | null {
    const filtered = this.filterImages(query);
    if (filtered.length === 0) {
      return null;
    }
    const randomIndex = Math.floor(Math.random() * filtered.length);
    return filtered[randomIndex];
  }

  getImagePath(image: ImageMetadata): string {
    return join(this.uploadsDir, image.category, image.filename);
  }

  async processImage(image: ImageMetadata, query: ImageQueryDto): Promise<{ buffer: Buffer; mimeType: string }> {
    const imagePath = this.getImagePath(image);
    let processor = sharp(imagePath);

    if (query.width || query.height) {
      processor = processor.resize({
        width: query.width,
        height: query.height,
        fit: (query.fit as any) || 'cover',
      });
    }

    let outputFormat = image.mimeType;
    if (query.format) {
      outputFormat = this.getMimeType(`.${query.format}`);
      switch (query.format.toLowerCase()) {
        case 'png':
          processor = processor.png();
          break;
        case 'webp':
          processor = processor.webp();
          break;
        case 'jpeg':
        case 'jpg':
        default:
          processor = processor.jpeg();
          outputFormat = 'image/jpeg';
      }
    }

    const buffer = await processor.toBuffer();
    return { buffer, mimeType: outputFormat };
  }

  async refreshMetadata(): Promise<void> {
    this.logger.log('Refreshing metadata...');
    this.metadata = await this.scanDirectoryAndBuildMetadata();
    this.saveMetadata();
    this.logger.log(`Metadata refreshed: ${this.metadata.length} images`);
  }

  isInitialized(): boolean {
    return this.initialized;
  }
}
