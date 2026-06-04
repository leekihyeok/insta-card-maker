import { gql } from '@apollo/client';

export const LOGIN = gql`
  mutation Login($input: OnLoginInput!) {
    login(input: $input) {
      success
      message
      accessToken
      refreshToken
      user { id nickname email role avatarUrl }
    }
  }
`;

export const REGISTER = gql`
  mutation Register($input: OnRegisterInput!) {
    register(input: $input) {
      success
      message
      accessToken
      user { id nickname email role }
    }
  }
`;

export const CREATE_CARD_NEWS = gql`
  mutation CreateCardNews($input: OnCreateCardNewsInput!) {
    createCardNews(input: $input) {
      success
      message
      cardNews { id title status createdAt }
    }
  }
`;

export const UPDATE_CARD_NEWS = gql`
  mutation UpdateCardNews($input: OnUpdateCardNewsInput!) {
    updateCardNews(input: $input) {
      success
      message
      cardNews { id title description thumbnailUrl status isPublic tags }
    }
  }
`;

export const DELETE_CARD_NEWS = gql`
  mutation DeleteCardNews($input: OnDeleteCardNewsInput!) {
    deleteCardNews(input: $input) {
      success
      message
    }
  }
`;

export const DUPLICATE_CARD_NEWS = gql`
  mutation DuplicateCardNews($id: String!) {
    duplicateCardNews(id: $id) {
      success
      message
      cardNews { id title status createdAt }
    }
  }
`;

export const CREATE_CARD_SLIDE = gql`
  mutation CreateCardSlide($input: OnCreateCardSlideInput!) {
    createCardSlide(input: $input) {
      success
      message
      cardSlide { id orderIndex bgType bgColor canvasWidth canvasHeight }
    }
  }
`;

export const UPDATE_CARD_SLIDE = gql`
  mutation UpdateCardSlide($input: OnUpdateCardSlideInput!) {
    updateCardSlide(input: $input) {
      success
      cardSlide { id bgType bgColor bgGradient { stops { color position } direction } bgImageUrl canvasJson orderIndex previewUrl }
    }
  }
`;

export const SAVE_CANVAS_JSON = gql`
  mutation SaveCanvasJson($slideId: String!, $canvasJson: String!) {
    saveCanvasJson(slideId: $slideId, canvasJson: $canvasJson) {
      success
      cardSlide { id canvasJson updatedAt }
    }
  }
`;

export const REORDER_SLIDES = gql`
  mutation ReorderSlides($cardNewsId: String!, $slideIds: [String!]!) {
    reorderSlides(cardNewsId: $cardNewsId, slideIds: $slideIds) {
      success
      message
    }
  }
`;

export const DELETE_CARD_SLIDE = gql`
  mutation DeleteCardSlide($id: String!) {
    deleteCardSlide(id: $id) {
      success
      message
    }
  }
`;

export const GENERATE_AI_IMAGE = gql`
  mutation GenerateAIImage($input: OnGenerateAIImageInput!) {
    generateAIImage(input: $input) {
      success
      message
      job { id status promptKo style }
    }
  }
`;
