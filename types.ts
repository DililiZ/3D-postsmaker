export type LayoutType = 'focus';

export interface UploadedAsset {
  id: string;
  url: string;
  name: string;
}

export type DecorationStyle = 'none' | 'cyber' | 'pop' | 'minimal';
export type BackgroundPattern = 'none' | 'grid' | 'dots' | 'noise';

export interface GeneratorConfig {
  title: string;
  subtitle: string;
  date: string;
  url: string;
  layout: LayoutType;
  background: string;
  decorationStyle: DecorationStyle; // New: Controls the type of floating items
  backgroundPattern: BackgroundPattern; // New: Controls the texture
  logo: string | null; // New: Logo URL
  // 3D Transform Controls
  angleX: number;
  angleY: number;
  angleZ: number;
  scale: number;
  phoneTilt: boolean;
}