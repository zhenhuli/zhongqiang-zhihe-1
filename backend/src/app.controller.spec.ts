import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller';
import { AppService } from './app.service';

describe('AppController', () => {
  let appController: AppController;
  let appService: AppService;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [AppService],
    }).compile();

    appController = app.get<AppController>(AppController);
    appService = app.get<AppService>(AppService);
  });

  describe('root', () => {
    it('should return API information', () => {
      const result = appController.getHello();
      
      expect(result).toHaveProperty('name', 'Random Image API');
      expect(result).toHaveProperty('version', '1.0.0');
      expect(result).toHaveProperty('description');
      expect(result).toHaveProperty('endpoints');
      expect(result).toHaveProperty('documentation');
    });

    it('should have the correct endpoints listed', () => {
      const result = appController.getHello();
      
      expect(result.endpoints).toEqual({
        'GET /api/random': 'Get random image',
        'GET /api/random/:category': 'Get random image by category',
        'GET /api/images': 'List all images with metadata',
        'GET /api/categories': 'List all categories',
      });
    });
  });
});
