import React, { useState } from 'react';
import {
  AppBar, Toolbar, Box, IconButton, Tooltip, Typography, Button,
  Divider, Chip, CircularProgress,
} from '@mui/material';
import UndoIcon from '@mui/icons-material/Undo';
import RedoIcon from '@mui/icons-material/Redo';
import ZoomInIcon from '@mui/icons-material/ZoomIn';
import ZoomOutIcon from '@mui/icons-material/ZoomOut';
import GridOnIcon from '@mui/icons-material/GridOn';
import GridOffIcon from '@mui/icons-material/GridOff';
import SaveIcon from '@mui/icons-material/Save';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import DeleteIcon from '@mui/icons-material/Delete';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store';
import { setCanvasScale, toggleGrid } from '../../store/slices/editorSlice';
import ExportModal from '../export/ExportModal';

interface EditorToolbarProps {
  canvasApi: any;
  onManualSave?: () => void;
  onBack?: () => void;
}

const EditorToolbar: React.FC<EditorToolbarProps> = ({ canvasApi, onManualSave, onBack }) => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { canvasScale, showGrid, isDirty, isAutoSaving, lastSavedAt, history, historyIndex, cardNews } = useAppSelector((s) => s.editor);
  const [exportOpen, setExportOpen] = useState(false);

  const scalePercent = Math.round(canvasScale * 100);
  const canUndo = historyIndex > 0;
  const canRedo = historyIndex < history.length - 1;

  const formatSaved = () => {
    if (!lastSavedAt) return '';
    const d = new Date(lastSavedAt);
    return `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')} 저장됨`;
  };

  const iconBtnSx = {
    color: 'rgba(255,255,255,0.6)',
    p: 0.8,
    '&:hover': { color: '#a78bfa', bgcolor: 'rgba(124,58,237,0.1)' },
    '&:disabled': { color: 'rgba(255,255,255,0.2)' },
  };

  return (
    <>
      <AppBar position="static" elevation={0} sx={{ bgcolor: '#0f0f1a', borderBottom: '1px solid rgba(255,255,255,0.08)', height: 52 }}>
        <Toolbar variant="dense" sx={{ minHeight: 52, gap: 1 }}>
          {/* 뒤로 */}
          <Tooltip title="대시보드">
            <IconButton onClick={onBack ?? (() => navigate('/dashboard'))} sx={iconBtnSx}>
              <ArrowBackIcon fontSize="small" />
            </IconButton>
          </Tooltip>

          <Divider orientation="vertical" flexItem sx={{ borderColor: 'rgba(255,255,255,0.08)', mx: 0.5 }} />

          {/* 프로젝트명 */}
          <Typography sx={{ color: '#e2e8f0', fontWeight: 600, fontSize: '0.9rem', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {cardNews?.title || '제목 없음'}
          </Typography>

          {isAutoSaving && <CircularProgress size={12} sx={{ color: '#a78bfa' }} />}
          {!isAutoSaving && lastSavedAt && (
            <Typography sx={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.7rem' }}>{formatSaved()}</Typography>
          )}
          {isDirty && !isAutoSaving && (
            <Chip label="미저장" size="small" sx={{ bgcolor: 'rgba(251,191,36,0.1)', color: '#fbbf24', fontSize: '0.65rem', height: 20 }} />
          )}

          <Box sx={{ flex: 1 }} />

          {/* 실행 취소 / 다시 실행 */}
          <Tooltip title="실행 취소 (Ctrl+Z)">
            <span>
              <IconButton onClick={() => canvasApi?.undoCanvas?.()} disabled={!canUndo} sx={iconBtnSx}>
                <UndoIcon fontSize="small" />
              </IconButton>
            </span>
          </Tooltip>
          <Tooltip title="다시 실행 (Ctrl+Y)">
            <span>
              <IconButton onClick={() => canvasApi?.redoCanvas?.()} disabled={!canRedo} sx={iconBtnSx}>
                <RedoIcon fontSize="small" />
              </IconButton>
            </span>
          </Tooltip>

          <Divider orientation="vertical" flexItem sx={{ borderColor: 'rgba(255,255,255,0.08)', mx: 0.5 }} />

          {/* 요소 삭제 */}
          <Tooltip title="선택 삭제 (Delete)">
            <IconButton onClick={() => canvasApi?.deleteSelected?.()} sx={iconBtnSx}>
              <DeleteIcon fontSize="small" />
            </IconButton>
          </Tooltip>

          <Divider orientation="vertical" flexItem sx={{ borderColor: 'rgba(255,255,255,0.08)', mx: 0.5 }} />

          {/* 그리드 */}
          <Tooltip title={showGrid ? '그리드 숨기기' : '그리드 표시'}>
            <IconButton onClick={() => dispatch(toggleGrid())} sx={{ ...iconBtnSx, color: showGrid ? '#a78bfa' : 'rgba(255,255,255,0.4)' }}>
              {showGrid ? <GridOnIcon fontSize="small" /> : <GridOffIcon fontSize="small" />}
            </IconButton>
          </Tooltip>

          {/* 줌 */}
          <Tooltip title="축소">
            <IconButton onClick={() => dispatch(setCanvasScale(canvasScale - 0.1))} sx={iconBtnSx}>
              <ZoomOutIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Typography sx={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.8rem', minWidth: 40, textAlign: 'center' }}>
            {scalePercent}%
          </Typography>
          <Tooltip title="확대">
            <IconButton onClick={() => dispatch(setCanvasScale(canvasScale + 0.1))} sx={iconBtnSx}>
              <ZoomInIcon fontSize="small" />
            </IconButton>
          </Tooltip>

          <Divider orientation="vertical" flexItem sx={{ borderColor: 'rgba(255,255,255,0.08)', mx: 0.5 }} />

          {/* 저장 */}
          <Tooltip title="저장">
            <IconButton onClick={onManualSave} sx={iconBtnSx}>
              <SaveIcon fontSize="small" />
            </IconButton>
          </Tooltip>

          {/* Export */}
          <Button
            variant="contained"
            size="small"
            startIcon={<FileDownloadIcon />}
            onClick={() => setExportOpen(true)}
            sx={{
              background: 'linear-gradient(135deg, #7c3aed, #db2777)',
              fontWeight: 700,
              fontSize: '0.8rem',
              px: 2,
              '&:hover': { background: 'linear-gradient(135deg, #6d28d9, #be185d)' },
            }}
          >
            내보내기
          </Button>
        </Toolbar>
      </AppBar>

      <ExportModal open={exportOpen} onClose={() => setExportOpen(false)} canvasApi={canvasApi} />
    </>
  );
};

export default EditorToolbar;
