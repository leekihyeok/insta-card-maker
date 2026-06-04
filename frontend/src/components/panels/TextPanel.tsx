import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Box, Typography, Slider, ToggleButton, ToggleButtonGroup,
  Select, MenuItem, FormControl, Divider, TextField, Switch, Collapse,
  Button, CircularProgress, IconButton,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import FormatBoldIcon from '@mui/icons-material/FormatBold';
import FormatItalicIcon from '@mui/icons-material/FormatItalic';
import FormatUnderlinedIcon from '@mui/icons-material/FormatUnderlined';
import StrikethroughSIcon from '@mui/icons-material/StrikethroughS';
import FormatAlignLeftIcon from '@mui/icons-material/FormatAlignLeft';
import FormatAlignCenterIcon from '@mui/icons-material/FormatAlignCenter';
import FormatAlignRightIcon from '@mui/icons-material/FormatAlignRight';
import FormatAlignJustifyIcon from '@mui/icons-material/FormatAlignJustify';
import TranslateIcon from '@mui/icons-material/Translate';
import SwapHorizIcon from '@mui/icons-material/SwapHoriz';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import { HexColorPicker } from 'react-colorful';
import { useAppSelector } from '../../store';

// ── 번역 언어 목록 ──────────────────────────────────────────────────────────────
const TRANS_LANGS = [
  { code: 'en', label: '영어' },
  { code: 'ko', label: '한국어' },
  { code: 'ja', label: '일본어' },
  { code: 'zh', label: '중국어 (간체)' },
  { code: 'zh-TW', label: '중국어 (번체)' },
  { code: 'es', label: '스페인어' },
  { code: 'fr', label: '프랑스어' },
  { code: 'de', label: '독일어' },
  { code: 'pt', label: '포르투갈어' },
  { code: 'it', label: '이탈리아어' },
  { code: 'ru', label: '러시아어' },
  { code: 'ar', label: '아랍어' },
  { code: 'vi', label: '베트남어' },
  { code: 'th', label: '태국어' },
  { code: 'id', label: '인도네시아어' },
];

const selectSx = {
  color: '#e2e8f0', fontSize: '0.78rem',
  '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.12)' },
  '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(124,58,237,0.4)' },
  '& .MuiSvgIcon-root': { color: 'rgba(255,255,255,0.4)' },
};

const tFieldSx = {
  '& .MuiInputBase-input, & .MuiInputBase-inputMultiline': {
    color: '#e2e8f0', fontSize: '0.82rem',
  },
  '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.12)' },
  '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(124,58,237,0.4)' },
  '& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: '#7c3aed' },
};

const FONT_FAMILIES = [
  'Noto Sans KR', 'Noto Serif KR', 'Black Han Sans', 'Do Hyeon',
  'Jua', 'Gaegu', 'IBM Plex Sans KR', 'Arial', 'Georgia', 'Helvetica',
];

const TEXT_PRESETS = [
  { label: '제목', fontSize: 72, fontWeight: 'bold', text: '제목을 입력하세요' },
  { label: '소제목', fontSize: 48, fontWeight: '600', text: '소제목을 입력하세요' },
  { label: '본문', fontSize: 32, fontWeight: 'normal', text: '본문을 입력하세요' },
  { label: '캡션', fontSize: 24, fontWeight: 'normal', text: '캡션 텍스트' },
];

interface TextPanelProps {
  canvasApi: any;
}

const Label: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <Typography sx={{
    color: 'rgba(255,255,255,0.4)', fontSize: '0.65rem', fontWeight: 700,
    textTransform: 'uppercase', letterSpacing: 1.2, mb: 0.8,
  }}>
    {children}
  </Typography>
);

const ColorSwatch: React.FC<{ color: string; onClick: () => void }> = ({ color, onClick }) => (
  <Box
    onClick={onClick}
    sx={{
      width: 28, height: 28, borderRadius: 1, bgcolor: color, cursor: 'pointer',
      border: '2px solid rgba(255,255,255,0.2)', flexShrink: 0,
      '&:hover': { border: '2px solid rgba(255,255,255,0.5)' },
    }}
  />
);

const tbSx = {
  border: 'none', p: 0.6,
  color: 'rgba(255,255,255,0.5)',
  '&.Mui-selected': { color: '#a78bfa', bgcolor: 'rgba(124,58,237,0.2)' },
  '&:hover': { color: '#c4b5fd', bgcolor: 'rgba(124,58,237,0.1)' },
};

const TextPanel: React.FC<TextPanelProps> = ({ canvasApi }) => {
  const { selectedElementIds } = useAppSelector((s) => s.editor);

  const [fontFamily, setFontFamily] = useState('Noto Sans KR');
  const [fontSize, setFontSize] = useState(48);
  const [fontSizeStr, setFontSizeStr] = useState('48');
  const [fontColor, setFontColor] = useState('#000000');
  const [fontColorInput, setFontColorInput] = useState('#000000');
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [styles, setStyles] = useState<string[]>([]);
  const [align, setAlign] = useState('left');
  const [lineHeight, setLineHeight] = useState(1.5);
  const [letterSpacing, setLetterSpacing] = useState(0);
  const [opacity, setOpacity] = useState(1);

  const [strokeOn, setStrokeOn] = useState(false);
  const [strokeColor, setStrokeColor] = useState('#ffffff');
  const [strokeColorInput, setStrokeColorInput] = useState('#ffffff');
  const [strokeWidth, setStrokeWidth] = useState(2);
  const [showStrokeColorPicker, setShowStrokeColorPicker] = useState(false);

  const [shadowOn, setShadowOn] = useState(false);
  const [shadowColor, setShadowColor] = useState('rgba(0,0,0,0.5)');
  const [shadowBlur, setShadowBlur] = useState(10);
  const [shadowX, setShadowX] = useState(4);
  const [shadowY, setShadowY] = useState(4);

  const colorHistoryTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [isTextSelected, setIsTextSelected] = useState(false);

  // ── 번역 상태 ──────────────────────────────────────────────────────────────────
  const [transOpen, setTransOpen]       = useState(false);
  const [transInput, setTransInput]     = useState('');
  const [transFrom, setTransFrom]       = useState('en');
  const [transTo, setTransTo]           = useState('ko');
  const [transResult, setTransResult]   = useState('');
  const [transLoading, setTransLoading] = useState(false);
  const [transError, setTransError]     = useState('');

  const handleTranslate = useCallback(async () => {
    const q = transInput.trim();
    if (!q) return;
    setTransLoading(true);
    setTransError('');
    setTransResult('');
    try {
      const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(q)}&langpair=${transFrom}|${transTo}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error('network');
      const json = await res.json();
      if (json.responseStatus === 200) {
        setTransResult(json.responseData?.translatedText ?? '');
      } else {
        setTransError('번역 실패. 언어 설정을 확인해 주세요.');
      }
    } catch {
      setTransError('네트워크 오류가 발생했습니다.');
    } finally {
      setTransLoading(false);
    }
  }, [transInput, transFrom, transTo]);

  const swapLangs = useCallback(() => {
    setTransFrom(transTo);
    setTransTo(transFrom);
    setTransInput(transResult);
    setTransResult('');
  }, [transFrom, transTo, transResult]);

  // 선택된 텍스트 속성 읽기 (selectedElementIds 변화 시 실행)
  useEffect(() => {
    const canvas = canvasApi?.getCanvas?.();
    if (!canvas) { setIsTextSelected(false); return; }
    const obj = canvas.getActiveObject() as any;
    const isText = !!obj && (obj.type === 'i-text' || obj.type === 'textbox');
    setIsTextSelected(isText);
    if (!isText) return;

    setFontFamily(obj.fontFamily || 'Noto Sans KR');
    const fs = Math.round(obj.fontSize || 48);
    setFontSize(fs);
    setFontSizeStr(String(fs));
    const fc = typeof obj.fill === 'string' ? obj.fill : '#000000';
    setFontColor(fc);
    setFontColorInput(fc);
    setAlign(obj.textAlign || 'left');
    setLineHeight(Math.round((obj.lineHeight || 1.5) * 10) / 10);
    setLetterSpacing(Math.round((obj.charSpacing || 0) / 10) / 10);
    setOpacity(Math.round((obj.opacity ?? 1) * 100) / 100);

    const s: string[] = [];
    if (obj.fontWeight === 'bold' || Number(obj.fontWeight) >= 700) s.push('bold');
    if (obj.fontStyle === 'italic') s.push('italic');
    if (obj.underline) s.push('underline');
    if (obj.linethrough) s.push('linethrough');
    setStyles(s);

    if (obj.shadow) {
      setShadowOn(true);
      setShadowColor(obj.shadow.color || 'rgba(0,0,0,0.5)');
      setShadowBlur(obj.shadow.blur || 10);
      setShadowX(obj.shadow.offsetX || 4);
      setShadowY(obj.shadow.offsetY || 4);
    } else {
      setShadowOn(false);
    }

    if (obj.stroke && obj.strokeWidth > 0) {
      setStrokeOn(true);
      const sc = obj.stroke || '#ffffff';
      setStrokeColor(sc);
      setStrokeColorInput(sc);
      setStrokeWidth(obj.strokeWidth || 2);
    } else {
      setStrokeOn(false);
    }
  }, [selectedElementIds, canvasApi]);

  const live = useCallback((prop: string, value: unknown) => {
    canvasApi?.updateTextPropertyLive?.(prop, value);
  }, [canvasApi]);

  const commit = useCallback((prop: string, value: unknown) => {
    canvasApi?.updateTextProperty?.(prop, value);
  }, [canvasApi]);

  const commitHistory = useCallback(() => {
    canvasApi?.saveHistory?.();
  }, [canvasApi]);

  const handleFontColor = useCallback((c: string) => {
    setFontColor(c);
    setFontColorInput(c);
    live('fill', c);
    clearTimeout(colorHistoryTimer.current);
    colorHistoryTimer.current = setTimeout(() => commitHistory(), 600);
  }, [live, commitHistory]);

  const handleFontSizeStr = useCallback((v: string) => {
    setFontSizeStr(v);
    const n = parseInt(v);
    if (!isNaN(n) && n >= 1 && n <= 500) {
      setFontSize(n);
      commit('fontSize', n);
    }
  }, [commit]);

  const toggleStyle = useCallback((style: string) => {
    setStyles((prev) => {
      const next = prev.includes(style) ? prev.filter((s) => s !== style) : [...prev, style];
      if (style === 'bold')       commit('fontWeight', next.includes('bold') ? 'bold' : 'normal');
      if (style === 'italic')     commit('fontStyle', next.includes('italic') ? 'italic' : 'normal');
      if (style === 'underline')  commit('underline', next.includes('underline'));
      if (style === 'linethrough') commit('linethrough', next.includes('linethrough'));
      return next;
    });
  }, [commit]);

  const applyShadow = useCallback((
    on: boolean,
    color = shadowColor,
    blur = shadowBlur,
    x = shadowX,
    y = shadowY,
  ) => {
    commit('shadow', on ? { color, blur, offsetX: x, offsetY: y } : null);
  }, [commit, shadowColor, shadowBlur, shadowX, shadowY]);

  const applyStroke = useCallback((on: boolean, color = strokeColor, width = strokeWidth) => {
    if (on) {
      commit('stroke', color);
      commit('strokeWidth', width);
      commit('paintFirst', 'stroke');
    } else {
      commit('stroke', null);
      commit('strokeWidth', 0);
    }
  }, [commit, strokeColor, strokeWidth]);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>

      {/* 빠른 추가 */}
      <Box sx={{ p: 2, borderBottom: '1px solid rgba(255,255,255,0.06)', flexShrink: 0 }}>
        <Label>빠른 추가</Label>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.7 }}>
          {TEXT_PRESETS.map((p) => (
            <Box
              key={p.label}
              onClick={() => canvasApi?.addText?.(p.text)}
              sx={{
                display: 'flex', alignItems: 'center', gap: 1.5,
                px: 1.5, py: 0.9, borderRadius: 1.5,
                border: '1px solid rgba(255,255,255,0.08)',
                cursor: 'pointer', transition: 'all 0.15s',
                '&:hover': { border: '1px solid rgba(124,58,237,0.4)', bgcolor: 'rgba(124,58,237,0.06)' },
              }}
            >
              <AddIcon sx={{ fontSize: 13, color: 'rgba(255,255,255,0.3)', flexShrink: 0 }} />
              <Typography sx={{
                color: '#e2e8f0',
                fontSize: `${Math.min(p.fontSize / 48, 1.15) * 0.82}rem`,
                fontWeight: p.fontWeight,
                lineHeight: 1,
              }}>
                {p.label}
              </Typography>
            </Box>
          ))}
        </Box>
      </Box>

      {/* 속성 편집 */}
      <Box sx={{ flex: 1, overflowY: 'auto', p: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>

        {!isTextSelected ? (
          <Box sx={{ py: 5, textAlign: 'center' }}>
            <Typography sx={{ color: 'rgba(255,255,255,0.2)', fontSize: '0.78rem', lineHeight: 2 }}>
              텍스트를 선택하면<br />속성을 편집할 수 있어요
            </Typography>
          </Box>
        ) : (
          <>
            {/* 폰트 */}
            <Box>
              <Label>폰트</Label>
              <FormControl fullWidth size="small">
                <Select
                  value={fontFamily}
                  onChange={(e) => { setFontFamily(e.target.value); commit('fontFamily', e.target.value); }}
                  sx={{
                    color: '#e2e8f0',
                    '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.12)' },
                    '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(124,58,237,0.5)' },
                    '& .MuiSvgIcon-root': { color: 'rgba(255,255,255,0.4)' },
                  }}
                  MenuProps={{ slotProps: { paper: { sx: { bgcolor: '#1e1e30', border: '1px solid rgba(255,255,255,0.1)' } } } } as any}
                >
                  {FONT_FAMILIES.map((f) => (
                    <MenuItem key={f} value={f} sx={{ fontFamily: f, color: '#e2e8f0', fontSize: '0.85rem' }}>{f}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>

            {/* 크기 */}
            <Box>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.5 }}>
                <Label>크기</Label>
                <TextField
                  value={fontSizeStr}
                  onChange={(e) => handleFontSizeStr(e.target.value)}
                  size="small"
                  sx={{
                    width: 76,
                    '& .MuiInputBase-input': { color: '#e2e8f0', fontSize: '0.8rem', py: 0.4, px: 1, textAlign: 'right' },
                    '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.12)' },
                    '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(124,58,237,0.5)' },
                  }}
                  slotProps={{ input: { endAdornment: <Typography sx={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.7rem' }}>px</Typography> } }}
                />
              </Box>
              <Slider
                min={8} max={300} value={fontSize}
                onChange={(_, v) => { const n = v as number; setFontSize(n); setFontSizeStr(String(n)); live('fontSize', n); }}
                onChangeCommitted={(_, v) => commit('fontSize', v)}
                sx={{ color: '#7c3aed', py: 0.5 }}
              />
            </Box>

            {/* 색상 */}
            <Box>
              <Label>색상</Label>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <ColorSwatch color={fontColor} onClick={() => setShowColorPicker((v) => !v)} />
                <TextField
                  size="small" value={fontColorInput}
                  onChange={(e) => {
                    const val = e.target.value;
                    setFontColorInput(val);
                    const norm = val.startsWith('#') ? val : `#${val}`;
                    if (/^#[0-9A-Fa-f]{6}$/.test(norm)) handleFontColor(norm);
                  }}
                  onBlur={() => {
                    const norm = fontColorInput.startsWith('#') ? fontColorInput : `#${fontColorInput}`;
                    if (!/^#[0-9A-Fa-f]{6}$/.test(norm)) setFontColorInput(fontColor);
                  }}
                  onKeyDown={(e) => { if (e.key === 'Enter') (e.target as HTMLElement).blur(); }}
                  placeholder="#000000"
                  sx={{
                    flex: 1,
                    '& .MuiInputBase-input': { color: '#e2e8f0', fontSize: '0.78rem', fontFamily: 'monospace', py: 0.4, px: 1 },
                    '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.12)' },
                    '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(124,58,237,0.4)' },
                  }}
                />
              </Box>
              <Collapse in={showColorPicker}>
                <Box sx={{ mt: 1.5 }}>
                  <HexColorPicker color={fontColor} onChange={handleFontColor} />
                </Box>
              </Collapse>
            </Box>

            {/* 스타일 */}
            <Box>
              <Label>스타일</Label>
              <ToggleButtonGroup size="small" sx={{ gap: 0.3 }}>
                {([
                  { v: 'bold',        icon: <FormatBoldIcon sx={{ fontSize: 17 }} /> },
                  { v: 'italic',      icon: <FormatItalicIcon sx={{ fontSize: 17 }} /> },
                  { v: 'underline',   icon: <FormatUnderlinedIcon sx={{ fontSize: 17 }} /> },
                  { v: 'linethrough', icon: <StrikethroughSIcon sx={{ fontSize: 17 }} /> },
                ] as const).map(({ v, icon }) => (
                  <ToggleButton key={v} value={v} selected={styles.includes(v)} onChange={() => toggleStyle(v)} sx={tbSx}>
                    {icon}
                  </ToggleButton>
                ))}
              </ToggleButtonGroup>
            </Box>

            {/* 정렬 */}
            <Box>
              <Label>정렬</Label>
              <ToggleButtonGroup
                value={align} exclusive size="small" sx={{ gap: 0.3 }}
                onChange={(_, v) => { if (v) { setAlign(v); commit('textAlign', v); } }}
              >
                {([
                  { v: 'left',    icon: <FormatAlignLeftIcon sx={{ fontSize: 17 }} /> },
                  { v: 'center',  icon: <FormatAlignCenterIcon sx={{ fontSize: 17 }} /> },
                  { v: 'right',   icon: <FormatAlignRightIcon sx={{ fontSize: 17 }} /> },
                  { v: 'justify', icon: <FormatAlignJustifyIcon sx={{ fontSize: 17 }} /> },
                ] as const).map(({ v, icon }) => (
                  <ToggleButton key={v} value={v} sx={tbSx}>{icon}</ToggleButton>
                ))}
              </ToggleButtonGroup>
            </Box>

            <Divider sx={{ borderColor: 'rgba(255,255,255,0.06)' }} />

            {/* 줄간격 */}
            <Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                <Label>줄간격</Label>
                <Typography sx={{ color: '#a78bfa', fontSize: '0.75rem' }}>{lineHeight.toFixed(1)}</Typography>
              </Box>
              <Slider
                min={0.8} max={3} step={0.1} value={lineHeight}
                onChange={(_, v) => { setLineHeight(v as number); live('lineHeight', v); }}
                onChangeCommitted={(_, v) => commit('lineHeight', v)}
                sx={{ color: '#7c3aed', py: 0.5 }}
              />
            </Box>

            {/* 자간 */}
            <Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                <Label>자간</Label>
                <Typography sx={{ color: '#a78bfa', fontSize: '0.75rem' }}>{letterSpacing}</Typography>
              </Box>
              <Slider
                min={-5} max={30} step={0.5} value={letterSpacing}
                onChange={(_, v) => { setLetterSpacing(v as number); live('charSpacing', (v as number) * 100); }}
                onChangeCommitted={(_, v) => commit('charSpacing', (v as number) * 100)}
                sx={{ color: '#7c3aed', py: 0.5 }}
              />
            </Box>

            {/* 투명도 */}
            <Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                <Label>투명도</Label>
                <Typography sx={{ color: '#a78bfa', fontSize: '0.75rem' }}>{Math.round(opacity * 100)}%</Typography>
              </Box>
              <Slider
                min={0} max={1} step={0.01} value={opacity}
                onChange={(_, v) => { setOpacity(v as number); live('opacity', v); }}
                onChangeCommitted={(_, v) => commit('opacity', v)}
                sx={{ color: '#7c3aed', py: 0.5 }}
              />
            </Box>

            <Divider sx={{ borderColor: 'rgba(255,255,255,0.06)' }} />

            {/* 외곽선 */}
            <Box>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Label>외곽선</Label>
                <Switch
                  size="small" checked={strokeOn}
                  onChange={(e) => { setStrokeOn(e.target.checked); applyStroke(e.target.checked); }}
                  sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: '#7c3aed' }, '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': { bgcolor: '#7c3aed' } }}
                />
              </Box>
              <Collapse in={strokeOn}>
                <Box sx={{ mt: 1.2, display: 'flex', flexDirection: 'column', gap: 1.2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <ColorSwatch color={strokeColor} onClick={() => setShowStrokeColorPicker((v) => !v)} />
                    <TextField
                      size="small" value={strokeColorInput}
                      onChange={(e) => {
                        const val = e.target.value;
                        setStrokeColorInput(val);
                        const norm = val.startsWith('#') ? val : `#${val}`;
                        if (/^#[0-9A-Fa-f]{6}$/.test(norm)) {
                          setStrokeColor(norm);
                          commit('stroke', norm);
                          commit('paintFirst', 'stroke');
                        }
                      }}
                      onBlur={() => {
                        const norm = strokeColorInput.startsWith('#') ? strokeColorInput : `#${strokeColorInput}`;
                        if (!/^#[0-9A-Fa-f]{6}$/.test(norm)) setStrokeColorInput(strokeColor);
                      }}
                      onKeyDown={(e) => { if (e.key === 'Enter') (e.target as HTMLElement).blur(); }}
                      placeholder="#ffffff"
                      sx={{
                        flex: 1,
                        '& .MuiInputBase-input': { color: '#e2e8f0', fontSize: '0.78rem', fontFamily: 'monospace', py: 0.4, px: 1 },
                        '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.12)' },
                        '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(124,58,237,0.4)' },
                      }}
                    />
                  </Box>
                  <Collapse in={showStrokeColorPicker}>
                    <HexColorPicker
                      color={strokeColor}
                      onChange={(c) => {
                        setStrokeColor(c);
                        setStrokeColorInput(c);
                        commit('stroke', c);
                        commit('paintFirst', 'stroke');
                      }}
                    />
                  </Collapse>
                  <Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                      <Typography sx={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.65rem' }}>두께</Typography>
                      <Typography sx={{ color: '#a78bfa', fontSize: '0.75rem' }}>{strokeWidth}px</Typography>
                    </Box>
                    <Slider
                      min={1} max={20} step={1} value={strokeWidth}
                      onChange={(_, v) => { setStrokeWidth(v as number); live('strokeWidth', v); }}
                      onChangeCommitted={(_, v) => { commit('strokeWidth', v); commit('paintFirst', 'stroke'); }}
                      sx={{ color: '#7c3aed', py: 0.5 }}
                    />
                  </Box>
                </Box>
              </Collapse>
            </Box>

            {/* 그림자 */}
            <Box>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Label>그림자</Label>
                <Switch
                  size="small" checked={shadowOn}
                  onChange={(e) => { setShadowOn(e.target.checked); applyShadow(e.target.checked); }}
                  sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: '#7c3aed' }, '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': { bgcolor: '#7c3aed' } }}
                />
              </Box>
              <Collapse in={shadowOn}>
                <Box sx={{ mt: 1.2, display: 'flex', flexDirection: 'column', gap: 1.2 }}>
                  {([
                    {
                      label: '번짐', val: shadowBlur, max: 50,
                      onChange: (v: number) => { setShadowBlur(v); applyShadow(true, shadowColor, v, shadowX, shadowY); },
                    },
                    {
                      label: 'X 거리', val: shadowX, max: 40,
                      onChange: (v: number) => { setShadowX(v); applyShadow(true, shadowColor, shadowBlur, v, shadowY); },
                    },
                    {
                      label: 'Y 거리', val: shadowY, max: 40,
                      onChange: (v: number) => { setShadowY(v); applyShadow(true, shadowColor, shadowBlur, shadowX, v); },
                    },
                  ]).map(({ label, val, max, onChange }) => (
                    <Box key={label}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                        <Typography sx={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.65rem' }}>{label}</Typography>
                        <Typography sx={{ color: '#a78bfa', fontSize: '0.75rem' }}>{val}</Typography>
                      </Box>
                      <Slider
                        min={0} max={max} step={1} value={val}
                        onChange={(_, v) => onChange(v as number)}
                        sx={{ color: '#7c3aed', py: 0.5 }}
                      />
                    </Box>
                  ))}
                </Box>
              </Collapse>
            </Box>

          </>
        )}

        {/* ── 번역 섹션 ────────────────────────────────────────────────────────── */}
        <Divider sx={{ borderColor: 'rgba(255,255,255,0.06)' }} />

        <Box>
          {/* 헤더 (클릭하면 토글) */}
          <Box
            onClick={() => setTransOpen((v) => !v)}
            sx={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              cursor: 'pointer', py: 0.5, userSelect: 'none',
              '&:hover .trans-label': { color: '#a78bfa' },
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
              <TranslateIcon sx={{ fontSize: 14, color: 'rgba(255,255,255,0.4)' }} />
              <Typography className="trans-label" sx={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1.2, transition: 'color 0.15s' }}>
                번역
              </Typography>
            </Box>
            {transOpen
              ? <ExpandLessIcon sx={{ fontSize: 15, color: 'rgba(255,255,255,0.3)' }} />
              : <ExpandMoreIcon sx={{ fontSize: 15, color: 'rgba(255,255,255,0.3)' }} />}
          </Box>

          <Collapse in={transOpen}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.2, pt: 0.5, pb: 1 }}>

              {/* 언어 선택 행 */}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <FormControl size="small" sx={{ flex: 1 }}>
                  <Select value={transFrom} onChange={(e) => setTransFrom(e.target.value)} sx={selectSx}
                    MenuProps={{ slotProps: { paper: { sx: { bgcolor: '#1e1e30', border: '1px solid rgba(255,255,255,0.1)' } } } } as any}>
                    {TRANS_LANGS.map((l) => <MenuItem key={l.code} value={l.code} sx={{ color: '#e2e8f0', fontSize: '0.8rem' }}>{l.label}</MenuItem>)}
                  </Select>
                </FormControl>

                <IconButton size="small" onClick={swapLangs}
                  sx={{ color: 'rgba(255,255,255,0.4)', p: 0.5, '&:hover': { color: '#a78bfa', bgcolor: 'rgba(124,58,237,0.15)' } }}>
                  <SwapHorizIcon sx={{ fontSize: 16 }} />
                </IconButton>

                <FormControl size="small" sx={{ flex: 1 }}>
                  <Select value={transTo} onChange={(e) => setTransTo(e.target.value)} sx={selectSx}
                    MenuProps={{ slotProps: { paper: { sx: { bgcolor: '#1e1e30', border: '1px solid rgba(255,255,255,0.1)' } } } } as any}>
                    {TRANS_LANGS.map((l) => <MenuItem key={l.code} value={l.code} sx={{ color: '#e2e8f0', fontSize: '0.8rem' }}>{l.label}</MenuItem>)}
                  </Select>
                </FormControl>
              </Box>

              {/* 원문 입력 */}
              <TextField
                multiline rows={3} size="small"
                placeholder="번역할 텍스트 입력..."
                value={transInput}
                onChange={(e) => { setTransInput(e.target.value); setTransResult(''); setTransError(''); }}
                onKeyDown={(e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); handleTranslate(); } }}
                sx={tFieldSx}
              />

              <Button
                variant="contained" size="small" fullWidth
                onClick={handleTranslate}
                disabled={transLoading || !transInput.trim()}
                startIcon={transLoading ? <CircularProgress size={12} sx={{ color: '#fff' }} /> : <TranslateIcon sx={{ fontSize: 14 }} />}
                sx={{ bgcolor: '#7c3aed', fontWeight: 700, fontSize: '0.78rem', '&:hover': { bgcolor: '#6d28d9' }, '&:disabled': { bgcolor: 'rgba(124,58,237,0.3)' } }}
              >
                {transLoading ? '번역 중...' : '번역하기 (Ctrl+Enter)'}
              </Button>

              {transError && (
                <Typography sx={{ color: '#f87171', fontSize: '0.72rem' }}>{transError}</Typography>
              )}

              {transResult && (
                <>
                  {/* 번역 결과 */}
                  <TextField
                    multiline rows={3} size="small"
                    value={transResult}
                    slotProps={{ input: { readOnly: true } }}
                    sx={{ ...tFieldSx, '& .MuiInputBase-inputMultiline': { color: '#a78bfa !important' } }}
                  />

                  {/* 액션 버튼 */}
                  <Box sx={{ display: 'flex', gap: 0.8 }}>
                    <Button
                      size="small" variant="outlined" fullWidth
                      onClick={() => canvasApi?.addText?.(transResult)}
                      sx={{ borderColor: 'rgba(255,255,255,0.15)', color: '#e2e8f0', fontSize: '0.72rem', fontWeight: 600, '&:hover': { borderColor: '#7c3aed', bgcolor: 'rgba(124,58,237,0.08)' } }}
                    >
                      + 캔버스에 추가
                    </Button>
                    {isTextSelected && (
                      <Button
                        size="small" variant="outlined" fullWidth
                        onClick={() => commit('text', transResult)}
                        sx={{ borderColor: '#7c3aed', color: '#a78bfa', fontSize: '0.72rem', fontWeight: 600, '&:hover': { bgcolor: 'rgba(124,58,237,0.12)' } }}
                      >
                        텍스트 교체
                      </Button>
                    )}
                  </Box>
                </>
              )}
            </Box>
          </Collapse>
        </Box>

      </Box>
    </Box>
  );
};

export default TextPanel;
