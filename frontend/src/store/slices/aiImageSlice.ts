import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import { AIImageStyle } from '../../types';

interface AIImageJob {
  id: string;
  promptKo: string;
  style: AIImageStyle;
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
  resultUrl?: string;
  errorMessage?: string;
  createdAt: string;
}

interface AIImageState {
  jobs: AIImageJob[];
  isGenerating: boolean;
  pollingJobId: string | null;
  selectedStyle: AIImageStyle;
  prompt: string;
}

const initialState: AIImageState = {
  jobs: [],
  isGenerating: false,
  pollingJobId: null,
  selectedStyle: AIImageStyle.REALISTIC,
  prompt: '',
};

const aiImageSlice = createSlice({
  name: 'aiImage',
  initialState,
  reducers: {
    setPrompt(state, action: PayloadAction<string>) {
      state.prompt = action.payload;
    },
    setSelectedStyle(state, action: PayloadAction<AIImageStyle>) {
      state.selectedStyle = action.payload;
    },
    addJob(state, action: PayloadAction<AIImageJob>) {
      state.jobs.unshift(action.payload);
      state.pollingJobId = action.payload.id;
      state.isGenerating = true;
    },
    updateJob(state, action: PayloadAction<Partial<AIImageJob> & { id: string }>) {
      const idx = state.jobs.findIndex((j) => j.id === action.payload.id);
      if (idx !== -1) {
        state.jobs[idx] = { ...state.jobs[idx], ...action.payload };
        if (action.payload.status === 'COMPLETED' || action.payload.status === 'FAILED') {
          state.isGenerating = false;
          state.pollingJobId = null;
        }
      }
    },
    setJobs(state, action: PayloadAction<AIImageJob[]>) {
      state.jobs = action.payload;
    },
    clearPolling(state) {
      state.isGenerating = false;
      state.pollingJobId = null;
    },
  },
});

export const { setPrompt, setSelectedStyle, addJob, updateJob, setJobs, clearPolling } = aiImageSlice.actions;
export default aiImageSlice.reducer;
