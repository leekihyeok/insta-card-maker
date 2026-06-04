import React, { useState, useCallback, useEffect, useRef } from 'react';
import {
  Box, Typography, Button, Slider, Stack, ToggleButton, ToggleButtonGroup, IconButton, Tooltip, TextField,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import { HexColorPicker } from 'react-colorful';
import type { OverlayConfig, OverlayType } from '../../hooks/useCanvas';
import { useAppSelector } from '../../store';

// ─── 프리셋 ────────────────────────────────────────────────────────────────────
interface Preset {
  name: string;
  preview: string;
  configs: OverlayConfig[];
}

const PRESETS: Preset[] = [
  {
    name: '아래 페이드',
    preview: 'linear-gradient(to top, rgba(0,0,0,0.85) 0%, transparent 65%)',
    configs: [{ type: 'linear', color: '#000000', opacity: 0.75, angle: 270, coverage: 0.6 }],
  },
  {
    name: '위 페이드',
    preview: 'linear-gradient(to bottom, rgba(0,0,0,0.85) 0%, transparent 65%)',
    configs: [{ type: 'linear', color: '#000000', opacity: 0.75, angle: 90, coverage: 0.6 }],
  },
  {
    name: '왼쪽 페이드',
    preview: 'linear-gradient(to right, rgba(0,0,0,0.85) 0%, transparent 65%)',
    configs: [{ type: 'linear', color: '#000000', opacity: 0.75, angle: 0, coverage: 0.6 }],
  },
  {
    name: '오른쪽 페이드',
    preview: 'linear-gradient(to left, rgba(0,0,0,0.85) 0%, transparent 65%)',
    configs: [{ type: 'linear', color: '#000000', opacity: 0.75, angle: 180, coverage: 0.6 }],
  },
  {
    name: '상하 페이드',
    preview: 'linear-gradient(to top, rgba(0,0,0,0.8) 0%, transparent 45%, transparent 55%, rgba(0,0,0,0.8) 100%)',
    configs: [
      { type: 'linear', color: '#000000', opacity: 0.7, angle: 270, coverage: 0.5 },
      { type: 'linear', color: '#000000', opacity: 0.7, angle: 90,  coverage: 0.5 },
    ],
  },
  {
    name: '비네팅',
    preview: 'radial-gradient(ellipse at center, transparent 35%, rgba(0,0,0,0.85) 100%)',
    configs: [{ type: 'radial-out', color: '#000000', opacity: 0.85, angle: 0, coverage: 1.0 }],
  },
  {
    name: '중앙 빛',
    preview: 'radial-gradient(ellipse at center, rgba(255,255,200,0.7) 0%, transparent 70%)',
    configs: [{ type: 'radial-in', color: '#ffffc8', opacity: 0.6, angle: 0, coverage: 0.8 }],
  },
  {
    name: '단색 오버레이',
    preview: 'linear-gradient(135deg, rgba(124,58,237,0.4), rgba(219,39,119,0.4))',
    configs: [{ type: 'solid', color: '#7c3aed', opacity: 0.3, angle: 0, coverage: 1.0 }],
  },
];

const TYPE_LABELS: Record<OverlayType, string> = {
  'linear':     '선형',
  'radial-out': '비네팅',
  'radial-in':  '중앙 빛',
  'solid':      '단색',
};

const DIRECTIONS = [
  { label: '아래', angle: 270, symbol: '↓' },
  { label: '위',   angle: 90,  symbol: '↑' },
  { label: '왼쪽', angle: 0,   symbol: '←' },
  { label: '오른쪽', angle: 180, symbol: '→' },
  { label: '좌하', angle: 315, symbol: '↙' },
  { label: '우하', angle: 225, symbol: '↘' },
  { label: '좌상', angle: 45,  symbol: '↖' },
  { label: '우상', angle: 135, symbol: '↗' },
];

interface ActiveOverlay {
  id: string;
  label: string;
  config: OverlayConfig;
}

interface OverlayPanelProps {
  canvasApi: any;
}

const OverlayPanel: React.FC<OverlayPanelProps> = ({ canvasApi }) => {
  const { activeSlideId, historyIndex } = useAppSelector((s) => s.editor);

  const [overlayType, setOverlayType] = useState<OverlayType>('linear');
  const [color, setColor]             = useState('#000000');
  const [opacity, setOpacity]         = useState(0.7);
  const [angle, setAngle]             = useState(270);
  const [coverage, setCoverage]       = useState(0.6);
  const [showPicker, setShowPicker]   = useState(false);
  const [colorInput, setColorInput]   = useState('#000000'); // 직접 입력용
  const [activeOverlays, setActiveOverlays] = useState<ActiveOverlay[]>([]);
  const [selectedId, setSelectedId]   = useState<string | null>(null);
  const isUpdatingRef = useRef(false); // 자체 업데이트 중 중복 refresh 방지

  // colorInput을 color와 동기화
  useEffect(() => { setColorInput(color); }, [color]);

  const currentConfig = (): OverlayConfig => ({ type: overlayType, color, opacity, angle, coverage });

  // 캔버스에서 오버레이 목록 읽어서 동기화
  const refreshFromCanvas = useCallback(() => {
    const list = (canvasApi?.getOverlayList?.() ?? []) as Array<{ elementId: string; config: OverlayConfig | undefined }>;
    setActiveOverlays(list.map((ov) => ({
      id: ov.elementId,
      label: ov.config ? (TYPE_LABELS[ov.config.type] ?? '오버레이') : '오버레이',
      config: ov.config ?? { type: 'linear' as OverlayType, color: '#000000', opacity: 0.7, angle: 270, coverage: 0.6 },
    })));
    // 선택됐던 id가 목록에 없으면 해제
    setSelectedId((prev) => list.some((o) => o.elementId === prev) ? prev : null);
  }, [canvasApi]);

  // 슬라이드 전환 시: loadFromJson 완료 대기 후 refresh
  useEffect(() => {
    const t = setTimeout(refreshFromCanvas, 500);
    return () => clearTimeout(t);
  }, [activeSlideId, canvasApi]);

  // undo/redo 시: 캔버스 복원 완료 후 refresh
  useEffect(() => {
    if (isUpdatingRef.current) return;
    const t = setTimeout(refreshFromCanvas, 80);
    return () => clearTimeout(t);
  }, [historyIndex]);

  // 선택된 오버레이 실시간 갱신 (자체 편집 중)
  const isFirstEdit = useRef(true);
  useEffect(() => {
    if (isFirstEdit.current) { isFirstEdit.current = false; return; }
    if (!selectedId) return;
    isUpdatingRef.current = true;
    canvasApi?.updateOverlayById?.(selectedId, currentConfig());
    setTimeout(() => { isUpdatingRef.current = false; }, 200);
  }, [color, opacity, angle, coverage, overlayType]);

  const doAdd = useCallback((cfg: OverlayConfig, label: string) => {
    const id: string = canvasApi?.addOverlay?.(cfg);
    if (!id) return;
    const entry: ActiveOverlay = { id, label, config: cfg };
    setActiveOverlays((prev) => [...prev, entry]);
    setSelectedId(id);
    return id;
  }, [canvasApi]);

  const handleAdd = useCallback(() => {
    const cfg = currentConfig();
    doAdd(cfg, TYPE_LABELS[cfg.type]);
  }, [doAdd, overlayType, color, opacity, angle, coverage]);

  const handlePreset = useCallback((preset: Preset) => {
    preset.configs.forEach((cfg, i) => {
      doAdd(cfg, i === 0 ? preset.name : `${preset.name} (2)`);
    });
  }, [doAdd]);

  const handleRemove = useCallback((id: string) => {
    canvasApi?.removeOverlayById?.(id);
    setActiveOverlays((prev) => prev.filter((o) => o.id !== id));
    if (selectedId === id) setSelectedId(null);
  }, [canvasApi, selectedId]);

  const handleSelect = useCallback((overlay: ActiveOverlay) => {
    setSelectedId(overlay.id);
    const c = overlay.config;
    if (c) {
      setOverlayType(c.type);
      setColor(c.color);
      setOpacity(c.opacity);
      setAngle(c.angle);
      setCoverage(c.coverage);
    }
  }, []);

  // CSS preview gradient
  const previewCss = (() => {
    const hex = color.replace('#', '').padEnd(6, '0');
    const r = parseInt(hex.slice(0, 2), 16);
    const g = parseInt(hex.slice(2, 4), 16);
    const b = parseInt(hex.slice(4, 6), 16);
    const rgba = (a: number) => `rgba(${r},${g},${b},${a})`;
    const cssAngle = (angle + 90) % 360;
    switch (overlayType) {
      case 'linear':
        return `linear-gradient(${cssAngle}deg, ${rgba(opacity)} 0%, ${rgba(0)} ${Math.round(coverage * 100)}%)`;
      case 'radial-out':
        return `radial-gradient(ellipse at center, ${rgba(0)} ${Math.round((1 - coverage) * 60)}%, ${rgba(opacity)} 100%)`;
      case 'radial-in':
        return `radial-gradient(ellipse at center, ${rgba(opacity)} 0%, ${rgba(0)} ${Math.round(coverage * 100)}%)`;
      case 'solid':
        return rgba(opacity);
    }
  })();

  const labelSx = {
    color: 'rgba(255,255,255,0.5)',
    fontSize: '0.68rem',
    fontWeight: 600,
    textTransform: 'uppercase' as const,
    letterSpacing: 1,
    mb: 0.5,
  };

  return (
    <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Typography sx={{ color: '#e2e8f0', fontWeight: 700, fontSize: '0.9rem' }}>
        그라데이션 오버레이
      </Typography>

      {/* ── 프리셋 ── */}
      <Box>
        <Typography sx={labelSx}>프리셋</Typography>
        <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 0.8 }}>
          {PRESETS.map((p) => (
            <Box
              key={p.name}
              onClick={() => handlePreset(p)}
              sx={{
                height: 52,
                borderRadius: 1.5,
                cursor: 'pointer',
                position: 'relative',
                overflow: 'hidden',
                border: '1px solid rgba(255,255,255,0.08)',
                bgcolor: '#1a1a2e',
                transition: 'border-color 0.15s',
                '&:hover': { borderColor: '#7c3aed' },
              }}
            >
              <Box sx={{ position: 'absolute', inset: 0, background: p.preview }} />
              <Typography sx={{
                position: 'absolute', bottom: 4, left: 0, right: 0, textAlign: 'center',
                fontSize: '0.6rem', color: 'rgba(255,255,255,0.85)', fontWeight: 600,
                textShadow: '0 1px 3px rgba(0,0,0,0.8)',
              }}>
                {p.name}
              </Typography>
            </Box>
          ))}
        </Box>
      </Box>

      {/* ── 커스텀 ── */}
      <Box>
        <Typography sx={labelSx}>커스텀</Typography>

        {/* 타입 선택 */}
        <ToggleButtonGroup
          value={overlayType}
          exclusive
          onChange={(_, v) => v && setOverlayType(v as OverlayType)}
          fullWidth
          size="small"
          sx={{ mb: 1.5 }}
        >
          {(Object.keys(TYPE_LABELS) as OverlayType[]).map((t) => (
            <ToggleButton key={t} value={t} sx={{
              color: 'rgba(255,255,255,0.4)',
              fontSize: '0.62rem',
              py: 0.5,
              '&.Mui-selected': { color: '#a78bfa', bgcolor: 'rgba(124,58,237,0.2)' },
            }}>
              {TYPE_LABELS[t]}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>

        {/* 미리보기 */}
        <Box sx={{
          width: '100%', height: 70, borderRadius: 1.5,
          border: '1px solid rgba(255,255,255,0.1)',
          bgcolor: '#555', mb: 1.5, position: 'relative', overflow: 'hidden',
        }}>
          <Box sx={{ position: 'absolute', inset: 0, background: previewCss }} />
          <Typography sx={{
            position: 'absolute', bottom: 8, left: 10,
            color: 'white', fontSize: '0.72rem', fontWeight: 700,
            textShadow: '0 1px 4px rgba(0,0,0,0.7)',
          }}>
            미리보기
          </Typography>
        </Box>

        {/* 색상 */}
        <Typography sx={labelSx}>색상</Typography>
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 0.5 }}>
          {/* 색상 스와치 (클릭하면 피커 토글) */}
          <Box
            onClick={() => setShowPicker((v) => !v)}
            sx={{
              width: 32, height: 32, borderRadius: 1, bgcolor: color, flexShrink: 0,
              cursor: 'pointer', border: '2px solid rgba(255,255,255,0.2)',
              '&:hover': { border: '2px solid rgba(255,255,255,0.5)' },
            }}
          />
          {/* 직접 입력 */}
          <TextField
            size="small"
            value={colorInput}
            onChange={(e) => {
              const val = e.target.value;
              setColorInput(val);
              const norm = val.startsWith('#') ? val : `#${val}`;
              if (/^#[0-9A-Fa-f]{6}$/.test(norm)) setColor(norm);
            }}
            onBlur={() => {
              const norm = colorInput.startsWith('#') ? colorInput : `#${colorInput}`;
              if (!/^#[0-9A-Fa-f]{6}$/.test(norm)) setColorInput(color);
            }}
            onKeyDown={(e) => { if (e.key === 'Enter') (e.target as HTMLElement).blur(); }}
            placeholder="#000000"
            sx={{
              flex: 1,
              '& .MuiInputBase-input': {
                color: '#e2e8f0', fontSize: '0.8rem', fontFamily: 'monospace',
                py: 0.5, px: 1,
              },
              '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.12)' },
              '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(124,58,237,0.4)' },
            }}
          />
        </Stack>
        {showPicker && (
          <Box sx={{ mb: 1, '& .react-colorful': { width: '100% !important' } }}>
            <HexColorPicker color={color} onChange={(c) => { setColor(c); setColorInput(c); }} />
          </Box>
        )}

        {/* 불투명도 */}
        <Typography sx={labelSx}>불투명도: {Math.round(opacity * 100)}%</Typography>
        <Slider min={0} max={1} step={0.01} value={opacity}
          onChange={(_, v) => setOpacity(v as number)}
          sx={{ color: '#7c3aed', mb: 0.5 }} />

        {/* 방향 (선형만) */}
        {overlayType === 'linear' && (
          <Box>
            <Typography sx={labelSx}>방향</Typography>
            <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 0.5, mb: 1 }}>
              {DIRECTIONS.map((d) => (
                <Box
                  key={d.angle}
                  onClick={() => setAngle(d.angle)}
                  sx={{
                    height: 40,
                    display: 'flex', flexDirection: 'column',
                    alignItems: 'center', justifyContent: 'center', gap: 0.2,
                    borderRadius: 1, cursor: 'pointer',
                    bgcolor: angle === d.angle ? 'rgba(124,58,237,0.3)' : 'rgba(255,255,255,0.04)',
                    border: angle === d.angle ? '1px solid #7c3aed' : '1px solid rgba(255,255,255,0.08)',
                    transition: 'all 0.15s',
                    '&:hover': { bgcolor: 'rgba(124,58,237,0.15)' },
                  }}
                >
                  <Typography sx={{ fontSize: '1rem', lineHeight: 1, color: 'white' }}>{d.symbol}</Typography>
                  <Typography sx={{ fontSize: '0.5rem', color: 'rgba(255,255,255,0.45)' }}>{d.label}</Typography>
                </Box>
              ))}
            </Box>
            <Typography sx={labelSx}>커스텀 각도: {angle}°</Typography>
            <Slider min={0} max={359} step={1} value={angle}
              onChange={(_, v) => setAngle(v as number)}
              sx={{ color: '#7c3aed', mb: 0.5 }} />
          </Box>
        )}

        {/* 범위 (단색 제외) */}
        {overlayType !== 'solid' && (
          <Box>
            <Typography sx={labelSx}>범위: {Math.round(coverage * 100)}%</Typography>
            <Slider min={0.1} max={1.5} step={0.01} value={coverage}
              onChange={(_, v) => setCoverage(v as number)}
              sx={{ color: '#7c3aed' }} />
          </Box>
        )}

        <Button
          fullWidth variant="contained"
          onClick={handleAdd}
          sx={{ bgcolor: '#7c3aed', '&:hover': { bgcolor: '#6d28d9' }, fontWeight: 700, mt: 0.5 }}
        >
          {selectedId ? '새 오버레이 추가' : '오버레이 추가'}
        </Button>
      </Box>

      {/* ── 활성 오버레이 목록 ── */}
      {activeOverlays.length > 0 && (
        <Box>
          <Typography sx={labelSx}>활성 오버레이 ({activeOverlays.length})</Typography>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
            {activeOverlays.map((ov, i) => (
              <Box
                key={ov.id}
                onClick={() => handleSelect(ov)}
                sx={{
                  display: 'flex', alignItems: 'center', gap: 1,
                  p: '6px 8px', borderRadius: 1, cursor: 'pointer',
                  bgcolor: selectedId === ov.id ? 'rgba(124,58,237,0.2)' : 'rgba(255,255,255,0.04)',
                  border: selectedId === ov.id ? '1px solid #7c3aed' : '1px solid rgba(255,255,255,0.08)',
                  transition: 'all 0.15s',
                  '&:hover': { bgcolor: 'rgba(124,58,237,0.12)' },
                }}
              >
                <Box sx={{
                  width: 20, height: 20, borderRadius: 0.5, flexShrink: 0,
                  bgcolor: ov.config.color, opacity: ov.config.opacity + 0.3,
                  border: '1px solid rgba(255,255,255,0.2)',
                }} />
                <Typography sx={{ color: '#e2e8f0', fontSize: '0.75rem', flex: 1 }}>
                  {i + 1}. {ov.label}
                </Typography>
                <Tooltip title="삭제" arrow>
                  <IconButton
                    size="small"
                    onClick={(e) => { e.stopPropagation(); handleRemove(ov.id); }}
                    sx={{ color: 'rgba(255,255,255,0.3)', p: 0.3, '&:hover': { color: '#ef4444' } }}
                  >
                    <DeleteIcon sx={{ fontSize: 14 }} />
                  </IconButton>
                </Tooltip>
              </Box>
            ))}
          </Box>
          <Typography sx={{ color: 'rgba(255,255,255,0.25)', fontSize: '0.62rem', mt: 0.5 }}>
            항목 클릭 시 선택 → 슬라이더로 실시간 수정
          </Typography>
        </Box>
      )}
    </Box>
  );
};

export default OverlayPanel;
