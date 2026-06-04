import React, { useCallback, useRef, useState } from 'react';
import { Box, Typography, Button, LinearProgress } from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import CropIcon from '@mui/icons-material/Crop';
import { useAppSelector } from '../../store';

interface ImagePanelProps {
  canvasApi: any;
}

const ImagePanel: React.FC<ImagePanelProps> = ({ canvasApi }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  useAppSelector((s) => s.editor.cardNews);
  const [isUploading, setIsUploading] = useState(false);

  const handleCropOpen = useCallback(() => {
    canvasApi?.enterCropMode?.();
  }, [canvasApi]);

  const handleFileChange = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const token = localStorage.getItem('accessToken');
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3000'}/upload/image?folder=uploads`, {
        method: 'POST',
        headers: { authorization: `Bearer ${token}` },
        body: formData,
      });

      if (res.ok) {
        const data = await res.json();
        canvasApi?.addImage?.(data.url);
      }
    } catch (e) {
      console.error('Image upload failed', e);
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  }, [canvasApi]);

  const handleUrlAdd = useCallback(() => {
    const url = prompt('이미지 URL을 입력하세요:');
    if (url) canvasApi?.addImage?.(url);
  }, [canvasApi]);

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
      <Typography sx={{ color: '#e2e8f0', fontWeight: 700, fontSize: '0.9rem' }}>이미지</Typography>

      <Box>
        <Typography sx={labelSx}>업로드</Typography>
        <Button
          variant="outlined"
          component="label"
          fullWidth
          startIcon={<CloudUploadIcon />}
          disabled={isUploading}
          sx={{
            borderColor: 'rgba(255,255,255,0.15)',
            color: '#e2e8f0',
            '&:hover': { borderColor: '#7c3aed', bgcolor: 'rgba(124,58,237,0.05)' },
            py: 2,
            borderStyle: 'dashed',
          }}
        >
          {isUploading ? '업로드 중...' : '이미지 파일 선택'}
          <input ref={fileInputRef} type="file" hidden accept="image/*" onChange={handleFileChange} />
        </Button>
        {isUploading && <LinearProgress sx={{ mt: 1, bgcolor: 'rgba(124,58,237,0.1)', '& .MuiLinearProgress-bar': { bgcolor: '#7c3aed' } }} />}
      </Box>

      <Button
        variant="outlined"
        fullWidth
        onClick={handleUrlAdd}
        sx={{
          borderColor: 'rgba(255,255,255,0.15)',
          color: '#e2e8f0',
          '&:hover': { borderColor: '#7c3aed' },
        }}
      >
        URL로 추가
      </Button>

      <Box>
        <Typography sx={{ ...labelSx, mt: 1 }}>편집</Typography>
        <Button
          variant="outlined"
          fullWidth
          startIcon={<CropIcon />}
          onClick={handleCropOpen}
          sx={{
            borderColor: 'rgba(255,255,255,0.15)',
            color: '#e2e8f0',
            '&:hover': { borderColor: '#7c3aed', bgcolor: 'rgba(124,58,237,0.05)' },
          }}
        >
          이미지 자르기
        </Button>
        <Typography sx={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.72rem', mt: 0.75, textAlign: 'center' }}>
          캔버스에서 이미지를 선택한 뒤 클릭하세요
        </Typography>
      </Box>

      <Typography sx={{ ...labelSx, mt: 1 }}>최근 업로드</Typography>
      <Typography sx={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.8rem', textAlign: 'center', py: 2 }}>
        업로드한 이미지가 여기에 표시됩니다
      </Typography>

    </Box>
  );
};

export default ImagePanel;
