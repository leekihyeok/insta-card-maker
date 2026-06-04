import React, { useRef, useEffect, useCallback } from 'react';
import { Box, CircularProgress, Button } from '@mui/material';
import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import { useCanvas } from '../../hooks/useCanvas';
import { useAppSelector, useAppDispatch } from '../../store';
import { setCanvasScale, setSelectedElements } from '../../store/slices/editorSlice';

interface CanvasEditorProps {
  onCanvasReady?: (api: ReturnType<typeof useCanvas>) => void;
}

const CanvasEditor: React.FC<CanvasEditorProps> = ({ onCanvasReady }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dispatch = useAppDispatch();
  const { canvasScale, showGrid, isCroppingMode } = useAppSelector((s) => s.editor);
  const canvasApi = useCanvas(canvasRef);

  // 캔버스 주변 남색 배경 클릭 시 선택 해제
  const handleBgClick = useCallback((e: React.MouseEvent) => {
    if (e.target !== e.currentTarget) return; // 캔버스 위 클릭은 무시
    const canvas = canvasApi.getCanvas();
    if (!canvas) return;
    const active = canvas.getActiveObject() as any;
    if (active?.isEditing) active.exitEditing();
    canvas.discardActiveObject();
    canvas.renderAll();
    dispatch(setSelectedElements([]));
  }, [canvasApi, dispatch]);

  useEffect(() => {
    if (canvasApi.isReady && onCanvasReady) {
      onCanvasReady(canvasApi);
    }
  }, [canvasApi.isReady, onCanvasReady]);

  // 마우스 휠 스케일 조절
  const handleWheel = useCallback((e: WheelEvent) => {
    if (!(e.ctrlKey || e.metaKey)) return;
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.05 : 0.05;
    dispatch(setCanvasScale(canvasScale + delta));
  }, [canvasScale, dispatch]);

  useEffect(() => {
    const el = canvasRef.current?.parentElement;
    if (!el) return;
    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleWheel);
  }, [handleWheel]);

  return (
    <Box
      onClick={handleBgClick}
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
        height: '100%',
        overflow: 'auto',
        bgcolor: '#1a1a2e',
        position: 'relative',
        userSelect: 'none',
        cursor: 'default',
      }}
    >
      {!canvasApi.isReady && (
        <CircularProgress sx={{ position: 'absolute', color: '#7c3aed' }} />
      )}
      {isCroppingMode && (
        <Box
          sx={{
            position: 'fixed',
            bottom: 32,
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 1300,
            display: 'flex',
            gap: 1,
            bgcolor: 'rgba(15,15,26,0.92)',
            border: '1px solid rgba(255,255,255,0.15)',
            borderRadius: 2,
            px: 2,
            py: 1,
            backdropFilter: 'blur(8px)',
            boxShadow: '0 8px 32px rgba(0,0,0,0.6)',
          }}
        >
          <Button
            size="small"
            startIcon={<CloseIcon />}
            onClick={() => canvasApi.exitCropMode(false)}
            sx={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.8rem', '&:hover': { color: '#e2e8f0' } }}
          >
            취소 (Esc)
          </Button>
          <Button
            size="small"
            variant="contained"
            startIcon={<CheckIcon />}
            onClick={() => canvasApi.exitCropMode(true)}
            sx={{
              background: 'linear-gradient(135deg, #7c3aed, #db2777)',
              fontWeight: 700,
              fontSize: '0.8rem',
              '&:hover': { background: 'linear-gradient(135deg, #6d28d9, #be185d)' },
            }}
          >
            적용 (Enter)
          </Button>
        </Box>
      )}
      <Box
        sx={{
          position: 'relative',
          boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
          borderRadius: 1,
          overflow: 'hidden',
          transition: 'box-shadow 0.2s',
          '&:hover': { boxShadow: '0 24px 80px rgba(0,0,0,0.6)' },
        }}
      >
        {showGrid && (
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              zIndex: 10,
              pointerEvents: 'none',
              backgroundImage: `
                linear-gradient(rgba(255,255,255,0.08) 1px, transparent 1px),
                linear-gradient(90deg, rgba(255,255,255,0.08) 1px, transparent 1px)
              `,
              backgroundSize: `${40 * canvasScale}px ${40 * canvasScale}px`,
            }}
          />
        )}
        <canvas ref={canvasRef} />
      </Box>
    </Box>
  );
};

export default React.memo(CanvasEditor);
