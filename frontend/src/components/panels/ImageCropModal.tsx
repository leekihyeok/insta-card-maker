import React, { useState, useEffect, useRef } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, Box, Typography, Slider,
} from '@mui/material';
import CropIcon from '@mui/icons-material/Crop';

interface CropState {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

interface Props {
  open: boolean;
  onClose: () => void;
  canvasApi: any;
}

const SIDES: { label: string; side: keyof CropState; opposite: keyof CropState }[] = [
  { label: '왼쪽', side: 'left',   opposite: 'right'  },
  { label: '오른쪽', side: 'right', opposite: 'left'   },
  { label: '위',    side: 'top',   opposite: 'bottom' },
  { label: '아래',  side: 'bottom', opposite: 'top'   },
];

const ImageCropModal: React.FC<Props> = ({ open, onClose, canvasApi }) => {
  const [crop, setCrop] = useState<CropState>({ left: 0, top: 0, right: 0, bottom: 0 });
  const originalRef = useRef<CropState>({ left: 0, top: 0, right: 0, bottom: 0 });

  useEffect(() => {
    if (!open) return;
    const state: CropState = canvasApi?.getActiveImageCrop?.() ?? { left: 0, top: 0, right: 0, bottom: 0 };
    setCrop(state);
    originalRef.current = state;
  }, [open, canvasApi]);

  const handleChange = (side: keyof CropState, value: number) => {
    setCrop((prev) => {
      const opposite = SIDES.find((s) => s.side === side)!.opposite;
      const clamped = Math.min(value, 99 - prev[opposite]);
      const next = { ...prev, [side]: clamped };
      canvasApi?.applyImageCrop?.(next.left, next.top, next.right, next.bottom);
      return next;
    });
  };

  const handleReset = () => {
    const zero: CropState = { left: 0, top: 0, right: 0, bottom: 0 };
    setCrop(zero);
    canvasApi?.applyImageCrop?.(0, 0, 0, 0);
  };

  const handleApply = () => {
    canvasApi?.saveHistory?.();
    onClose();
  };

  const handleCancel = () => {
    const orig = originalRef.current;
    canvasApi?.applyImageCrop?.(orig.left, orig.top, orig.right, orig.bottom);
    onClose();
  };

  const sliderSx = {
    color: '#7c3aed',
    '& .MuiSlider-thumb': { width: 14, height: 14 },
    '& .MuiSlider-rail': { opacity: 0.2 },
  };

  const labelSx = { color: 'rgba(255,255,255,0.5)', fontSize: '0.75rem' };

  return (
    <Dialog
      open={open}
      onClose={handleCancel}
      PaperProps={{
        sx: {
          bgcolor: '#1a1a2e',
          color: '#e2e8f0',
          minWidth: 340,
          border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: 2,
        },
      }}
    >
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1, pb: 1, fontSize: '1rem' }}>
        <CropIcon sx={{ color: '#a78bfa', fontSize: 20 }} />
        이미지 자르기
      </DialogTitle>

      <DialogContent>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: 1 }}>
          {SIDES.map(({ label, side }) => (
            <Box key={side}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                <Typography sx={labelSx}>{label}</Typography>
                <Typography sx={{ ...labelSx, color: '#a78bfa', fontWeight: 600 }}>
                  {crop[side]}%
                </Typography>
              </Box>
              <Slider
                value={crop[side]}
                onChange={(_, val) => handleChange(side, val as number)}
                min={0}
                max={49}
                sx={sliderSx}
              />
            </Box>
          ))}
        </Box>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
        <Button
          onClick={handleReset}
          size="small"
          sx={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.8rem', '&:hover': { color: '#e2e8f0' } }}
        >
          초기화
        </Button>
        <Box sx={{ flex: 1 }} />
        <Button
          onClick={handleCancel}
          size="small"
          sx={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.8rem' }}
        >
          취소
        </Button>
        <Button
          onClick={handleApply}
          variant="contained"
          size="small"
          sx={{
            background: 'linear-gradient(135deg, #7c3aed, #db2777)',
            fontWeight: 700,
            fontSize: '0.8rem',
            '&:hover': { background: 'linear-gradient(135deg, #6d28d9, #be185d)' },
          }}
        >
          적용
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ImageCropModal;
