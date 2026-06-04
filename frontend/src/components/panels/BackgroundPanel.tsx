import React, { useState, useCallback } from 'react';
import {
  Box, Typography, Button, Slider, ToggleButton, ToggleButtonGroup,
} from '@mui/material';
import { HexColorPicker } from 'react-colorful';

const PRESET_COLORS = [
  '#ffffff', '#000000', '#f8fafc', '#1e293b', '#7c3aed', '#db2777',
  '#2563eb', '#059669', '#d97706', '#dc2626', '#0891b2', '#7c3aed',
];

const PRESET_GRADIENTS = [
  { name: '석양', stops: [{ color: '#f97316', offset: 0 }, { color: '#ec4899', offset: 1 }], direction: 135 },
  { name: '바다', stops: [{ color: '#0ea5e9', offset: 0 }, { color: '#6366f1', offset: 1 }], direction: 135 },
  { name: '숲', stops: [{ color: '#22c55e', offset: 0 }, { color: '#0ea5e9', offset: 1 }], direction: 135 },
  { name: '밤', stops: [{ color: '#1e1b4b', offset: 0 }, { color: '#0f172a', offset: 1 }], direction: 180 },
  { name: '봄', stops: [{ color: '#fde68a', offset: 0 }, { color: '#fca5a5', offset: 0.5 }, { color: '#c4b5fd', offset: 1 }], direction: 135 },
  { name: '우주', stops: [{ color: '#312e81', offset: 0 }, { color: '#7c3aed', offset: 0.5 }, { color: '#c026d3', offset: 1 }], direction: 135 },
];

type BgMode = 'solid' | 'gradient' | 'image';

interface BackgroundPanelProps {
  canvasApi: any;
  onPendingBgFile?: (file: File | null) => void;
}

const BackgroundPanel: React.FC<BackgroundPanelProps> = ({ canvasApi, onPendingBgFile }) => {
  const [mode, setMode] = useState<BgMode>('solid');
  const [solidColor, setSolidColor] = useState('#ffffff');
  const [showPicker, setShowPicker] = useState(false);
  const [gradientAngle, setGradientAngle] = useState(135);
  const [selectedGradient, setSelectedGradient] = useState(PRESET_GRADIENTS[0]);

  const applyColor = useCallback(() => {
    canvasApi?.setBackground?.(solidColor);
    onPendingBgFile?.(null);
  }, [canvasApi, solidColor, onPendingBgFile]);

  const applyGradient = useCallback((gradient = selectedGradient) => {
    canvasApi?.setGradientBackground?.(gradient.stops, gradient.direction);
    onPendingBgFile?.(null);
  }, [canvasApi, selectedGradient, onPendingBgFile]);

  const handleImageUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const blobUrl = URL.createObjectURL(file);
    canvasApi?.setBackgroundImage?.(blobUrl);
    onPendingBgFile?.(file);
  }, [canvasApi, onPendingBgFile]);

  const labelSx = {
    color: 'rgba(255,255,255,0.5)',
    fontSize: '0.7rem',
    fontWeight: 600,
    textTransform: 'uppercase' as const,
    letterSpacing: 1,
    mb: 1,
  };

  return (
    <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Typography sx={{ color: '#e2e8f0', fontWeight: 700, fontSize: '0.9rem' }}>배경</Typography>

      <ToggleButtonGroup value={mode} exclusive onChange={(_, v) => v && setMode(v)} fullWidth size="small">
        {(['solid', 'gradient', 'image'] as BgMode[]).map((m) => (
          <ToggleButton key={m} value={m}
            sx={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.75rem',
              '&.Mui-selected': { color: '#a78bfa', bgcolor: 'rgba(124,58,237,0.2)' } }}>
            {m === 'solid' ? '단색' : m === 'gradient' ? '그라데이션' : '이미지'}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>

      {mode === 'solid' && (
        <Box>
          <Typography sx={labelSx}>색상</Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 1 }}>
            {PRESET_COLORS.map((c) => (
              <Box
                key={c}
                onClick={() => { setSolidColor(c); canvasApi?.setBackground?.(c); }}
                sx={{
                  width: 32, height: 32, borderRadius: 1, bgcolor: c, cursor: 'pointer',
                  border: solidColor === c ? '2px solid #a78bfa' : '2px solid rgba(255,255,255,0.1)',
                  transition: 'border 0.15s',
                }}
              />
            ))}
          </Box>
          <Box onClick={() => setShowPicker(!showPicker)}
            sx={{ width: 40, height: 40, borderRadius: 1, bgcolor: solidColor, cursor: 'pointer',
              border: '2px solid rgba(255,255,255,0.2)', mb: 1 }} />
          {showPicker && (
            <Box sx={{ mb: 1 }}>
              <HexColorPicker color={solidColor} onChange={(c) => { setSolidColor(c); canvasApi?.setBackground?.(c); }} />
            </Box>
          )}
          <Button fullWidth variant="contained"
            sx={{ bgcolor: '#7c3aed', '&:hover': { bgcolor: '#6d28d9' }, fontWeight: 700 }}
            onClick={applyColor}>적용</Button>
        </Box>
      )}

      {mode === 'gradient' && (
        <Box>
          <Typography sx={labelSx}>프리셋</Typography>
          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 1, mb: 2 }}>
            {PRESET_GRADIENTS.map((g) => (
              <Box
                key={g.name}
                onClick={() => { setSelectedGradient(g); applyGradient(g); }}
                sx={{
                  height: 60, borderRadius: 1.5, cursor: 'pointer',
                  background: `linear-gradient(${g.direction}deg, ${g.stops.map(s => s.color).join(', ')})`,
                  border: selectedGradient.name === g.name ? '2px solid #a78bfa' : '2px solid transparent',
                  transition: 'border 0.15s',
                  display: 'flex', alignItems: 'flex-end', justifyContent: 'center', pb: 0.5,
                }}
              >
                  <Typography sx={{ fontSize: '0.6rem', color: 'rgba(255,255,255,0.8)', fontWeight: 600 }}>
                    {g.name}
                  </Typography>
              </Box>
            ))}
          </Box>
          <Typography sx={labelSx}>각도: {gradientAngle}°</Typography>
          <Slider min={0} max={360} value={gradientAngle}
            onChange={(_, v) => { setGradientAngle(v as number); applyGradient({ ...selectedGradient, direction: v as number }); }}
            sx={{ color: '#7c3aed' }} />
        </Box>
      )}

      {mode === 'image' && (
        <Box>
          <Typography sx={labelSx}>이미지 업로드</Typography>
          <Button variant="outlined" component="label" fullWidth
            sx={{ borderColor: 'rgba(255,255,255,0.15)', color: '#e2e8f0',
              '&:hover': { borderColor: '#7c3aed' }, py: 2 }}>
            이미지 선택
            <input type="file" hidden accept="image/*" onChange={handleImageUpload} />
          </Button>
        </Box>
      )}
    </Box>
  );
};

export default BackgroundPanel;
