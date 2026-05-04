export interface ImageMetadata {
  id: string;
  filename: string;
  category: string;
  width: number;
  height: number;
  orientation: 'landscape' | 'portrait' | 'square';
  mimeType: string;
  url: string;
  createdAt: string;
}
