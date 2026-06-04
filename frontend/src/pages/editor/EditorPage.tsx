import React, { useCallback, useRef, useEffect, useState } from 'react';
import { Box } from '@mui/material';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@apollo/client';
import { GET_CARD_NEWS } from '../../graphql/queries/cardNews';
import { UPDATE_CARD_NEWS, UPDATE_CARD_SLIDE } from '../../graphql/mutations/cardNews';
import { useAppDispatch, useAppSelector } from '../../store';
import { setCardNews, setActiveSlide, updateSlide, updateSlideJson, resetEditor } from '../../store/slices/editorSlice';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

async function uploadDataUrl(dataUrl: string): Promise<string | null> {
  try {
    const token = localStorage.getItem('accessToken');
    const blob = await (await fetch(dataUrl)).blob();
    const form = new FormData();
    form.append('file', blob, 'thumbnail.jpg');
    const res = await fetch(`${API_URL}/upload/image?folder=uploads`, {
      method: 'POST',
      headers: { authorization: `Bearer ${token ?? ''}` },
      body: form,
    });
    if (!res.ok) return null;
    const data = await res.json();
    return (data.url as string) ?? null;
  } catch {
    return null;
  }
}

import CanvasEditor from '../../components/canvas/CanvasEditor';
import SlidePanel from '../../components/canvas/SlidePanel';
import Sidebar from '../../components/sidebar/Sidebar';
import EditorToolbar from '../../components/canvas/EditorToolbar';
import LayerPanel from '../../components/panels/LayerPanel';
import { useAutoSave } from '../../hooks/useAutoSave';
import { useCanvas } from '../../hooks/useCanvas';

const EditorPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { activeSlideId, slides, historyIndex } = useAppSelector((s) => s.editor);

  const canvasApiRef = useRef<ReturnType<typeof useCanvas> | null>(null);
  const [canvasApi, setCanvasApi] = useState<ReturnType<typeof useCanvas> | null>(null);
  const previewTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const activeSlideIdRef = useRef(activeSlideId);
  const slidesRef = useRef(slides);

  useEffect(() => { activeSlideIdRef.current = activeSlideId; }, [activeSlideId]);
  useEffect(() => { slidesRef.current = slides; }, [slides]);

  // ── 배경 이미지 대기 업로드 ──────────────────────────────────────────────────
  const pendingBgFileRef = useRef<File | null>(null);
  const handlePendingBgFile = useCallback((file: File | null) => {
    pendingBgFileRef.current = file;
  }, []);

  const uploadAndApplyPendingBg = useCallback(async () => {
    const file = pendingBgFileRef.current;
    if (!file || !canvasApiRef.current) return;
    const token = localStorage.getItem('accessToken');
    const form = new FormData();
    form.append('file', file);
    const res = await fetch(`${API_URL}/upload/image?folder=backgrounds`, {
      method: 'POST',
      headers: { authorization: `Bearer ${token ?? ''}` },
      body: form,
    });
    if (res.ok) {
      const data = await res.json();
      await canvasApiRef.current.setBackgroundImage(data.url as string);
      pendingBgFileRef.current = null;
    }
  }, []);

  // ── GraphQL ─────────────────────────────────────────────────────────────────
  const [updateCardNewsMutation]  = useMutation(UPDATE_CARD_NEWS);
  const [updateCardSlideMutation] = useMutation(UPDATE_CARD_SLIDE);

  const { loading } = useQuery(GET_CARD_NEWS, {
    variables: { id },
    skip: !id,
    onCompleted: (data) => {
      if (data?.getCardNews?.cardNews) {
        dispatch(setCardNews(data.getCardNews.cardNews));
        const firstSlide = data.getCardNews.cardNews.slides?.[0];
        if (firstSlide) dispatch(setActiveSlide(firstSlide.id));
      }
    },
  });

  const getCanvasJson = useCallback(() => canvasApiRef.current?.exportToJson?.() ?? '', []);
  const { save: saveToBackend, saveSlide } = useAutoSave(activeSlideId, getCanvasJson);
  const saveSlideRef = useRef(saveSlide);
  useEffect(() => { saveSlideRef.current = saveSlide; }, [saveSlide]);

  useEffect(() => { return () => { dispatch(resetEditor()); }; }, [dispatch]);

  // ── 썸네일 캡처 ─────────────────────────────────────────────────────────────
  // uploadToServer=true 시 Cloudinary에 올리고 DB에도 저장 (나갔다 와도 유지)
  const capturePreview = useCallback(async (uploadToServer = false) => {
    const slideId = activeSlideIdRef.current;
    if (!slideId || !canvasApiRef.current) return;
    const dataUrl = canvasApiRef.current.exportToDataUrl('jpeg', 0.6, 0.2);
    if (!dataUrl) return;

    // Redux 즉시 반영
    dispatch(updateSlide({ id: slideId, previewUrl: dataUrl }));

    if (uploadToServer) {
      const url = await uploadDataUrl(dataUrl);
      if (!url) return;
      // 슬라이드 thumbnailUrl DB 저장
      updateCardSlideMutation({ variables: { input: { id: slideId, previewUrl: url } } })
        .catch(console.error);
      // 첫 번째 슬라이드면 카드뉴스 썸네일도 갱신
      const currentSlides = slidesRef.current;
      if (id && currentSlides.length > 0 && currentSlides[0].id === slideId) {
        updateCardNewsMutation({ variables: { input: { id, thumbnailUrl: url } } })
          .catch(console.error);
      }
    }
  }, [dispatch, id, updateCardNewsMutation, updateCardSlideMutation]);

  // 안정 참조 (load useEffect 안에서 deps 없이 사용)
  const capturePreviewRef = useRef(capturePreview);
  useEffect(() => { capturePreviewRef.current = capturePreview; }, [capturePreview]);

  // historyIndex가 바뀔 때마다(= canvas 변경마다) 300ms 후 빠른 로컬 썸네일 갱신
  useEffect(() => {
    if (historyIndex < 0) return;
    if (previewTimerRef.current) clearTimeout(previewTimerRef.current);
    previewTimerRef.current = setTimeout(() => capturePreviewRef.current(false), 300);
    return () => { if (previewTimerRef.current) clearTimeout(previewTimerRef.current); };
  }, [historyIndex]);

  // ── 슬라이드 전환 ────────────────────────────────────────────────────────────
  const pendingSlideRef = useRef<string | null>(null); // 로딩 중 요청된 슬라이드 ID

  const handleSlideSelect = useCallback(async (newSlideId: string) => {
    if (newSlideId === activeSlideIdRef.current) return;

    // 이전 슬라이드 JSON 로딩 중이면 → 완료 후 전환하도록 예약만 하고 리턴
    if (canvasApiRef.current?.getIsLoadingJson?.()) {
      pendingSlideRef.current = newSlideId;
      return;
    }

    pendingSlideRef.current = null;
    await uploadAndApplyPendingBg();

    const currentSlideId = activeSlideIdRef.current;
    const json = canvasApiRef.current?.exportToJson?.();
    if (currentSlideId && json && json !== '{}') {
      dispatch(updateSlideJson({ id: currentSlideId, canvasJson: json }));
      saveSlideRef.current(currentSlideId, json);
    }
    dispatch(setActiveSlide(newSlideId));
  }, [dispatch, uploadAndApplyPendingBg]);

  // ── 캔버스 준비 & 슬라이드 JSON 로드 ────────────────────────────────────────
  const handleCanvasReady = useCallback((api: ReturnType<typeof useCanvas>) => {
    canvasApiRef.current = api;
    setCanvasApi(api);
  }, []);

  const activeSlide = slides.find((s) => s.id === activeSlideId);
  const handleSlideSelectRef = useRef(handleSlideSelect);
  useEffect(() => { handleSlideSelectRef.current = handleSlideSelect; }, [handleSlideSelect]);

  useEffect(() => {
    if (!canvasApi) return;

    if (!activeSlide?.canvasJson) {
      // 새 슬라이드 또는 빈 슬라이드 → 캔버스 초기화
      const canvas = canvasApi.getCanvas?.();
      if (canvas) {
        canvas.discardActiveObject();
        canvas.clear();
        (canvas as any).backgroundColor = '#ffffff';
        canvas.renderAll();
      }
      // pending 슬라이드가 있으면 즉시 처리 (빈 슬라이드는 로딩 없이 바로 완료)
      if (pendingSlideRef.current) {
        const pending = pendingSlideRef.current;
        pendingSlideRef.current = null;
        handleSlideSelectRef.current(pending);
      }
      return;
    }

    canvasApi.loadFromJson(activeSlide.canvasJson).then(() => {
      // 로딩 완료 후 pending 슬라이드가 있으면 이어서 전환
      if (pendingSlideRef.current) {
        const pending = pendingSlideRef.current;
        pendingSlideRef.current = null;
        handleSlideSelectRef.current(pending);
      }
    });

    const t = setTimeout(() => capturePreviewRef.current(false), 800);
    return () => clearTimeout(t);
  // activeSlide?.id 기준으로 트리거
  }, [canvasApi, activeSlide?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── 저장 ────────────────────────────────────────────────────────────────────
  const handleManualSave = useCallback(async () => {
    await uploadAndApplyPendingBg();
    // 썸네일도 Cloudinary에 업로드해서 DB에 저장 (나갔다 와도 유지)
    await capturePreview(true);
    const json = canvasApiRef.current?.exportToJson?.();
    if (activeSlideId && json && json !== '{}') {
      dispatch(updateSlideJson({ id: activeSlideId, canvasJson: json }));
    }
    await saveToBackend();
  }, [uploadAndApplyPendingBg, capturePreview, saveToBackend, activeSlideId, dispatch]);

  const handleBack = useCallback(async () => {
    await uploadAndApplyPendingBg();
    await capturePreview(true);
    const json = canvasApiRef.current?.exportToJson?.();
    if (activeSlideId && json && json !== '{}') {
      dispatch(updateSlideJson({ id: activeSlideId, canvasJson: json }));
    }
    await saveToBackend();
    navigate('/dashboard');
  }, [uploadAndApplyPendingBg, capturePreview, saveToBackend, activeSlideId, dispatch, navigate]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', bgcolor: '#0a0a14' }}>
        <Box sx={{ width: 40, height: 40, border: '3px solid rgba(124,58,237,0.3)', borderTop: '3px solid #7c3aed', borderRadius: '50%', animation: 'spin 1s linear infinite', '@keyframes spin': { '0%': { transform: 'rotate(0deg)' }, '100%': { transform: 'rotate(360deg)' } } }} />
      </Box>
    );
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100vh', bgcolor: '#0a0a14', overflow: 'hidden' }}>
      <EditorToolbar canvasApi={canvasApi} onManualSave={handleManualSave} onBack={handleBack} />

      <Box sx={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        <Sidebar canvasApi={canvasApi} onPendingBgFile={handlePendingBgFile} />

        {id && <SlidePanel cardNewsId={id} onSlideSelect={handleSlideSelect} />}

        <Box sx={{ flex: 1, overflow: 'hidden' }}>
          <CanvasEditor onCanvasReady={handleCanvasReady} />
        </Box>

        <Box sx={{
          width: 220, flexShrink: 0, bgcolor: '#0f0f1a',
          borderLeft: '1px solid rgba(255,255,255,0.08)',
          overflow: 'hidden', display: 'flex', flexDirection: 'column',
        }}>
          <LayerPanel canvasApi={canvasApi} />
        </Box>
      </Box>
    </Box>
  );
};

export default EditorPage;
