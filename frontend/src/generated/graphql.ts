/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
import * as ApolloReactHooks from '@apollo/client';
export type Maybe<T> = T | null | undefined;
export type InputMaybe<T> = T | null | undefined;
const defaultOptions = {} as const;
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: { input: string; output: string; }
  String: { input: string; output: string; }
  Boolean: { input: boolean; output: boolean; }
  Int: { input: number; output: number; }
  Float: { input: number; output: number; }
  DateTime: { input: string; output: string; }
};

export type AiImageJob = {
  __typename?: 'AIImageJob';
  createdAt: Scalars['DateTime']['output'];
  deletedAt?: Maybe<Scalars['DateTime']['output']>;
  errorMessage?: Maybe<Scalars['String']['output']>;
  id: Scalars['ID']['output'];
  promptEn?: Maybe<Scalars['String']['output']>;
  promptKo: Scalars['String']['output'];
  queueJobId?: Maybe<Scalars['String']['output']>;
  resultUrl?: Maybe<Scalars['String']['output']>;
  status: AiImageJobStatus;
  style: AiImageStyle;
  updatedAt: Scalars['DateTime']['output'];
  user?: Maybe<User>;
  userId?: Maybe<Scalars['String']['output']>;
};

export const AiImageJobStatus = {
  Completed: 'COMPLETED',
  Failed: 'FAILED',
  Pending: 'PENDING',
  Processing: 'PROCESSING'
} as const;

export type AiImageJobStatus = typeof AiImageJobStatus[keyof typeof AiImageJobStatus];
export const AiImageStyle = {
  Illustration: 'ILLUSTRATION',
  Instagram: 'INSTAGRAM',
  Minimal: 'MINIMAL',
  Realistic: 'REALISTIC',
  Vintage: 'VINTAGE',
  Watercolor: 'WATERCOLOR'
} as const;

export type AiImageStyle = typeof AiImageStyle[keyof typeof AiImageStyle];
export const AuthProvider = {
  Email: 'EMAIL',
  Google: 'GOOGLE',
  Wallet: 'WALLET'
} as const;

export type AuthProvider = typeof AuthProvider[keyof typeof AuthProvider];
export const BackgroundType = {
  Gradient: 'GRADIENT',
  Image: 'IMAGE',
  Pattern: 'PATTERN',
  Solid: 'SOLID'
} as const;

export type BackgroundType = typeof BackgroundType[keyof typeof BackgroundType];
export type CardElement = {
  __typename?: 'CardElement';
  content?: Maybe<Scalars['String']['output']>;
  createdAt: Scalars['DateTime']['output'];
  cropConfig?: Maybe<CropConfigType>;
  deletedAt?: Maybe<Scalars['DateTime']['output']>;
  fillColor?: Maybe<Scalars['String']['output']>;
  fontColor?: Maybe<Scalars['String']['output']>;
  fontFamily?: Maybe<Scalars['String']['output']>;
  fontSize?: Maybe<Scalars['Float']['output']>;
  fontWeight?: Maybe<Scalars['Int']['output']>;
  height: Scalars['Float']['output'];
  id: Scalars['ID']['output'];
  imageFilter?: Maybe<ImageFilterType>;
  imageUrl?: Maybe<Scalars['String']['output']>;
  isItalic?: Maybe<Scalars['Boolean']['output']>;
  isLocked: Scalars['Boolean']['output'];
  isUnderline?: Maybe<Scalars['Boolean']['output']>;
  isVisible: Scalars['Boolean']['output'];
  letterSpacing?: Maybe<Scalars['Float']['output']>;
  lineHeight?: Maybe<Scalars['Float']['output']>;
  opacity: Scalars['Float']['output'];
  rotation: Scalars['Float']['output'];
  shapeType?: Maybe<ShapeType>;
  slide?: Maybe<CardSlide>;
  slideId?: Maybe<Scalars['String']['output']>;
  strokeColor?: Maybe<Scalars['String']['output']>;
  strokeWidth?: Maybe<Scalars['Float']['output']>;
  textAlign?: Maybe<TextAlign>;
  textShadow?: Maybe<TextShadowType>;
  type: ElementType;
  updatedAt: Scalars['DateTime']['output'];
  width: Scalars['Float']['output'];
  x: Scalars['Float']['output'];
  y: Scalars['Float']['output'];
  zIndex: Scalars['Int']['output'];
};

export type CardNews = {
  __typename?: 'CardNews';
  createdAt: Scalars['DateTime']['output'];
  creator?: Maybe<User>;
  creatorId?: Maybe<Scalars['String']['output']>;
  deletedAt?: Maybe<Scalars['DateTime']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  id: Scalars['ID']['output'];
  isPublic: Scalars['Boolean']['output'];
  isTemplate: Scalars['Boolean']['output'];
  likeCount: Scalars['Int']['output'];
  slides?: Maybe<Array<CardSlide>>;
  status: CardNewsStatus;
  tags?: Maybe<Array<Scalars['String']['output']>>;
  thumbnailUrl?: Maybe<Scalars['String']['output']>;
  title?: Maybe<Scalars['String']['output']>;
  updatedAt: Scalars['DateTime']['output'];
  viewCount: Scalars['Int']['output'];
};

export const CardNewsStatus = {
  Archived: 'ARCHIVED',
  Draft: 'DRAFT',
  Published: 'PUBLISHED'
} as const;

export type CardNewsStatus = typeof CardNewsStatus[keyof typeof CardNewsStatus];
export type CardSlide = {
  __typename?: 'CardSlide';
  bgColor?: Maybe<Scalars['String']['output']>;
  bgGradient?: Maybe<GradientConfigType>;
  bgImageUrl?: Maybe<Scalars['String']['output']>;
  bgType: BackgroundType;
  canvasHeight: Scalars['Int']['output'];
  canvasJson?: Maybe<Scalars['String']['output']>;
  canvasWidth: Scalars['Int']['output'];
  cardNews?: Maybe<CardNews>;
  cardNewsId?: Maybe<Scalars['String']['output']>;
  createdAt: Scalars['DateTime']['output'];
  deletedAt?: Maybe<Scalars['DateTime']['output']>;
  elements?: Maybe<Array<CardElement>>;
  id: Scalars['ID']['output'];
  orderIndex: Scalars['Int']['output'];
  previewUrl?: Maybe<Scalars['String']['output']>;
  updatedAt: Scalars['DateTime']['output'];
};

export type CropConfigType = {
  __typename?: 'CropConfigType';
  height: Scalars['Float']['output'];
  width: Scalars['Float']['output'];
  x: Scalars['Float']['output'];
  y: Scalars['Float']['output'];
};

export const ElementType = {
  Image: 'IMAGE',
  Shape: 'SHAPE',
  Sticker: 'STICKER',
  Text: 'TEXT'
} as const;

export type ElementType = typeof ElementType[keyof typeof ElementType];
export type GetAiImageJobOutput = {
  __typename?: 'GetAIImageJobOutput';
  errorCode?: Maybe<Scalars['String']['output']>;
  job?: Maybe<AiImageJob>;
  message?: Maybe<Scalars['String']['output']>;
  success: Scalars['Boolean']['output'];
};

export type GetAiImageJobsOutput = {
  __typename?: 'GetAIImageJobsOutput';
  errorCode?: Maybe<Scalars['String']['output']>;
  jobs?: Maybe<Array<AiImageJob>>;
  message?: Maybe<Scalars['String']['output']>;
  success: Scalars['Boolean']['output'];
};

export type GetSlidesOutput = {
  __typename?: 'GetSlidesOutput';
  errorCode?: Maybe<Scalars['String']['output']>;
  message?: Maybe<Scalars['String']['output']>;
  slides?: Maybe<Array<CardSlide>>;
  success: Scalars['Boolean']['output'];
};

export type GradientConfigInput = {
  direction: Scalars['String']['input'];
  stops: Array<GradientStopInput>;
  type?: InputMaybe<Scalars['String']['input']>;
};

export type GradientConfigType = {
  __typename?: 'GradientConfigType';
  direction: Scalars['String']['output'];
  stops: Array<GradientStopType>;
  type?: Maybe<Scalars['String']['output']>;
};

export type GradientStopInput = {
  color: Scalars['String']['input'];
  position: Scalars['Float']['input'];
};

export type GradientStopType = {
  __typename?: 'GradientStopType';
  color: Scalars['String']['output'];
  position: Scalars['Float']['output'];
};

export type ImageFilterType = {
  __typename?: 'ImageFilterType';
  blur?: Maybe<Scalars['Float']['output']>;
  brightness?: Maybe<Scalars['Float']['output']>;
  contrast?: Maybe<Scalars['Float']['output']>;
  grayscale?: Maybe<Scalars['Float']['output']>;
  saturation?: Maybe<Scalars['Float']['output']>;
  sepia?: Maybe<Scalars['Boolean']['output']>;
};

export type Mutation = {
  __typename?: 'Mutation';
  createCardNews: OnCreateCardNewsOutput;
  createCardSlide: OnCreateCardSlideOutput;
  deleteCardNews: OnDeleteCardNewsOutput;
  deleteCardSlide: ReorderSlidesOutput;
  duplicateCardNews: OnCreateCardNewsOutput;
  generateAIImage: OnGenerateAiImageOutput;
  login: OnLoginOutput;
  register: OnLoginOutput;
  reorderSlides: ReorderSlidesOutput;
  saveCanvasJson: OnUpdateCardSlideOutput;
  updateCardNews: OnUpdateCardNewsOutput;
  updateCardSlide: OnUpdateCardSlideOutput;
  walletLogin: OnLoginOutput;
};


export type MutationCreateCardNewsArgs = {
  input: OnCreateCardNewsInput;
};


export type MutationCreateCardSlideArgs = {
  input: OnCreateCardSlideInput;
};


export type MutationDeleteCardNewsArgs = {
  input: OnDeleteCardNewsInput;
};


export type MutationDeleteCardSlideArgs = {
  id: Scalars['String']['input'];
};


export type MutationDuplicateCardNewsArgs = {
  id: Scalars['String']['input'];
};


export type MutationGenerateAiImageArgs = {
  input: OnGenerateAiImageInput;
};


export type MutationLoginArgs = {
  input: OnLoginInput;
};


export type MutationRegisterArgs = {
  input: OnRegisterInput;
};


export type MutationReorderSlidesArgs = {
  cardNewsId: Scalars['String']['input'];
  slideIds: Array<Scalars['String']['input']>;
};


export type MutationSaveCanvasJsonArgs = {
  canvasJson: Scalars['String']['input'];
  slideId: Scalars['String']['input'];
};


export type MutationUpdateCardNewsArgs = {
  input: OnUpdateCardNewsInput;
};


export type MutationUpdateCardSlideArgs = {
  input: OnUpdateCardSlideInput;
};


export type MutationWalletLoginArgs = {
  input: OnWalletLoginInput;
};

export type OnCreateCardNewsInput = {
  description?: InputMaybe<Scalars['String']['input']>;
  tags?: InputMaybe<Array<Scalars['String']['input']>>;
  title?: InputMaybe<Scalars['String']['input']>;
};

export type OnCreateCardNewsOutput = {
  __typename?: 'OnCreateCardNewsOutput';
  cardNews?: Maybe<CardNews>;
  errorCode?: Maybe<Scalars['String']['output']>;
  message?: Maybe<Scalars['String']['output']>;
  success: Scalars['Boolean']['output'];
};

export type OnCreateCardSlideInput = {
  bgColor?: InputMaybe<Scalars['String']['input']>;
  bgType?: InputMaybe<BackgroundType>;
  canvasHeight?: InputMaybe<Scalars['Int']['input']>;
  canvasWidth?: InputMaybe<Scalars['Int']['input']>;
  cardNewsId: Scalars['String']['input'];
  orderIndex?: InputMaybe<Scalars['Int']['input']>;
};

export type OnCreateCardSlideOutput = {
  __typename?: 'OnCreateCardSlideOutput';
  cardSlide?: Maybe<CardSlide>;
  errorCode?: Maybe<Scalars['String']['output']>;
  message?: Maybe<Scalars['String']['output']>;
  success: Scalars['Boolean']['output'];
};

export type OnDeleteCardNewsInput = {
  id: Scalars['String']['input'];
};

export type OnDeleteCardNewsOutput = {
  __typename?: 'OnDeleteCardNewsOutput';
  errorCode?: Maybe<Scalars['String']['output']>;
  message?: Maybe<Scalars['String']['output']>;
  success: Scalars['Boolean']['output'];
};

export type OnGenerateAiImageInput = {
  promptKo: Scalars['String']['input'];
  slideId?: InputMaybe<Scalars['String']['input']>;
  style?: AiImageStyle;
};

export type OnGenerateAiImageOutput = {
  __typename?: 'OnGenerateAIImageOutput';
  errorCode?: Maybe<Scalars['String']['output']>;
  job?: Maybe<AiImageJob>;
  message?: Maybe<Scalars['String']['output']>;
  success: Scalars['Boolean']['output'];
};

export type OnGetCardNewsListInput = {
  isTemplate?: InputMaybe<Scalars['Boolean']['input']>;
  limit?: Scalars['Int']['input'];
  page?: Scalars['Int']['input'];
  search?: InputMaybe<Scalars['String']['input']>;
  status?: InputMaybe<CardNewsStatus>;
};

export type OnGetCardNewsListOutput = {
  __typename?: 'OnGetCardNewsListOutput';
  cardNewsList?: Maybe<Array<CardNews>>;
  errorCode?: Maybe<Scalars['String']['output']>;
  limit?: Maybe<Scalars['Float']['output']>;
  message?: Maybe<Scalars['String']['output']>;
  page?: Maybe<Scalars['Float']['output']>;
  success: Scalars['Boolean']['output'];
  total?: Maybe<Scalars['Float']['output']>;
  totalPages?: Maybe<Scalars['Float']['output']>;
};

export type OnGetCardNewsOutput = {
  __typename?: 'OnGetCardNewsOutput';
  cardNews?: Maybe<CardNews>;
  errorCode?: Maybe<Scalars['String']['output']>;
  message?: Maybe<Scalars['String']['output']>;
  success: Scalars['Boolean']['output'];
};

export type OnLoginInput = {
  email: Scalars['String']['input'];
  password: Scalars['String']['input'];
};

export type OnLoginOutput = {
  __typename?: 'OnLoginOutput';
  accessToken?: Maybe<Scalars['String']['output']>;
  errorCode?: Maybe<Scalars['String']['output']>;
  message?: Maybe<Scalars['String']['output']>;
  refreshToken?: Maybe<Scalars['String']['output']>;
  success: Scalars['Boolean']['output'];
  user?: Maybe<User>;
};

export type OnRegisterInput = {
  email: Scalars['String']['input'];
  nickname?: InputMaybe<Scalars['String']['input']>;
  password: Scalars['String']['input'];
};

export type OnUpdateCardNewsInput = {
  description?: InputMaybe<Scalars['String']['input']>;
  id: Scalars['String']['input'];
  isPublic?: InputMaybe<Scalars['Boolean']['input']>;
  isTemplate?: InputMaybe<Scalars['Boolean']['input']>;
  status?: InputMaybe<CardNewsStatus>;
  tags?: InputMaybe<Array<Scalars['String']['input']>>;
  thumbnailUrl?: InputMaybe<Scalars['String']['input']>;
  title?: InputMaybe<Scalars['String']['input']>;
};

export type OnUpdateCardNewsOutput = {
  __typename?: 'OnUpdateCardNewsOutput';
  cardNews?: Maybe<CardNews>;
  errorCode?: Maybe<Scalars['String']['output']>;
  message?: Maybe<Scalars['String']['output']>;
  success: Scalars['Boolean']['output'];
};

export type OnUpdateCardSlideInput = {
  bgColor?: InputMaybe<Scalars['String']['input']>;
  bgGradient?: InputMaybe<GradientConfigInput>;
  bgImageUrl?: InputMaybe<Scalars['String']['input']>;
  bgType?: InputMaybe<BackgroundType>;
  canvasJson?: InputMaybe<Scalars['String']['input']>;
  id: Scalars['String']['input'];
  orderIndex?: InputMaybe<Scalars['Int']['input']>;
  previewUrl?: InputMaybe<Scalars['String']['input']>;
};

export type OnUpdateCardSlideOutput = {
  __typename?: 'OnUpdateCardSlideOutput';
  cardSlide?: Maybe<CardSlide>;
  errorCode?: Maybe<Scalars['String']['output']>;
  message?: Maybe<Scalars['String']['output']>;
  success: Scalars['Boolean']['output'];
};

export type OnWalletLoginInput = {
  message: Scalars['String']['input'];
  signature: Scalars['String']['input'];
  walletAddress: Scalars['String']['input'];
};

export type Query = {
  __typename?: 'Query';
  getAIImageJob: GetAiImageJobOutput;
  getAIImageJobs: GetAiImageJobsOutput;
  getCardNews: OnGetCardNewsOutput;
  getCardNewsList: OnGetCardNewsListOutput;
  getSlidesByCardNews: GetSlidesOutput;
  me: User;
  nonce: Scalars['String']['output'];
};


export type QueryGetAiImageJobArgs = {
  jobId: Scalars['String']['input'];
};


export type QueryGetCardNewsArgs = {
  id: Scalars['String']['input'];
};


export type QueryGetCardNewsListArgs = {
  input: OnGetCardNewsListInput;
};


export type QueryGetSlidesByCardNewsArgs = {
  cardNewsId: Scalars['String']['input'];
};

export type ReorderSlidesOutput = {
  __typename?: 'ReorderSlidesOutput';
  errorCode?: Maybe<Scalars['String']['output']>;
  message?: Maybe<Scalars['String']['output']>;
  success: Scalars['Boolean']['output'];
};

export const ShapeType = {
  Arrow: 'ARROW',
  Circle: 'CIRCLE',
  Line: 'LINE',
  Rect: 'RECT',
  Triangle: 'TRIANGLE'
} as const;

export type ShapeType = typeof ShapeType[keyof typeof ShapeType];
export const TextAlign = {
  Center: 'CENTER',
  Justify: 'JUSTIFY',
  Left: 'LEFT',
  Right: 'RIGHT'
} as const;

export type TextAlign = typeof TextAlign[keyof typeof TextAlign];
export type TextShadowType = {
  __typename?: 'TextShadowType';
  blur: Scalars['Float']['output'];
  color: Scalars['String']['output'];
  offsetX: Scalars['Float']['output'];
  offsetY: Scalars['Float']['output'];
};

export type User = {
  __typename?: 'User';
  authProvider: AuthProvider;
  avatarUrl?: Maybe<Scalars['String']['output']>;
  cardNewsList?: Maybe<Array<CardNews>>;
  createdAt: Scalars['DateTime']['output'];
  deletedAt?: Maybe<Scalars['DateTime']['output']>;
  email?: Maybe<Scalars['String']['output']>;
  id: Scalars['ID']['output'];
  isActive: Scalars['Boolean']['output'];
  nickname?: Maybe<Scalars['String']['output']>;
  password?: Maybe<Scalars['String']['output']>;
  role: UserRole;
  updatedAt: Scalars['DateTime']['output'];
  walletAddress?: Maybe<Scalars['String']['output']>;
};

export const UserRole = {
  Admin: 'ADMIN',
  User: 'USER'
} as const;

export type UserRole = typeof UserRole[keyof typeof UserRole];
export type AiImageJobStatus =
  | 'COMPLETED'
  | 'FAILED'
  | 'PENDING'
  | 'PROCESSING';

export type AiImageStyle =
  | 'ILLUSTRATION'
  | 'INSTAGRAM'
  | 'MINIMAL'
  | 'REALISTIC'
  | 'VINTAGE'
  | 'WATERCOLOR';

export type BackgroundType =
  | 'GRADIENT'
  | 'IMAGE'
  | 'PATTERN'
  | 'SOLID';

export type CardNewsStatus =
  | 'ARCHIVED'
  | 'DRAFT'
  | 'PUBLISHED';

export type GradientConfigInput = {
  direction: string;
  stops: Array<GradientStopInput>;
  type?: string | null | undefined;
};

export type GradientStopInput = {
  color: string;
  position: number;
};

export type OnCreateCardNewsInput = {
  description?: string | null | undefined;
  tags?: Array<string> | null | undefined;
  title?: string | null | undefined;
};

export type OnCreateCardSlideInput = {
  bgColor?: string | null | undefined;
  bgType?: BackgroundType | null | undefined;
  canvasHeight?: number | null | undefined;
  canvasWidth?: number | null | undefined;
  cardNewsId: string;
  orderIndex?: number | null | undefined;
};

export type OnDeleteCardNewsInput = {
  id: string;
};

export type OnGenerateAiImageInput = {
  promptKo: string;
  slideId?: string | null | undefined;
  style?: AiImageStyle;
};

export type OnGetCardNewsListInput = {
  isTemplate?: boolean | null | undefined;
  limit?: number;
  page?: number;
  search?: string | null | undefined;
  status?: CardNewsStatus | null | undefined;
};

export type OnLoginInput = {
  email: string;
  password: string;
};

export type OnRegisterInput = {
  email: string;
  nickname?: string | null | undefined;
  password: string;
};

export type OnUpdateCardNewsInput = {
  description?: string | null | undefined;
  id: string;
  isPublic?: boolean | null | undefined;
  isTemplate?: boolean | null | undefined;
  status?: CardNewsStatus | null | undefined;
  tags?: Array<string> | null | undefined;
  thumbnailUrl?: string | null | undefined;
  title?: string | null | undefined;
};

export type OnUpdateCardSlideInput = {
  bgColor?: string | null | undefined;
  bgGradient?: GradientConfigInput | null | undefined;
  bgImageUrl?: string | null | undefined;
  bgType?: BackgroundType | null | undefined;
  canvasJson?: string | null | undefined;
  id: string;
  orderIndex?: number | null | undefined;
  previewUrl?: string | null | undefined;
};

export type UserRole =
  | 'ADMIN'
  | 'USER';

export type LoginMutationVariables = Exact<{
  input: OnLoginInput;
}>;


export type LoginMutation = { login: { success: boolean, message: string | null | undefined, accessToken: string | null | undefined, refreshToken: string | null | undefined, user: { id: string, nickname: string | null | undefined, email: string | null | undefined, role: UserRole, avatarUrl: string | null | undefined } | null | undefined } };

export type RegisterMutationVariables = Exact<{
  input: OnRegisterInput;
}>;


export type RegisterMutation = { register: { success: boolean, message: string | null | undefined, accessToken: string | null | undefined, user: { id: string, nickname: string | null | undefined, email: string | null | undefined, role: UserRole } | null | undefined } };

export type CreateCardNewsMutationVariables = Exact<{
  input: OnCreateCardNewsInput;
}>;


export type CreateCardNewsMutation = { createCardNews: { success: boolean, message: string | null | undefined, cardNews: { id: string, title: string | null | undefined, status: CardNewsStatus, createdAt: string } | null | undefined } };

export type UpdateCardNewsMutationVariables = Exact<{
  input: OnUpdateCardNewsInput;
}>;


export type UpdateCardNewsMutation = { updateCardNews: { success: boolean, message: string | null | undefined, cardNews: { id: string, title: string | null | undefined, description: string | null | undefined, thumbnailUrl: string | null | undefined, status: CardNewsStatus, isPublic: boolean, tags: Array<string> | null | undefined } | null | undefined } };

export type DeleteCardNewsMutationVariables = Exact<{
  input: OnDeleteCardNewsInput;
}>;


export type DeleteCardNewsMutation = { deleteCardNews: { success: boolean, message: string | null | undefined } };

export type DuplicateCardNewsMutationVariables = Exact<{
  id: string;
}>;


export type DuplicateCardNewsMutation = { duplicateCardNews: { success: boolean, message: string | null | undefined, cardNews: { id: string, title: string | null | undefined, status: CardNewsStatus, createdAt: string } | null | undefined } };

export type CreateCardSlideMutationVariables = Exact<{
  input: OnCreateCardSlideInput;
}>;


export type CreateCardSlideMutation = { createCardSlide: { success: boolean, message: string | null | undefined, cardSlide: { id: string, orderIndex: number, bgType: BackgroundType, bgColor: string | null | undefined, canvasWidth: number, canvasHeight: number } | null | undefined } };

export type UpdateCardSlideMutationVariables = Exact<{
  input: OnUpdateCardSlideInput;
}>;


export type UpdateCardSlideMutation = { updateCardSlide: { success: boolean, cardSlide: { id: string, bgType: BackgroundType, bgColor: string | null | undefined, bgImageUrl: string | null | undefined, canvasJson: string | null | undefined, orderIndex: number, previewUrl: string | null | undefined, bgGradient: { direction: string, stops: Array<{ color: string, position: number }> } | null | undefined } | null | undefined } };

export type SaveCanvasJsonMutationVariables = Exact<{
  slideId: string;
  canvasJson: string;
}>;


export type SaveCanvasJsonMutation = { saveCanvasJson: { success: boolean, cardSlide: { id: string, canvasJson: string | null | undefined, updatedAt: string } | null | undefined } };

export type ReorderSlidesMutationVariables = Exact<{
  cardNewsId: string;
  slideIds: Array<string> | string;
}>;


export type ReorderSlidesMutation = { reorderSlides: { success: boolean, message: string | null | undefined } };

export type DeleteCardSlideMutationVariables = Exact<{
  id: string;
}>;


export type DeleteCardSlideMutation = { deleteCardSlide: { success: boolean, message: string | null | undefined } };

export type GenerateAiImageMutationVariables = Exact<{
  input: OnGenerateAiImageInput;
}>;


export type GenerateAiImageMutation = { generateAIImage: { success: boolean, message: string | null | undefined, job: { id: string, status: AiImageJobStatus, promptKo: string, style: AiImageStyle } | null | undefined } };

export type CardNewsFieldsFragment = { id: string, title: string | null | undefined, description: string | null | undefined, thumbnailUrl: string | null | undefined, status: CardNewsStatus, isPublic: boolean, isTemplate: boolean, tags: Array<string> | null | undefined, viewCount: number, likeCount: number, createdAt: string, updatedAt: string };

export type SlideFieldsFragment = { id: string, orderIndex: number, bgType: BackgroundType, bgColor: string | null | undefined, bgImageUrl: string | null | undefined, canvasWidth: number, canvasHeight: number, canvasJson: string | null | undefined, previewUrl: string | null | undefined, bgGradient: { direction: string, type: string | null | undefined, stops: Array<{ color: string, position: number }> } | null | undefined };

export type GetCardNewsQueryVariables = Exact<{
  id: string;
}>;


export type GetCardNewsQuery = { getCardNews: { success: boolean, message: string | null | undefined, cardNews: { id: string, title: string | null | undefined, description: string | null | undefined, thumbnailUrl: string | null | undefined, status: CardNewsStatus, isPublic: boolean, isTemplate: boolean, tags: Array<string> | null | undefined, viewCount: number, likeCount: number, createdAt: string, updatedAt: string, slides: Array<{ id: string, orderIndex: number, bgType: BackgroundType, bgColor: string | null | undefined, bgImageUrl: string | null | undefined, canvasWidth: number, canvasHeight: number, canvasJson: string | null | undefined, previewUrl: string | null | undefined, bgGradient: { direction: string, type: string | null | undefined, stops: Array<{ color: string, position: number }> } | null | undefined }> | null | undefined } | null | undefined } };

export type GetCardNewsListQueryVariables = Exact<{
  input: OnGetCardNewsListInput;
}>;


export type GetCardNewsListQuery = { getCardNewsList: { success: boolean, message: string | null | undefined, total: number | null | undefined, page: number | null | undefined, limit: number | null | undefined, totalPages: number | null | undefined, cardNewsList: Array<{ id: string, title: string | null | undefined, description: string | null | undefined, thumbnailUrl: string | null | undefined, status: CardNewsStatus, isPublic: boolean, isTemplate: boolean, tags: Array<string> | null | undefined, viewCount: number, likeCount: number, createdAt: string, updatedAt: string }> | null | undefined } };

export type GetSlidesByCardNewsQueryVariables = Exact<{
  cardNewsId: string;
}>;


export type GetSlidesByCardNewsQuery = { getSlidesByCardNews: { success: boolean, message: string | null | undefined, slides: Array<{ id: string, orderIndex: number, bgType: BackgroundType, bgColor: string | null | undefined, bgImageUrl: string | null | undefined, canvasWidth: number, canvasHeight: number, canvasJson: string | null | undefined, previewUrl: string | null | undefined, bgGradient: { direction: string, type: string | null | undefined, stops: Array<{ color: string, position: number }> } | null | undefined }> | null | undefined } };

export type GetAiImageJobQueryVariables = Exact<{
  jobId: string;
}>;


export type GetAiImageJobQuery = { getAIImageJob: { success: boolean, job: { id: string, status: AiImageJobStatus, resultUrl: string | null | undefined, errorMessage: string | null | undefined, promptKo: string, style: AiImageStyle } | null | undefined } };

export type GetAiImageJobsQueryVariables = Exact<{ [key: string]: never; }>;


export type GetAiImageJobsQuery = { getAIImageJobs: { success: boolean, jobs: Array<{ id: string, promptKo: string, style: AiImageStyle, status: AiImageJobStatus, resultUrl: string | null | undefined, createdAt: string }> | null | undefined } };

export type MeQueryVariables = Exact<{ [key: string]: never; }>;


export type MeQuery = { me: { id: string, nickname: string | null | undefined, email: string | null | undefined, avatarUrl: string | null | undefined, role: UserRole, walletAddress: string | null | undefined } };

export const CardNewsFieldsFragmentDoc = gql`
    fragment CardNewsFields on CardNews {
  id
  title
  description
  thumbnailUrl
  status
  isPublic
  isTemplate
  tags
  viewCount
  likeCount
  createdAt
  updatedAt
}
    `;
export const SlideFieldsFragmentDoc = gql`
    fragment SlideFields on CardSlide {
  id
  orderIndex
  bgType
  bgColor
  bgGradient {
    stops {
      color
      position
    }
    direction
    type
  }
  bgImageUrl
  canvasWidth
  canvasHeight
  canvasJson
  previewUrl
}
    `;
export const LoginDocument = gql`
    mutation Login($input: OnLoginInput!) {
  login(input: $input) {
    success
    message
    accessToken
    refreshToken
    user {
      id
      nickname
      email
      role
      avatarUrl
    }
  }
}
    `;
export type LoginMutationFn = Apollo.MutationFunction<LoginMutation, LoginMutationVariables>;

/**
 * __useLoginMutation__
 *
 * To run a mutation, you first call `useLoginMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useLoginMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [loginMutation, { data, loading, error }] = useLoginMutation({
 *   variables: {
 *      input: // value for 'input'
 *   },
 * });
 */
export function useLoginMutation(baseOptions?: ApolloReactHooks.MutationHookOptions<LoginMutation, LoginMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return ApolloReactHooks.useMutation<LoginMutation, LoginMutationVariables>(LoginDocument, options);
      }
export type LoginMutationHookResult = ReturnType<typeof useLoginMutation>;
export type LoginMutationResult = Apollo.MutationResult<LoginMutation>;
export type LoginMutationOptions = Apollo.BaseMutationOptions<LoginMutation, LoginMutationVariables>;
export const RegisterDocument = gql`
    mutation Register($input: OnRegisterInput!) {
  register(input: $input) {
    success
    message
    accessToken
    user {
      id
      nickname
      email
      role
    }
  }
}
    `;
export type RegisterMutationFn = Apollo.MutationFunction<RegisterMutation, RegisterMutationVariables>;

/**
 * __useRegisterMutation__
 *
 * To run a mutation, you first call `useRegisterMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useRegisterMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [registerMutation, { data, loading, error }] = useRegisterMutation({
 *   variables: {
 *      input: // value for 'input'
 *   },
 * });
 */
export function useRegisterMutation(baseOptions?: ApolloReactHooks.MutationHookOptions<RegisterMutation, RegisterMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return ApolloReactHooks.useMutation<RegisterMutation, RegisterMutationVariables>(RegisterDocument, options);
      }
export type RegisterMutationHookResult = ReturnType<typeof useRegisterMutation>;
export type RegisterMutationResult = Apollo.MutationResult<RegisterMutation>;
export type RegisterMutationOptions = Apollo.BaseMutationOptions<RegisterMutation, RegisterMutationVariables>;
export const CreateCardNewsDocument = gql`
    mutation CreateCardNews($input: OnCreateCardNewsInput!) {
  createCardNews(input: $input) {
    success
    message
    cardNews {
      id
      title
      status
      createdAt
    }
  }
}
    `;
export type CreateCardNewsMutationFn = Apollo.MutationFunction<CreateCardNewsMutation, CreateCardNewsMutationVariables>;

/**
 * __useCreateCardNewsMutation__
 *
 * To run a mutation, you first call `useCreateCardNewsMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreateCardNewsMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createCardNewsMutation, { data, loading, error }] = useCreateCardNewsMutation({
 *   variables: {
 *      input: // value for 'input'
 *   },
 * });
 */
export function useCreateCardNewsMutation(baseOptions?: ApolloReactHooks.MutationHookOptions<CreateCardNewsMutation, CreateCardNewsMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return ApolloReactHooks.useMutation<CreateCardNewsMutation, CreateCardNewsMutationVariables>(CreateCardNewsDocument, options);
      }
export type CreateCardNewsMutationHookResult = ReturnType<typeof useCreateCardNewsMutation>;
export type CreateCardNewsMutationResult = Apollo.MutationResult<CreateCardNewsMutation>;
export type CreateCardNewsMutationOptions = Apollo.BaseMutationOptions<CreateCardNewsMutation, CreateCardNewsMutationVariables>;
export const UpdateCardNewsDocument = gql`
    mutation UpdateCardNews($input: OnUpdateCardNewsInput!) {
  updateCardNews(input: $input) {
    success
    message
    cardNews {
      id
      title
      description
      thumbnailUrl
      status
      isPublic
      tags
    }
  }
}
    `;
export type UpdateCardNewsMutationFn = Apollo.MutationFunction<UpdateCardNewsMutation, UpdateCardNewsMutationVariables>;

/**
 * __useUpdateCardNewsMutation__
 *
 * To run a mutation, you first call `useUpdateCardNewsMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useUpdateCardNewsMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [updateCardNewsMutation, { data, loading, error }] = useUpdateCardNewsMutation({
 *   variables: {
 *      input: // value for 'input'
 *   },
 * });
 */
export function useUpdateCardNewsMutation(baseOptions?: ApolloReactHooks.MutationHookOptions<UpdateCardNewsMutation, UpdateCardNewsMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return ApolloReactHooks.useMutation<UpdateCardNewsMutation, UpdateCardNewsMutationVariables>(UpdateCardNewsDocument, options);
      }
export type UpdateCardNewsMutationHookResult = ReturnType<typeof useUpdateCardNewsMutation>;
export type UpdateCardNewsMutationResult = Apollo.MutationResult<UpdateCardNewsMutation>;
export type UpdateCardNewsMutationOptions = Apollo.BaseMutationOptions<UpdateCardNewsMutation, UpdateCardNewsMutationVariables>;
export const DeleteCardNewsDocument = gql`
    mutation DeleteCardNews($input: OnDeleteCardNewsInput!) {
  deleteCardNews(input: $input) {
    success
    message
  }
}
    `;
export type DeleteCardNewsMutationFn = Apollo.MutationFunction<DeleteCardNewsMutation, DeleteCardNewsMutationVariables>;

/**
 * __useDeleteCardNewsMutation__
 *
 * To run a mutation, you first call `useDeleteCardNewsMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useDeleteCardNewsMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [deleteCardNewsMutation, { data, loading, error }] = useDeleteCardNewsMutation({
 *   variables: {
 *      input: // value for 'input'
 *   },
 * });
 */
export function useDeleteCardNewsMutation(baseOptions?: ApolloReactHooks.MutationHookOptions<DeleteCardNewsMutation, DeleteCardNewsMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return ApolloReactHooks.useMutation<DeleteCardNewsMutation, DeleteCardNewsMutationVariables>(DeleteCardNewsDocument, options);
      }
export type DeleteCardNewsMutationHookResult = ReturnType<typeof useDeleteCardNewsMutation>;
export type DeleteCardNewsMutationResult = Apollo.MutationResult<DeleteCardNewsMutation>;
export type DeleteCardNewsMutationOptions = Apollo.BaseMutationOptions<DeleteCardNewsMutation, DeleteCardNewsMutationVariables>;
export const DuplicateCardNewsDocument = gql`
    mutation DuplicateCardNews($id: String!) {
  duplicateCardNews(id: $id) {
    success
    message
    cardNews {
      id
      title
      status
      createdAt
    }
  }
}
    `;
export type DuplicateCardNewsMutationFn = Apollo.MutationFunction<DuplicateCardNewsMutation, DuplicateCardNewsMutationVariables>;

/**
 * __useDuplicateCardNewsMutation__
 *
 * To run a mutation, you first call `useDuplicateCardNewsMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useDuplicateCardNewsMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [duplicateCardNewsMutation, { data, loading, error }] = useDuplicateCardNewsMutation({
 *   variables: {
 *      id: // value for 'id'
 *   },
 * });
 */
export function useDuplicateCardNewsMutation(baseOptions?: ApolloReactHooks.MutationHookOptions<DuplicateCardNewsMutation, DuplicateCardNewsMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return ApolloReactHooks.useMutation<DuplicateCardNewsMutation, DuplicateCardNewsMutationVariables>(DuplicateCardNewsDocument, options);
      }
export type DuplicateCardNewsMutationHookResult = ReturnType<typeof useDuplicateCardNewsMutation>;
export type DuplicateCardNewsMutationResult = Apollo.MutationResult<DuplicateCardNewsMutation>;
export type DuplicateCardNewsMutationOptions = Apollo.BaseMutationOptions<DuplicateCardNewsMutation, DuplicateCardNewsMutationVariables>;
export const CreateCardSlideDocument = gql`
    mutation CreateCardSlide($input: OnCreateCardSlideInput!) {
  createCardSlide(input: $input) {
    success
    message
    cardSlide {
      id
      orderIndex
      bgType
      bgColor
      canvasWidth
      canvasHeight
    }
  }
}
    `;
export type CreateCardSlideMutationFn = Apollo.MutationFunction<CreateCardSlideMutation, CreateCardSlideMutationVariables>;

/**
 * __useCreateCardSlideMutation__
 *
 * To run a mutation, you first call `useCreateCardSlideMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreateCardSlideMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createCardSlideMutation, { data, loading, error }] = useCreateCardSlideMutation({
 *   variables: {
 *      input: // value for 'input'
 *   },
 * });
 */
export function useCreateCardSlideMutation(baseOptions?: ApolloReactHooks.MutationHookOptions<CreateCardSlideMutation, CreateCardSlideMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return ApolloReactHooks.useMutation<CreateCardSlideMutation, CreateCardSlideMutationVariables>(CreateCardSlideDocument, options);
      }
export type CreateCardSlideMutationHookResult = ReturnType<typeof useCreateCardSlideMutation>;
export type CreateCardSlideMutationResult = Apollo.MutationResult<CreateCardSlideMutation>;
export type CreateCardSlideMutationOptions = Apollo.BaseMutationOptions<CreateCardSlideMutation, CreateCardSlideMutationVariables>;
export const UpdateCardSlideDocument = gql`
    mutation UpdateCardSlide($input: OnUpdateCardSlideInput!) {
  updateCardSlide(input: $input) {
    success
    cardSlide {
      id
      bgType
      bgColor
      bgGradient {
        stops {
          color
          position
        }
        direction
      }
      bgImageUrl
      canvasJson
      orderIndex
      previewUrl
    }
  }
}
    `;
export type UpdateCardSlideMutationFn = Apollo.MutationFunction<UpdateCardSlideMutation, UpdateCardSlideMutationVariables>;

/**
 * __useUpdateCardSlideMutation__
 *
 * To run a mutation, you first call `useUpdateCardSlideMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useUpdateCardSlideMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [updateCardSlideMutation, { data, loading, error }] = useUpdateCardSlideMutation({
 *   variables: {
 *      input: // value for 'input'
 *   },
 * });
 */
export function useUpdateCardSlideMutation(baseOptions?: ApolloReactHooks.MutationHookOptions<UpdateCardSlideMutation, UpdateCardSlideMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return ApolloReactHooks.useMutation<UpdateCardSlideMutation, UpdateCardSlideMutationVariables>(UpdateCardSlideDocument, options);
      }
export type UpdateCardSlideMutationHookResult = ReturnType<typeof useUpdateCardSlideMutation>;
export type UpdateCardSlideMutationResult = Apollo.MutationResult<UpdateCardSlideMutation>;
export type UpdateCardSlideMutationOptions = Apollo.BaseMutationOptions<UpdateCardSlideMutation, UpdateCardSlideMutationVariables>;
export const SaveCanvasJsonDocument = gql`
    mutation SaveCanvasJson($slideId: String!, $canvasJson: String!) {
  saveCanvasJson(slideId: $slideId, canvasJson: $canvasJson) {
    success
    cardSlide {
      id
      canvasJson
      updatedAt
    }
  }
}
    `;
export type SaveCanvasJsonMutationFn = Apollo.MutationFunction<SaveCanvasJsonMutation, SaveCanvasJsonMutationVariables>;

/**
 * __useSaveCanvasJsonMutation__
 *
 * To run a mutation, you first call `useSaveCanvasJsonMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useSaveCanvasJsonMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [saveCanvasJsonMutation, { data, loading, error }] = useSaveCanvasJsonMutation({
 *   variables: {
 *      slideId: // value for 'slideId'
 *      canvasJson: // value for 'canvasJson'
 *   },
 * });
 */
export function useSaveCanvasJsonMutation(baseOptions?: ApolloReactHooks.MutationHookOptions<SaveCanvasJsonMutation, SaveCanvasJsonMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return ApolloReactHooks.useMutation<SaveCanvasJsonMutation, SaveCanvasJsonMutationVariables>(SaveCanvasJsonDocument, options);
      }
export type SaveCanvasJsonMutationHookResult = ReturnType<typeof useSaveCanvasJsonMutation>;
export type SaveCanvasJsonMutationResult = Apollo.MutationResult<SaveCanvasJsonMutation>;
export type SaveCanvasJsonMutationOptions = Apollo.BaseMutationOptions<SaveCanvasJsonMutation, SaveCanvasJsonMutationVariables>;
export const ReorderSlidesDocument = gql`
    mutation ReorderSlides($cardNewsId: String!, $slideIds: [String!]!) {
  reorderSlides(cardNewsId: $cardNewsId, slideIds: $slideIds) {
    success
    message
  }
}
    `;
export type ReorderSlidesMutationFn = Apollo.MutationFunction<ReorderSlidesMutation, ReorderSlidesMutationVariables>;

/**
 * __useReorderSlidesMutation__
 *
 * To run a mutation, you first call `useReorderSlidesMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useReorderSlidesMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [reorderSlidesMutation, { data, loading, error }] = useReorderSlidesMutation({
 *   variables: {
 *      cardNewsId: // value for 'cardNewsId'
 *      slideIds: // value for 'slideIds'
 *   },
 * });
 */
export function useReorderSlidesMutation(baseOptions?: ApolloReactHooks.MutationHookOptions<ReorderSlidesMutation, ReorderSlidesMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return ApolloReactHooks.useMutation<ReorderSlidesMutation, ReorderSlidesMutationVariables>(ReorderSlidesDocument, options);
      }
export type ReorderSlidesMutationHookResult = ReturnType<typeof useReorderSlidesMutation>;
export type ReorderSlidesMutationResult = Apollo.MutationResult<ReorderSlidesMutation>;
export type ReorderSlidesMutationOptions = Apollo.BaseMutationOptions<ReorderSlidesMutation, ReorderSlidesMutationVariables>;
export const DeleteCardSlideDocument = gql`
    mutation DeleteCardSlide($id: String!) {
  deleteCardSlide(id: $id) {
    success
    message
  }
}
    `;
export type DeleteCardSlideMutationFn = Apollo.MutationFunction<DeleteCardSlideMutation, DeleteCardSlideMutationVariables>;

/**
 * __useDeleteCardSlideMutation__
 *
 * To run a mutation, you first call `useDeleteCardSlideMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useDeleteCardSlideMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [deleteCardSlideMutation, { data, loading, error }] = useDeleteCardSlideMutation({
 *   variables: {
 *      id: // value for 'id'
 *   },
 * });
 */
export function useDeleteCardSlideMutation(baseOptions?: ApolloReactHooks.MutationHookOptions<DeleteCardSlideMutation, DeleteCardSlideMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return ApolloReactHooks.useMutation<DeleteCardSlideMutation, DeleteCardSlideMutationVariables>(DeleteCardSlideDocument, options);
      }
export type DeleteCardSlideMutationHookResult = ReturnType<typeof useDeleteCardSlideMutation>;
export type DeleteCardSlideMutationResult = Apollo.MutationResult<DeleteCardSlideMutation>;
export type DeleteCardSlideMutationOptions = Apollo.BaseMutationOptions<DeleteCardSlideMutation, DeleteCardSlideMutationVariables>;
export const GenerateAiImageDocument = gql`
    mutation GenerateAIImage($input: OnGenerateAIImageInput!) {
  generateAIImage(input: $input) {
    success
    message
    job {
      id
      status
      promptKo
      style
    }
  }
}
    `;
export type GenerateAiImageMutationFn = Apollo.MutationFunction<GenerateAiImageMutation, GenerateAiImageMutationVariables>;

/**
 * __useGenerateAiImageMutation__
 *
 * To run a mutation, you first call `useGenerateAiImageMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useGenerateAiImageMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [generateAiImageMutation, { data, loading, error }] = useGenerateAiImageMutation({
 *   variables: {
 *      input: // value for 'input'
 *   },
 * });
 */
export function useGenerateAiImageMutation(baseOptions?: ApolloReactHooks.MutationHookOptions<GenerateAiImageMutation, GenerateAiImageMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return ApolloReactHooks.useMutation<GenerateAiImageMutation, GenerateAiImageMutationVariables>(GenerateAiImageDocument, options);
      }
export type GenerateAiImageMutationHookResult = ReturnType<typeof useGenerateAiImageMutation>;
export type GenerateAiImageMutationResult = Apollo.MutationResult<GenerateAiImageMutation>;
export type GenerateAiImageMutationOptions = Apollo.BaseMutationOptions<GenerateAiImageMutation, GenerateAiImageMutationVariables>;
export const GetCardNewsDocument = gql`
    query GetCardNews($id: String!) {
  getCardNews(id: $id) {
    success
    message
    cardNews {
      ...CardNewsFields
      slides {
        ...SlideFields
      }
    }
  }
}
    ${CardNewsFieldsFragmentDoc}
${SlideFieldsFragmentDoc}`;

/**
 * __useGetCardNewsQuery__
 *
 * To run a query within a React component, call `useGetCardNewsQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetCardNewsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetCardNewsQuery({
 *   variables: {
 *      id: // value for 'id'
 *   },
 * });
 */
export function useGetCardNewsQuery(baseOptions: ApolloReactHooks.QueryHookOptions<GetCardNewsQuery, GetCardNewsQueryVariables> & ({ variables: GetCardNewsQueryVariables; skip?: boolean; } | { skip: boolean; }) ) {
        const options = {...defaultOptions, ...baseOptions}
        return ApolloReactHooks.useQuery<GetCardNewsQuery, GetCardNewsQueryVariables>(GetCardNewsDocument, options);
      }
export function useGetCardNewsLazyQuery(baseOptions?: ApolloReactHooks.LazyQueryHookOptions<GetCardNewsQuery, GetCardNewsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return ApolloReactHooks.useLazyQuery<GetCardNewsQuery, GetCardNewsQueryVariables>(GetCardNewsDocument, options);
        }
// @ts-ignore
export function useGetCardNewsSuspenseQuery(baseOptions?: ApolloReactHooks.SuspenseQueryHookOptions<GetCardNewsQuery, GetCardNewsQueryVariables>): ApolloReactHooks.UseSuspenseQueryResult<GetCardNewsQuery, GetCardNewsQueryVariables>;
export function useGetCardNewsSuspenseQuery(baseOptions?: ApolloReactHooks.SkipToken | ApolloReactHooks.SuspenseQueryHookOptions<GetCardNewsQuery, GetCardNewsQueryVariables>): ApolloReactHooks.UseSuspenseQueryResult<GetCardNewsQuery | undefined, GetCardNewsQueryVariables>;
export function useGetCardNewsSuspenseQuery(baseOptions?: ApolloReactHooks.SkipToken | ApolloReactHooks.SuspenseQueryHookOptions<GetCardNewsQuery, GetCardNewsQueryVariables>) {
          const options = baseOptions === ApolloReactHooks.skipToken ? baseOptions : {...defaultOptions, ...baseOptions}
          return ApolloReactHooks.useSuspenseQuery<GetCardNewsQuery, GetCardNewsQueryVariables>(GetCardNewsDocument, options);
        }
export type GetCardNewsQueryHookResult = ReturnType<typeof useGetCardNewsQuery>;
export type GetCardNewsLazyQueryHookResult = ReturnType<typeof useGetCardNewsLazyQuery>;
export type GetCardNewsSuspenseQueryHookResult = ReturnType<typeof useGetCardNewsSuspenseQuery>;
export type GetCardNewsQueryResult = Apollo.QueryResult<GetCardNewsQuery, GetCardNewsQueryVariables>;
export const GetCardNewsListDocument = gql`
    query GetCardNewsList($input: OnGetCardNewsListInput!) {
  getCardNewsList(input: $input) {
    success
    message
    total
    page
    limit
    totalPages
    cardNewsList {
      ...CardNewsFields
    }
  }
}
    ${CardNewsFieldsFragmentDoc}`;

/**
 * __useGetCardNewsListQuery__
 *
 * To run a query within a React component, call `useGetCardNewsListQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetCardNewsListQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetCardNewsListQuery({
 *   variables: {
 *      input: // value for 'input'
 *   },
 * });
 */
export function useGetCardNewsListQuery(baseOptions: ApolloReactHooks.QueryHookOptions<GetCardNewsListQuery, GetCardNewsListQueryVariables> & ({ variables: GetCardNewsListQueryVariables; skip?: boolean; } | { skip: boolean; }) ) {
        const options = {...defaultOptions, ...baseOptions}
        return ApolloReactHooks.useQuery<GetCardNewsListQuery, GetCardNewsListQueryVariables>(GetCardNewsListDocument, options);
      }
export function useGetCardNewsListLazyQuery(baseOptions?: ApolloReactHooks.LazyQueryHookOptions<GetCardNewsListQuery, GetCardNewsListQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return ApolloReactHooks.useLazyQuery<GetCardNewsListQuery, GetCardNewsListQueryVariables>(GetCardNewsListDocument, options);
        }
// @ts-ignore
export function useGetCardNewsListSuspenseQuery(baseOptions?: ApolloReactHooks.SuspenseQueryHookOptions<GetCardNewsListQuery, GetCardNewsListQueryVariables>): ApolloReactHooks.UseSuspenseQueryResult<GetCardNewsListQuery, GetCardNewsListQueryVariables>;
export function useGetCardNewsListSuspenseQuery(baseOptions?: ApolloReactHooks.SkipToken | ApolloReactHooks.SuspenseQueryHookOptions<GetCardNewsListQuery, GetCardNewsListQueryVariables>): ApolloReactHooks.UseSuspenseQueryResult<GetCardNewsListQuery | undefined, GetCardNewsListQueryVariables>;
export function useGetCardNewsListSuspenseQuery(baseOptions?: ApolloReactHooks.SkipToken | ApolloReactHooks.SuspenseQueryHookOptions<GetCardNewsListQuery, GetCardNewsListQueryVariables>) {
          const options = baseOptions === ApolloReactHooks.skipToken ? baseOptions : {...defaultOptions, ...baseOptions}
          return ApolloReactHooks.useSuspenseQuery<GetCardNewsListQuery, GetCardNewsListQueryVariables>(GetCardNewsListDocument, options);
        }
export type GetCardNewsListQueryHookResult = ReturnType<typeof useGetCardNewsListQuery>;
export type GetCardNewsListLazyQueryHookResult = ReturnType<typeof useGetCardNewsListLazyQuery>;
export type GetCardNewsListSuspenseQueryHookResult = ReturnType<typeof useGetCardNewsListSuspenseQuery>;
export type GetCardNewsListQueryResult = Apollo.QueryResult<GetCardNewsListQuery, GetCardNewsListQueryVariables>;
export const GetSlidesByCardNewsDocument = gql`
    query GetSlidesByCardNews($cardNewsId: String!) {
  getSlidesByCardNews(cardNewsId: $cardNewsId) {
    success
    message
    slides {
      ...SlideFields
    }
  }
}
    ${SlideFieldsFragmentDoc}`;

/**
 * __useGetSlidesByCardNewsQuery__
 *
 * To run a query within a React component, call `useGetSlidesByCardNewsQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetSlidesByCardNewsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetSlidesByCardNewsQuery({
 *   variables: {
 *      cardNewsId: // value for 'cardNewsId'
 *   },
 * });
 */
export function useGetSlidesByCardNewsQuery(baseOptions: ApolloReactHooks.QueryHookOptions<GetSlidesByCardNewsQuery, GetSlidesByCardNewsQueryVariables> & ({ variables: GetSlidesByCardNewsQueryVariables; skip?: boolean; } | { skip: boolean; }) ) {
        const options = {...defaultOptions, ...baseOptions}
        return ApolloReactHooks.useQuery<GetSlidesByCardNewsQuery, GetSlidesByCardNewsQueryVariables>(GetSlidesByCardNewsDocument, options);
      }
export function useGetSlidesByCardNewsLazyQuery(baseOptions?: ApolloReactHooks.LazyQueryHookOptions<GetSlidesByCardNewsQuery, GetSlidesByCardNewsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return ApolloReactHooks.useLazyQuery<GetSlidesByCardNewsQuery, GetSlidesByCardNewsQueryVariables>(GetSlidesByCardNewsDocument, options);
        }
// @ts-ignore
export function useGetSlidesByCardNewsSuspenseQuery(baseOptions?: ApolloReactHooks.SuspenseQueryHookOptions<GetSlidesByCardNewsQuery, GetSlidesByCardNewsQueryVariables>): ApolloReactHooks.UseSuspenseQueryResult<GetSlidesByCardNewsQuery, GetSlidesByCardNewsQueryVariables>;
export function useGetSlidesByCardNewsSuspenseQuery(baseOptions?: ApolloReactHooks.SkipToken | ApolloReactHooks.SuspenseQueryHookOptions<GetSlidesByCardNewsQuery, GetSlidesByCardNewsQueryVariables>): ApolloReactHooks.UseSuspenseQueryResult<GetSlidesByCardNewsQuery | undefined, GetSlidesByCardNewsQueryVariables>;
export function useGetSlidesByCardNewsSuspenseQuery(baseOptions?: ApolloReactHooks.SkipToken | ApolloReactHooks.SuspenseQueryHookOptions<GetSlidesByCardNewsQuery, GetSlidesByCardNewsQueryVariables>) {
          const options = baseOptions === ApolloReactHooks.skipToken ? baseOptions : {...defaultOptions, ...baseOptions}
          return ApolloReactHooks.useSuspenseQuery<GetSlidesByCardNewsQuery, GetSlidesByCardNewsQueryVariables>(GetSlidesByCardNewsDocument, options);
        }
export type GetSlidesByCardNewsQueryHookResult = ReturnType<typeof useGetSlidesByCardNewsQuery>;
export type GetSlidesByCardNewsLazyQueryHookResult = ReturnType<typeof useGetSlidesByCardNewsLazyQuery>;
export type GetSlidesByCardNewsSuspenseQueryHookResult = ReturnType<typeof useGetSlidesByCardNewsSuspenseQuery>;
export type GetSlidesByCardNewsQueryResult = Apollo.QueryResult<GetSlidesByCardNewsQuery, GetSlidesByCardNewsQueryVariables>;
export const GetAiImageJobDocument = gql`
    query GetAIImageJob($jobId: String!) {
  getAIImageJob(jobId: $jobId) {
    success
    job {
      id
      status
      resultUrl
      errorMessage
      promptKo
      style
    }
  }
}
    `;

/**
 * __useGetAiImageJobQuery__
 *
 * To run a query within a React component, call `useGetAiImageJobQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetAiImageJobQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetAiImageJobQuery({
 *   variables: {
 *      jobId: // value for 'jobId'
 *   },
 * });
 */
export function useGetAiImageJobQuery(baseOptions: ApolloReactHooks.QueryHookOptions<GetAiImageJobQuery, GetAiImageJobQueryVariables> & ({ variables: GetAiImageJobQueryVariables; skip?: boolean; } | { skip: boolean; }) ) {
        const options = {...defaultOptions, ...baseOptions}
        return ApolloReactHooks.useQuery<GetAiImageJobQuery, GetAiImageJobQueryVariables>(GetAiImageJobDocument, options);
      }
export function useGetAiImageJobLazyQuery(baseOptions?: ApolloReactHooks.LazyQueryHookOptions<GetAiImageJobQuery, GetAiImageJobQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return ApolloReactHooks.useLazyQuery<GetAiImageJobQuery, GetAiImageJobQueryVariables>(GetAiImageJobDocument, options);
        }
// @ts-ignore
export function useGetAiImageJobSuspenseQuery(baseOptions?: ApolloReactHooks.SuspenseQueryHookOptions<GetAiImageJobQuery, GetAiImageJobQueryVariables>): ApolloReactHooks.UseSuspenseQueryResult<GetAiImageJobQuery, GetAiImageJobQueryVariables>;
export function useGetAiImageJobSuspenseQuery(baseOptions?: ApolloReactHooks.SkipToken | ApolloReactHooks.SuspenseQueryHookOptions<GetAiImageJobQuery, GetAiImageJobQueryVariables>): ApolloReactHooks.UseSuspenseQueryResult<GetAiImageJobQuery | undefined, GetAiImageJobQueryVariables>;
export function useGetAiImageJobSuspenseQuery(baseOptions?: ApolloReactHooks.SkipToken | ApolloReactHooks.SuspenseQueryHookOptions<GetAiImageJobQuery, GetAiImageJobQueryVariables>) {
          const options = baseOptions === ApolloReactHooks.skipToken ? baseOptions : {...defaultOptions, ...baseOptions}
          return ApolloReactHooks.useSuspenseQuery<GetAiImageJobQuery, GetAiImageJobQueryVariables>(GetAiImageJobDocument, options);
        }
export type GetAiImageJobQueryHookResult = ReturnType<typeof useGetAiImageJobQuery>;
export type GetAiImageJobLazyQueryHookResult = ReturnType<typeof useGetAiImageJobLazyQuery>;
export type GetAiImageJobSuspenseQueryHookResult = ReturnType<typeof useGetAiImageJobSuspenseQuery>;
export type GetAiImageJobQueryResult = Apollo.QueryResult<GetAiImageJobQuery, GetAiImageJobQueryVariables>;
export const GetAiImageJobsDocument = gql`
    query GetAIImageJobs {
  getAIImageJobs {
    success
    jobs {
      id
      promptKo
      style
      status
      resultUrl
      createdAt
    }
  }
}
    `;

/**
 * __useGetAiImageJobsQuery__
 *
 * To run a query within a React component, call `useGetAiImageJobsQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetAiImageJobsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetAiImageJobsQuery({
 *   variables: {
 *   },
 * });
 */
export function useGetAiImageJobsQuery(baseOptions?: ApolloReactHooks.QueryHookOptions<GetAiImageJobsQuery, GetAiImageJobsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return ApolloReactHooks.useQuery<GetAiImageJobsQuery, GetAiImageJobsQueryVariables>(GetAiImageJobsDocument, options);
      }
export function useGetAiImageJobsLazyQuery(baseOptions?: ApolloReactHooks.LazyQueryHookOptions<GetAiImageJobsQuery, GetAiImageJobsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return ApolloReactHooks.useLazyQuery<GetAiImageJobsQuery, GetAiImageJobsQueryVariables>(GetAiImageJobsDocument, options);
        }
// @ts-ignore
export function useGetAiImageJobsSuspenseQuery(baseOptions?: ApolloReactHooks.SuspenseQueryHookOptions<GetAiImageJobsQuery, GetAiImageJobsQueryVariables>): ApolloReactHooks.UseSuspenseQueryResult<GetAiImageJobsQuery, GetAiImageJobsQueryVariables>;
export function useGetAiImageJobsSuspenseQuery(baseOptions?: ApolloReactHooks.SkipToken | ApolloReactHooks.SuspenseQueryHookOptions<GetAiImageJobsQuery, GetAiImageJobsQueryVariables>): ApolloReactHooks.UseSuspenseQueryResult<GetAiImageJobsQuery | undefined, GetAiImageJobsQueryVariables>;
export function useGetAiImageJobsSuspenseQuery(baseOptions?: ApolloReactHooks.SkipToken | ApolloReactHooks.SuspenseQueryHookOptions<GetAiImageJobsQuery, GetAiImageJobsQueryVariables>) {
          const options = baseOptions === ApolloReactHooks.skipToken ? baseOptions : {...defaultOptions, ...baseOptions}
          return ApolloReactHooks.useSuspenseQuery<GetAiImageJobsQuery, GetAiImageJobsQueryVariables>(GetAiImageJobsDocument, options);
        }
export type GetAiImageJobsQueryHookResult = ReturnType<typeof useGetAiImageJobsQuery>;
export type GetAiImageJobsLazyQueryHookResult = ReturnType<typeof useGetAiImageJobsLazyQuery>;
export type GetAiImageJobsSuspenseQueryHookResult = ReturnType<typeof useGetAiImageJobsSuspenseQuery>;
export type GetAiImageJobsQueryResult = Apollo.QueryResult<GetAiImageJobsQuery, GetAiImageJobsQueryVariables>;
export const MeDocument = gql`
    query Me {
  me {
    id
    nickname
    email
    avatarUrl
    role
    walletAddress
  }
}
    `;

/**
 * __useMeQuery__
 *
 * To run a query within a React component, call `useMeQuery` and pass it any options that fit your needs.
 * When your component renders, `useMeQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useMeQuery({
 *   variables: {
 *   },
 * });
 */
export function useMeQuery(baseOptions?: ApolloReactHooks.QueryHookOptions<MeQuery, MeQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return ApolloReactHooks.useQuery<MeQuery, MeQueryVariables>(MeDocument, options);
      }
export function useMeLazyQuery(baseOptions?: ApolloReactHooks.LazyQueryHookOptions<MeQuery, MeQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return ApolloReactHooks.useLazyQuery<MeQuery, MeQueryVariables>(MeDocument, options);
        }
// @ts-ignore
export function useMeSuspenseQuery(baseOptions?: ApolloReactHooks.SuspenseQueryHookOptions<MeQuery, MeQueryVariables>): ApolloReactHooks.UseSuspenseQueryResult<MeQuery, MeQueryVariables>;
export function useMeSuspenseQuery(baseOptions?: ApolloReactHooks.SkipToken | ApolloReactHooks.SuspenseQueryHookOptions<MeQuery, MeQueryVariables>): ApolloReactHooks.UseSuspenseQueryResult<MeQuery | undefined, MeQueryVariables>;
export function useMeSuspenseQuery(baseOptions?: ApolloReactHooks.SkipToken | ApolloReactHooks.SuspenseQueryHookOptions<MeQuery, MeQueryVariables>) {
          const options = baseOptions === ApolloReactHooks.skipToken ? baseOptions : {...defaultOptions, ...baseOptions}
          return ApolloReactHooks.useSuspenseQuery<MeQuery, MeQueryVariables>(MeDocument, options);
        }
export type MeQueryHookResult = ReturnType<typeof useMeQuery>;
export type MeLazyQueryHookResult = ReturnType<typeof useMeLazyQuery>;
export type MeSuspenseQueryHookResult = ReturnType<typeof useMeSuspenseQuery>;
export type MeQueryResult = Apollo.QueryResult<MeQuery, MeQueryVariables>;