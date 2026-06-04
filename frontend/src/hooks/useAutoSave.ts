import { useEffect, useRef, useCallback } from 'react';
import { useMutation } from '@apollo/client';
import { useAppDispatch, useAppSelector } from '../store';
import { setAutoSaving, setLastSaved, updateSlideJson } from '../store/slices/editorSlice';
import { SAVE_CANVAS_JSON } from '../graphql/mutations/cardNews';

const AUTO_SAVE_INTERVAL = 60 * 1000; // 1분

export const useAutoSave = (
  activeSlideId: string | null,
  getCanvasJson: () => string,
) => {
  const dispatch = useAppDispatch();
  const { isDirty } = useAppSelector((s) => s.editor);
  const isDirtyRef = useRef(isDirty);
  const [saveCanvasJson] = useMutation(SAVE_CANVAS_JSON);

  useEffect(() => { isDirtyRef.current = isDirty; }, [isDirty]);

  const saveSlide = useCallback(async (slideId: string, json: string) => {
    if (!slideId || !json || json === '{}') return;
    try {
      await saveCanvasJson({ variables: { slideId, canvasJson: json } });
      dispatch(updateSlideJson({ id: slideId, canvasJson: json }));
      dispatch(setLastSaved(new Date().toISOString()));
    } catch (e) {
      console.error('[SaveSlide] failed', e);
    }
  }, [saveCanvasJson, dispatch]);

  const save = useCallback(async () => {
    if (!activeSlideId) return;
    const json = getCanvasJson();
    if (!json || json === '{}') return;

    dispatch(setAutoSaving(true));
    try {
      await saveCanvasJson({ variables: { slideId: activeSlideId, canvasJson: json } });
      dispatch(updateSlideJson({ id: activeSlideId, canvasJson: json }));
      dispatch(setLastSaved(new Date().toISOString()));
    } catch (e) {
      console.error('[AutoSave] failed', e);
    } finally {
      dispatch(setAutoSaving(false));
    }
  }, [activeSlideId, getCanvasJson, saveCanvasJson, dispatch]);

  // 1분마다 변경사항이 있으면 저장
  useEffect(() => {
    const interval = setInterval(() => {
      if (isDirtyRef.current) save();
    }, AUTO_SAVE_INTERVAL);
    return () => clearInterval(interval);
  }, [save]);

  return { save, saveSlide };
};
