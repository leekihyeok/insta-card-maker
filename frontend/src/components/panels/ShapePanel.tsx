import React from 'react';
import { Box, Typography, Tooltip } from '@mui/material';

interface ShapePanelProps {
  canvasApi: any;
}

const SHAPES = [
  { label: '사각형', action: 'addRect', preview: '▭' },
  { label: '원', action: 'addCircle', preview: '⬤' },
  { label: '삼각형', action: 'addTriangle', preview: '▲' },
  { label: '선', action: 'addLine', preview: '━' },
];

const ShapePanel: React.FC<ShapePanelProps> = ({ canvasApi }) => {
  return (
    <Box sx={{ p: 2 }}>
      <Typography sx={{ color: '#e2e8f0', fontWeight: 700, fontSize: '0.9rem', mb: 2 }}>도형</Typography>
      <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1 }}>
        {SHAPES.map((shape) => (
          <Tooltip title={shape.label} key={shape.action}>
            <Box
              onClick={() => (canvasApi as any)?.[shape.action]?.()}
              sx={{
                height: 64, display: 'flex', flexDirection: 'column',
                alignItems: 'center', justifyContent: 'center',
                borderRadius: 1.5, border: '1px solid rgba(255,255,255,0.1)',
                cursor: 'pointer', color: '#e2e8f0', fontSize: '1.8rem',
                transition: 'all 0.15s', gap: 0.5,
                '&:hover': { borderColor: '#7c3aed', bgcolor: 'rgba(124,58,237,0.1)' },
              }}
            >
              <span>{shape.preview}</span>
              <Typography sx={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.5)' }}>
                {shape.label}
              </Typography>
            </Box>
          </Tooltip>
        ))}
      </Box>
    </Box>
  );
};

export default ShapePanel;
