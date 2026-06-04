import React from 'react';
import { Box, Tooltip } from '@mui/material';
import TextFieldsIcon from '@mui/icons-material/TextFields';
import ImageIcon from '@mui/icons-material/Image';
import FormatPaintIcon from '@mui/icons-material/FormatPaint';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import LayersIcon from '@mui/icons-material/Layers';
import CategoryIcon from '@mui/icons-material/Category';
import EmojiEmotionsIcon from '@mui/icons-material/EmojiEmotions';
import GradientIcon from '@mui/icons-material/Gradient';
import { useAppDispatch, useAppSelector } from '../../store';
import { setSidebarTab } from '../../store/slices/editorSlice';
import type { SidebarTab } from '../../types';
import TextPanel from '../panels/TextPanel';
import ImagePanel from '../panels/ImagePanel';
import BackgroundPanel from '../panels/BackgroundPanel';
import AIPanel from '../panels/AIPanel';
import LayerPanel from '../panels/LayerPanel';
import ShapePanel from '../panels/ShapePanel';
import OverlayPanel from '../panels/OverlayPanel';

interface SidebarProps {
  canvasApi: any;
  onPendingBgFile?: (file: File | null) => void;
}

const TABS: { id: SidebarTab; label: string; icon: React.ReactNode }[] = [
  { id: 'text', label: '텍스트', icon: <TextFieldsIcon /> },
  { id: 'image', label: '이미지', icon: <ImageIcon /> },
  { id: 'background', label: '배경', icon: <FormatPaintIcon /> },
  { id: 'shapes', label: '도형', icon: <CategoryIcon /> },
  { id: 'stickers', label: '스티커', icon: <EmojiEmotionsIcon /> },
  { id: 'overlay', label: '오버레이', icon: <GradientIcon /> },
  { id: 'ai', label: 'AI', icon: <AutoAwesomeIcon /> },
  { id: 'layers', label: '레이어', icon: <LayersIcon /> },
];

const Sidebar: React.FC<SidebarProps> = ({ canvasApi, onPendingBgFile }) => {
  const dispatch = useAppDispatch();
  const { sidebarTab } = useAppSelector((s) => s.editor);

  const renderPanel = () => {
    switch (sidebarTab) {
      case 'text': return <TextPanel canvasApi={canvasApi} />;
      case 'image': return <ImagePanel canvasApi={canvasApi} />;
      case 'background': return <BackgroundPanel canvasApi={canvasApi} onPendingBgFile={onPendingBgFile} />;
      case 'shapes': return <ShapePanel canvasApi={canvasApi} />;
      case 'overlay': return <OverlayPanel canvasApi={canvasApi} />;
      case 'ai': return <AIPanel canvasApi={canvasApi} />;
      case 'layers': return <LayerPanel canvasApi={canvasApi} />;
      default: return null;
    }
  };

  return (
    <Box
      sx={{
        display: 'flex',
        height: '100%',
        bgcolor: '#0f0f1a',
        borderRight: '1px solid rgba(255,255,255,0.08)',
      }}
    >
      {/* 탭 아이콘 열 */}
      <Box
        sx={{
          width: 64,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          py: 1,
          borderRight: '1px solid rgba(255,255,255,0.06)',
          gap: 0.5,
        }}
      >
        {TABS.map((tab) => (
          <Tooltip key={tab.id} title={tab.label} placement="right" arrow>
            <Box
              onClick={() => dispatch(setSidebarTab(tab.id))}
              sx={{
                width: 48,
                height: 48,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: 1.5,
                cursor: 'pointer',
                color: sidebarTab === tab.id ? '#a78bfa' : 'rgba(255,255,255,0.4)',
                bgcolor: sidebarTab === tab.id ? 'rgba(124,58,237,0.15)' : 'transparent',
                transition: 'all 0.15s',
                fontSize: '0.6rem',
                fontWeight: 600,
                gap: 0.3,
                '&:hover': {
                  color: '#c4b5fd',
                  bgcolor: 'rgba(124,58,237,0.1)',
                },
              }}
            >
              {tab.icon}
            </Box>
          </Tooltip>
        ))}
      </Box>

      {/* 패널 콘텐츠 */}
      <Box sx={{ width: 280, overflowY: 'auto', flexShrink: 0 }}>
        {renderPanel()}
      </Box>
    </Box>
  );
};

export default Sidebar;
