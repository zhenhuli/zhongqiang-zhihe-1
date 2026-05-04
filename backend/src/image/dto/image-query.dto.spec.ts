import 'reflect-metadata';
import { validate } from 'class-validator';
import { plainToInstance } from 'class-transformer';
import { ImageQueryDto } from './image-query.dto';

describe('ImageQueryDto', () => {
  describe('validation', () => {
    it('should validate a valid empty object', async () => {
      const dto = plainToInstance(ImageQueryDto, {});
      const errors = await validate(dto);
      
      expect(errors.length).toBe(0);
    });

    it('should validate valid orientation values', async () => {
      const validOrientations = ['landscape', 'portrait', 'square'];
      
      for (const orientation of validOrientations) {
        const dto = plainToInstance(ImageQueryDto, { orientation });
        const errors = await validate(dto);
        
        expect(errors.length).toBe(0);
        expect(dto.orientation).toBe(orientation);
      }
    });

    it('should reject invalid orientation values', async () => {
      const dto = plainToInstance(ImageQueryDto, { orientation: 'invalid' });
      const errors = await validate(dto);
      
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].property).toBe('orientation');
    });

    it('should validate positive width values', async () => {
      const dto = plainToInstance(ImageQueryDto, { width: 100 });
      const errors = await validate(dto);
      
      expect(errors.length).toBe(0);
      expect(dto.width).toBe(100);
    });

    it('should reject negative width values', async () => {
      const dto = plainToInstance(ImageQueryDto, { width: -100 });
      const errors = await validate(dto);
      
      expect(errors.length).toBeGreaterThan(0);
    });

    it('should reject zero width values', async () => {
      const dto = plainToInstance(ImageQueryDto, { width: 0 });
      const errors = await validate(dto);
      
      expect(errors.length).toBeGreaterThan(0);
    });

    it('should validate positive height values', async () => {
      const dto = plainToInstance(ImageQueryDto, { height: 200 });
      const errors = await validate(dto);
      
      expect(errors.length).toBe(0);
      expect(dto.height).toBe(200);
    });

    it('should reject negative height values', async () => {
      const dto = plainToInstance(ImageQueryDto, { height: -200 });
      const errors = await validate(dto);
      
      expect(errors.length).toBeGreaterThan(0);
    });

    it('should validate valid fit values', async () => {
      const validFitValues = ['cover', 'contain', 'fill', 'inside', 'outside'];
      
      for (const fit of validFitValues) {
        const dto = plainToInstance(ImageQueryDto, { fit });
        const errors = await validate(dto);
        
        expect(errors.length).toBe(0);
        expect(dto.fit).toBe(fit);
      }
    });

    it('should reject invalid fit values', async () => {
      const dto = plainToInstance(ImageQueryDto, { fit: 'invalid' });
      const errors = await validate(dto);
      
      expect(errors.length).toBeGreaterThan(0);
    });

    it('should validate valid returnType values', async () => {
      const validReturnTypes = ['image', 'json'];
      
      for (const returnType of validReturnTypes) {
        const dto = plainToInstance(ImageQueryDto, { returnType });
        const errors = await validate(dto);
        
        expect(errors.length).toBe(0);
        expect(dto.returnType).toBe(returnType);
      }
    });

    it('should reject invalid returnType values', async () => {
      const dto = plainToInstance(ImageQueryDto, { returnType: 'invalid' });
      const errors = await validate(dto);
      
      expect(errors.length).toBeGreaterThan(0);
    });

    it('should validate valid format values', async () => {
      const validFormats = ['jpeg', 'jpg', 'png', 'webp'];
      
      for (const format of validFormats) {
        const dto = plainToInstance(ImageQueryDto, { format });
        const errors = await validate(dto);
        
        expect(errors.length).toBe(0);
        expect(dto.format).toBe(format);
      }
    });

    it('should reject invalid format values', async () => {
      const dto = plainToInstance(ImageQueryDto, { format: 'bmp' });
      const errors = await validate(dto);
      
      expect(errors.length).toBeGreaterThan(0);
    });

    it('should validate category as string', async () => {
      const dto = plainToInstance(ImageQueryDto, { category: 'nature' });
      const errors = await validate(dto);
      
      expect(errors.length).toBe(0);
      expect(dto.category).toBe('nature');
    });

    it('should validate all properties together', async () => {
      const dto = plainToInstance(ImageQueryDto, {
        category: 'nature',
        orientation: 'landscape',
        width: 800,
        height: 600,
        fit: 'cover',
        returnType: 'json',
        format: 'png',
      });
      const errors = await validate(dto);
      
      expect(errors.length).toBe(0);
      expect(dto.category).toBe('nature');
      expect(dto.orientation).toBe('landscape');
      expect(dto.width).toBe(800);
      expect(dto.height).toBe(600);
      expect(dto.fit).toBe('cover');
      expect(dto.returnType).toBe('json');
      expect(dto.format).toBe('png');
    });
  });
});
