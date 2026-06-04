// ─── const enums (erasableSyntaxOnly 호환) ───────────────────────────────────

export const CardNewsStatus = {
  DRAFT: 'DRAFT',
  PUBLISHED: 'PUBLISHED',
  ARCHIVED: 'ARCHIVED',
} as const;
export type CardNewsStatus = (typeof CardNewsStatus)[keyof typeof CardNewsStatus];

export const BackgroundType = {
  SOLID: 'SOLID',
  GRADIENT: 'GRADIENT',
  IMAGE: 'IMAGE',
  PATTERN: 'PATTERN',
} as const;
export type BackgroundType = (typeof BackgroundType)[keyof typeof BackgroundType];

export const ElementType = {
  TEXT: 'TEXT',
  IMAGE: 'IMAGE',
  SHAPE: 'SHAPE',
  STICKER: 'STICKER',
  OVERLAY: 'OVERLAY',
} as const;
export type ElementType = (typeof ElementType)[keyof typeof ElementType];

export const TextAlign = {
  LEFT: 'LEFT',
  CENTER: 'CENTER',
  RIGHT: 'RIGHT',
  JUSTIFY: 'JUSTIFY',
} as const;
export type TextAlign = (typeof TextAlign)[keyof typeof TextAlign];

export const AIImageStyle = {
  REALISTIC: 'REALISTIC',
  ILLUSTRATION: 'ILLUSTRATION',
  MINIMAL: 'MINIMAL',
  INSTAGRAM: 'INSTAGRAM',
  WATERCOLOR: 'WATERCOLOR',
  VINTAGE: 'VINTAGE',
} as const;
export type AIImageStyle = (typeof AIImageStyle)[keyof typeof AIImageStyle];

// ─── interfaces ───────────────────────────────────────────────────────────────

export interface GradientStop {
  color: string;
  position: number;
}

export interface GradientConfig {
  stops: GradientStop[];
  direction: string;
  type?: string;
}

export interface TextShadow {
  color: string;
  blur: number;
  offsetX: number;
  offsetY: number;
}

export interface ImageFilter {
  brightness?: number;
  contrast?: number;
  saturation?: number;
  blur?: number;
  grayscale?: number;
  sepia?: boolean;
}

export interface CardElement {
  id: string;
  type: ElementType;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  opacity: number;
  zIndex: number;
  isLocked: boolean;
  isVisible: boolean;
  content?: string;
  fontFamily?: string;
  fontSize?: number;
  fontWeight?: number;
  fontColor?: string;
  lineHeight?: number;
  letterSpacing?: number;
  textAlign?: TextAlign;
  textShadow?: TextShadow;
  isItalic?: boolean;
  isUnderline?: boolean;
  imageUrl?: string;
  imageFilter?: ImageFilter;
  fillColor?: string;
  strokeColor?: string;
  strokeWidth?: number;
}

export interface CardSlide {
  id: string;
  orderIndex: number;
  bgType: BackgroundType;
  bgColor?: string;
  bgGradient?: GradientConfig;
  bgImageUrl?: string;
  canvasWidth: number;
  canvasHeight: number;
  canvasJson?: string;
  previewUrl?: string;
  elements?: CardElement[];
}

export interface CardNews {
  id: string;
  title?: string;
  description?: string;
  thumbnailUrl?: string;
  status: CardNewsStatus;
  isPublic: boolean;
  isTemplate: boolean;
  tags?: string[];
  viewCount: number;
  likeCount: number;
  createdAt: string;
  updatedAt: string;
  slides?: CardSlide[];
}

export interface User {
  id: string;
  nickname?: string;
  email?: string;
  avatarUrl?: string;
  role: string;
  walletAddress?: string;
}

export type SidebarTab = 'text' | 'image' | 'background' | 'shapes' | 'stickers' | 'ai' | 'layers' | 'templates' | 'overlay';

export interface HistoryState {
  canvasJson: string;
  timestamp: number;
}

export interface ExportOptions {
  format: 'PNG' | 'JPG' | 'PDF';
  quality: number;
  scale: number;
  includeAllSlides: boolean;
}
