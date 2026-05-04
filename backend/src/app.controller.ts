import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getHello() {
    return {
      name: 'Random Image API',
      version: '1.0.0',
      description: 'Lightweight, stable, cross-domain random image API service',
      endpoints: {
        'GET /api/random': 'Get random image',
        'GET /api/random/:category': 'Get random image by category',
        'GET /api/images': 'List all images with metadata',
        'GET /api/categories': 'List all categories',
      },
      documentation: 'Visit frontend for API documentation and live preview',
    };
  }
}
