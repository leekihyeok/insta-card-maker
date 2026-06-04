import React, { useState } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, ToggleButton, ToggleButtonGroup, Slider, Typography,
  Box, Switch, FormControlLabel, CircularProgress,
} from '@mui/material';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import { saveAs } from 'file-saver';
import JSZip from 'jszip';
import { useAppSelector } from '../../store';

interface ExportModalProps {
  open: boolean;
  onClose: () => void;
  canvasApi: any;
}

const ExportModal: React.FC<ExportModalProps> = ({ open, onClose, canvasApi }) => {
  const { slides, activeSlideId } = useAppSelector((s) => s.editor);
  const [format, setFormat] = useState<'PNG' | 'JPG'>('PNG');
  const [quality, setQuality] = useState(1);
  const [scale, setScale] = useState(2);
  const [allSlides, setAllSlides] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = async () => {
    if (!canvasApi) return;
    setIsExporting(true);

    try {
      const mimeFormat = format === 'PNG' ? 'png' : 'jpeg';
      const ext = format.toLowerCase();

      if (!allSlides || slides.length <= 1) {
        const dataUrl = canvasApi.exportToDataUrl(mimeFormat, quality, scale);
        const blob = await (await fetch(dataUrl)).blob();
        saveAs(blob, `slide.${ext}`);
      } else {
        const zip = new JSZip();
        const folder = zip.folder('slides')!;

        for (let i = 0; i < slides.length; i++) {
          if (slides[i].canvasJson) {
            await canvasApi.loadFromJson(slides[i].canvasJson);
            // 이미지 렌더링 완료 대기
            await new Promise((r) => setTimeout(r, 600));
          }
          const dataUrl = canvasApi.exportToDataUrl(mimeFormat, quality, scale);
          const base64 = dataUrl.split(',')[1];
          folder.file(`slide_${String(i + 1).padStart(2, '0')}.${ext}`, base64, { base64: true });
        }

        const zipBlob = await zip.generateAsync({ type: 'blob' });
        saveAs(zipBlob, 'card-news-slides.zip');

        // 내보내기 후 원래 슬라이드 복원
        const activeSlide = slides.find((s) => s.id === activeSlideId);
        if (activeSlide?.canvasJson) {
          await canvasApi.loadFromJson(activeSlide.canvasJson);
        }
      }
    } catch (e) {
      console.error('Export failed', e);
    } finally {
      setIsExporting(false);
      onClose();
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth
      sx={{ '& .MuiPaper-root': { bgcolor: '#1a1a2e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 2 } }}>
      <DialogTitle sx={{ color: '#e2e8f0', fontWeight: 700, pb: 1 }}>
        이미지 내보내기
      </DialogTitle>

      <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        <Box>
          <Typography sx={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.75rem', mb: 1, textTransform: 'uppercase', letterSpacing: 1 }}>
            형식
          </Typography>
          <ToggleButtonGroup value={format} exclusive onChange={(_, v) => v && setFormat(v)} fullWidth size="small">
            {(['PNG', 'JPG'] as const).map((f) => (
              <ToggleButton key={f} value={f}
                sx={{ color: 'rgba(255,255,255,0.5)', '&.Mui-selected': { color: '#a78bfa', bgcolor: 'rgba(124,58,237,0.2)' } }}>
                {f}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
        </Box>

        <Box>
          <Typography sx={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.75rem', mb: 1, textTransform: 'uppercase', letterSpacing: 1 }}>
            해상도 배율: {scale}x ({1080 * scale} × {1350 * scale}px)
          </Typography>
          <Slider min={1} max={4} step={1} value={scale} marks
            onChange={(_, v) => setScale(v as number)} sx={{ color: '#7c3aed' }} />
        </Box>

        {format === 'JPG' && (
          <Box>
            <Typography sx={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.75rem', mb: 1, textTransform: 'uppercase', letterSpacing: 1 }}>
              품질: {Math.round(quality * 100)}%
            </Typography>
            <Slider min={0.5} max={1} step={0.05} value={quality}
              onChange={(_, v) => setQuality(v as number)} sx={{ color: '#7c3aed' }} />
          </Box>
        )}

        {slides.length > 1 && (
          <FormControlLabel
            control={<Switch checked={allSlides} onChange={(e) => setAllSlides(e.target.checked)} sx={{ '& .MuiSwitch-thumb': { bgcolor: '#7c3aed' } }} />}
            label={<Typography sx={{ color: '#e2e8f0', fontSize: '0.85rem' }}>전체 슬라이드 ZIP 다운로드</Typography>}
          />
        )}

        <Box sx={{ p: 2, bgcolor: 'rgba(255,255,255,0.03)', borderRadius: 1, border: '1px solid rgba(255,255,255,0.08)' }}>
          <Typography sx={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.75rem' }}>
            캔버스: 1080 × 1350px (4:5)<br />
            출력: {1080 * scale} × {1350 * scale}px<br />
            {allSlides ? `${slides.length}장 → ZIP` : '현재 슬라이드 → 단일 파일'}
          </Typography>
        </Box>
      </DialogContent>

      <DialogActions sx={{ p: 2, pt: 0, gap: 1 }}>
        <Button onClick={onClose} sx={{ color: 'rgba(255,255,255,0.5)' }}>취소</Button>
        <Button
          variant="contained"
          startIcon={isExporting ? <CircularProgress size={14} sx={{ color: '#fff' }} /> : <FileDownloadIcon />}
          onClick={handleExport}
          disabled={isExporting}
          sx={{ background: 'linear-gradient(135deg, #7c3aed, #db2777)', fontWeight: 700, '&:hover': { background: 'linear-gradient(135deg, #6d28d9, #be185d)' } }}
        >
          {isExporting ? '내보내는 중...' : '다운로드'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ExportModal;
