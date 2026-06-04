import { gql } from '@apollo/client';

const CARD_NEWS_FRAGMENT = gql`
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

const SLIDE_FRAGMENT = gql`
  fragment SlideFields on CardSlide {
    id
    orderIndex
    bgType
    bgColor
    bgGradient {
      stops { color position }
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

export const GET_CARD_NEWS = gql`
  ${CARD_NEWS_FRAGMENT}
  ${SLIDE_FRAGMENT}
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
`;

export const GET_CARD_NEWS_LIST = gql`
  ${CARD_NEWS_FRAGMENT}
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
`;

export const GET_SLIDES_BY_CARD_NEWS = gql`
  ${SLIDE_FRAGMENT}
  query GetSlidesByCardNews($cardNewsId: String!) {
    getSlidesByCardNews(cardNewsId: $cardNewsId) {
      success
      message
      slides {
        ...SlideFields
      }
    }
  }
`;

export const GET_AI_IMAGE_JOB = gql`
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

export const GET_AI_IMAGE_JOBS = gql`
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

export const GET_ME = gql`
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
