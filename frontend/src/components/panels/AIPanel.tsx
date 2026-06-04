import React, { useState, useCallback, useRef } from 'react';
import {
  Box, Typography, TextField, Button, CircularProgress,
  Chip, Tooltip, IconButton,
} from '@mui/material';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import AddPhotoAlternateIcon from '@mui/icons-material/AddPhotoAlternate';
import RefreshIcon from '@mui/icons-material/Refresh';
import DeleteIcon from '@mui/icons-material/Delete';

// ── 스타일 설정 ────────────────────────────────────────────────────────────────
const STYLES: Array<{ key: string; label: string; model: string; suffix: string }> = [
  {
    key: 'REALISTIC',
    label: '사실적',
    model: 'flux-realism',
    suffix: ', realistic photography, high quality, 8k ultra detailed',
  },
  {
    key: 'ILLUSTRATION',
    label: '일러스트',
    model: 'flux',
    suffix: ', digital illustration, vibrant colors, detailed artwork, trending on artstation',
  },
  {
    key: 'MINIMAL',
    label: '미니멀',
    model: 'flux',
    suffix: ', minimal design, clean white background, simple elegant composition',
  },
  {
    key: 'INSTAGRAM',
    label: '인스타',
    model: 'flux',
    suffix: ', instagram aesthetic, trendy lifestyle photography, warm tones, beautiful lighting',
  },
  {
    key: 'WATERCOLOR',
    label: '수채화',
    model: 'flux',
    suffix: ', watercolor painting style, soft pastel colors, artistic brush strokes',
  },
  {
    key: 'VINTAGE',
    label: '빈티지',
    model: 'any-dark',
    suffix: ', vintage film photography, retro aesthetic, grain texture, nostalgic mood',
  },
  {
    key: 'ANIME',
    label: '애니메이션',
    model: 'flux-anime',
    suffix: ', anime style illustration, cel shading, vibrant',
  },
  {
    key: 'PIXEL',
    label: '픽셀아트',
    model: 'flux-pixel',
    suffix: ', pixel art style, retro game aesthetic, 16-bit',
  },
];

const PROMPT_EXAMPLES = [
  '벚꽃이 흩날리는 봄날의 카페',
  '모던한 서울 야경, 네온사인',
  '색감이 풍부한 인스타그램 배경',
  '미니멀 흰색 배경의 제품 사진',
  '파도치는 해변의 석양',
  '숲속 안개 낀 신비로운 오솔길',
];

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

// Pollinations URL → Cloudinary 업로드 → 영구 URL 반환
async function uploadToServer(pollinationsUrl: string): Promise<string> {
  const token = localStorage.getItem('accessToken');
  const blob = await (await fetch(pollinationsUrl)).blob();
  const form = new FormData();
  form.append('file', blob, 'ai-image.jpg');
  const res = await fetch(`${API_URL}/upload/image?folder=ai-images`, {
    method: 'POST',
    headers: { authorization: `Bearer ${token ?? ''}` },
    body: form,
  });
  if (!res.ok) throw new Error('upload failed');
  const data = await res.json();
  return data.url as string;
}

// ── 타입 ──────────────────────────────────────────────────────────────────────
interface GenImage {
  id: string;
  url: string;          // Pollinations URL (미리보기용)
  savedUrl?: string;    // Cloudinary URL (캔버스 추가 후 영구 보관)
  prompt: string;
  style: string;
  loaded: boolean;
  error: boolean;
  uploading: boolean;   // 서버 업로드 중
  uploadError: boolean;
}

interface AIPanelProps {
  canvasApi: any;
}

// ── 헬퍼 ──────────────────────────────────────────────────────────────────────
function buildUrl(prompt: string, styleKey: string, seed: number): string {
  const style = STYLES.find((s) => s.key === styleKey) ?? STYLES[0];
  const full = `${prompt.trim()}${style.suffix}`;
  const encoded = encodeURIComponent(full);
  return [
    `https://image.pollinations.ai/prompt/${encoded}`,
    `width=1080`,
    `height=1350`,
    `nologo=true`,
    `seed=${seed}`,
    `model=${style.model}`,
  ].join('&').replace('prompt/', 'prompt/?').replace('/?', '?').replace(/prompt\/([^?]+)\?/, 'prompt/$1?');
}

// ── 컴포넌트 ─────────────────────────────────────────────────────────────────
const AIPanel: React.FC<AIPanelProps> = ({ canvasApi }) => {
  const [prompt, setPrompt]           = useState('');
  const [styleKey, setStyleKey]       = useState('REALISTIC');
  const [images, setImages]           = useState<GenImage[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const loadingIdRef = useRef<string | null>(null);

  const generate = useCallback((p: string, sk: string) => {
    if (!p.trim() || isGenerating) return;
    const seed = Math.floor(Math.random() * 999999);
    const style = STYLES.find((s) => s.key === sk) ?? STYLES[0];
    const full = `${p.trim()}${style.suffix}`;
    const encoded = encodeURIComponent(full);
    const url =
      `https://image.pollinations.ai/prompt/${encoded}` +
      `?width=1080&height=1350&nologo=true&seed=${seed}&model=${style.model}`;

    const id = `img_${Date.now()}`;
    loadingIdRef.current = id;
    setIsGenerating(true);
    setImages((prev) => [{ id, url, prompt: p.trim(), style: sk, loaded: false, error: false, uploading: false, uploadError: false }, ...prev].slice(0, 10));
  }, [isGenerating]);

  const handleGenerate = useCallback(() => generate(prompt, styleKey), [generate, prompt, styleKey]);

  const handleLoad = useCallback((id: string) => {
    setImages((prev) => prev.map((img) => img.id === id ? { ...img, loaded: true } : img));
    if (loadingIdRef.current === id) {
      setIsGenerating(false);
      loadingIdRef.current = null;
    }
  }, []);

  const handleError = useCallback((id: string) => {
    setImages((prev) => prev.map((img) => img.id === id ? { ...img, error: true } : img));
    if (loadingIdRef.current === id) {
      setIsGenerating(false);
      loadingIdRef.current = null;
    }
  }, []);

  const handleRemove = useCallback((id: string) => {
    setImages((prev) => {
      const removing = prev.find((img) => img.id === id);
      if (removing && !removing.loaded && !removing.error) {
        setIsGenerating(false);
        loadingIdRef.current = null;
      }
      return prev.filter((img) => img.id !== id);
    });
  }, []);

  // 캔버스 추가: 이미 서버에 저장된 URL이 있으면 바로 사용, 없으면 업로드 후 추가
  const handleAddToCanvas = useCallback(async (id: string) => {
    const img = images.find((i) => i.id === id);
    if (!img) return;

    // 이미 Cloudinary URL이 있으면 바로 추가
    if (img.savedUrl) {
      canvasApi?.addImage?.(img.savedUrl);
      return;
    }

    // 서버 업로드
    setImages((prev) => prev.map((i) => i.id === id ? { ...i, uploading: true, uploadError: false } : i));
    try {
      const savedUrl = await uploadToServer(img.url);
      setImages((prev) => prev.map((i) => i.id === id ? { ...i, uploading: false, savedUrl } : i));
      canvasApi?.addImage?.(savedUrl);
    } catch {
      setImages((prev) => prev.map((i) => i.id === id ? { ...i, uploading: false, uploadError: true } : i));
    }
  }, [images, canvasApi]);

  const labelSx = {
    color: 'rgba(255,255,255,0.45)',
    fontSize: '0.65rem',
    fontWeight: 700,
    textTransform: 'uppercase' as const,
    letterSpacing: 1.2,
    mb: 0.8,
  };

  return (
    <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
      {/* 헤더 */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <AutoAwesomeIcon sx={{ color: '#a78bfa', fontSize: 20 }} />
        <Box>
          <Typography sx={{ color: '#e2e8f0', fontWeight: 700, fontSize: '0.9rem', lineHeight: 1.2 }}>
            AI 이미지 생성
          </Typography>
          <Typography sx={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.65rem' }}>
            Pollinations.AI · 무료 · API 키 불필요
          </Typography>
        </Box>
      </Box>

      {/* 스타일 */}
      <Box>
        <Typography sx={labelSx}>스타일</Typography>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.6 }}>
          {STYLES.map((s) => (
            <Chip
              key={s.key}
              label={s.label}
              size="small"
              onClick={() => setStyleKey(s.key)}
              sx={{
                bgcolor: styleKey === s.key ? 'rgba(124,58,237,0.3)' : 'rgba(255,255,255,0.05)',
                color:   styleKey === s.key ? '#a78bfa' : 'rgba(255,255,255,0.45)',
                border:  styleKey === s.key ? '1px solid #7c3aed' : '1px solid rgba(255,255,255,0.1)',
                cursor: 'pointer',
                fontSize: '0.72rem',
                '&:hover': { bgcolor: 'rgba(124,58,237,0.18)' },
              }}
            />
          ))}
        </Box>
      </Box>

      {/* 프롬프트 예시 */}
      <Box>
        <Typography sx={labelSx}>예시 클릭</Typography>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
          {PROMPT_EXAMPLES.map((ex) => (
            <Box
              key={ex}
              onClick={() => setPrompt(ex)}
              sx={{
                p: '5px 10px', borderRadius: 1, cursor: 'pointer',
                fontSize: '0.73rem', color: 'rgba(255,255,255,0.45)',
                border: '1px solid rgba(255,255,255,0.06)',
                transition: 'all 0.15s',
                '&:hover': { color: '#a78bfa', borderColor: 'rgba(124,58,237,0.3)', bgcolor: 'rgba(124,58,237,0.05)' },
              }}
            >
              {ex}
            </Box>
          ))}
        </Box>
      </Box>

      {/* 프롬프트 입력 */}
      <TextField
        multiline rows={3}
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter' && e.ctrlKey) handleGenerate(); }}
        placeholder="생성할 이미지를 설명하세요... (한국어 OK)"
        sx={{
          '& .MuiOutlinedInput-root': {
            color: '#e2e8f0', fontSize: '0.85rem',
            '& fieldset': { borderColor: 'rgba(255,255,255,0.15)' },
            '&:hover fieldset': { borderColor: '#7c3aed' },
            '&.Mui-focused fieldset': { borderColor: '#7c3aed' },
          },
          '& .MuiInputBase-input::placeholder': { color: 'rgba(255,255,255,0.3)', fontSize: '0.8rem' },
        }}
      />

      <Button
        variant="contained" fullWidth
        onClick={handleGenerate}
        disabled={!prompt.trim() || isGenerating}
        startIcon={isGenerating ? <CircularProgress size={15} sx={{ color: '#fff' }} /> : <AutoAwesomeIcon />}
        sx={{
          background: 'linear-gradient(135deg, #7c3aed, #db2777)',
          fontWeight: 700, fontSize: '0.85rem',
          '&:hover': { background: 'linear-gradient(135deg, #6d28d9, #be185d)' },
          '&:disabled': { opacity: 0.5 },
        }}
      >
        {isGenerating ? '생성 중... (10~30초)' : 'AI 이미지 생성 (Ctrl+Enter)'}
      </Button>

      {/* 생성된 이미지 목록 */}
      {images.length > 0 && (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
          <Typography sx={labelSx}>생성 결과 ({images.length})</Typography>

          {images.map((img) => (
            <Box key={img.id} sx={{ position: 'relative' }}>
              {/* 이미지 컨테이너 */}
              <Box sx={{
                position: 'relative',
                aspectRatio: '4/5',
                borderRadius: 1.5,
                overflow: 'hidden',
                border: img.error
                  ? '1px solid rgba(239,68,68,0.4)'
                  : img.loaded
                    ? '1px solid rgba(255,255,255,0.1)'
                    : '1px solid rgba(124,58,237,0.3)',
                bgcolor: '#0f0f1a',
                '&:hover .action-bar': { opacity: 1 },
              }}>
                {/* 로딩 스피너 */}
                {!img.loaded && !img.error && (
                  <Box sx={{
                    position: 'absolute', inset: 0, display: 'flex',
                    flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 1.5,
                    bgcolor: 'rgba(124,58,237,0.05)',
                  }}>
                    <CircularProgress size={32} sx={{ color: '#7c3aed' }} />
                    <Typography sx={{ color: 'rgba(255,255,255,0.35)', fontSize: '0.7rem', textAlign: 'center', px: 2 }}>
                      AI가 이미지를 그리고 있어요<br />잠시만 기다려주세요...
                    </Typography>
                  </Box>
                )}

                {/* 에러 */}
                {img.error && (
                  <Box sx={{
                    position: 'absolute', inset: 0, display: 'flex',
                    flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 1,
                  }}>
                    <Typography sx={{ color: '#f87171', fontSize: '0.75rem' }}>생성 실패</Typography>
                    <Button
                      size="small" startIcon={<RefreshIcon sx={{ fontSize: 13 }} />}
                      onClick={() => generate(img.prompt, img.style)}
                      sx={{ color: '#a78bfa', fontSize: '0.7rem' }}
                    >
                      다시 시도
                    </Button>
                  </Box>
                )}

                {/* 실제 이미지 */}
                <Box
                  component="img"
                  src={img.url}
                  alt={img.prompt}
                  onLoad={() => handleLoad(img.id)}
                  onError={() => handleError(img.id)}
                  sx={{
                    width: '100%', height: '100%', objectFit: 'cover',
                    display: img.loaded ? 'block' : 'none',
                  }}
                />

                {/* 호버 액션 바 */}
                {img.loaded && (
                  <Box className="action-bar" sx={{
                    position: 'absolute', bottom: 0, left: 0, right: 0,
                    p: 1, display: 'flex', gap: 0.8,
                    background: 'linear-gradient(transparent, rgba(0,0,0,0.85))',
                    opacity: img.uploading ? 1 : 0, transition: 'opacity 0.2s',
                  }}>
                    <Button
                      size="small" variant="contained" fullWidth
                      disabled={img.uploading}
                      startIcon={
                        img.uploading
                          ? <CircularProgress size={12} sx={{ color: '#fff' }} />
                          : img.savedUrl
                            ? <AddPhotoAlternateIcon sx={{ fontSize: 13, color: '#86efac' }} />
                            : <AddPhotoAlternateIcon sx={{ fontSize: 13 }} />
                      }
                      onClick={() => handleAddToCanvas(img.id)}
                      sx={{
                        bgcolor: img.savedUrl ? 'rgba(34,197,94,0.8)' : 'rgba(124,58,237,0.9)',
                        fontSize: '0.68rem', fontWeight: 700,
                        '&:hover': { bgcolor: img.savedUrl ? 'rgba(34,197,94,0.95)' : '#7c3aed' },
                        '&:disabled': { opacity: 0.7 },
                      }}
                    >
                      {img.uploading
                        ? '서버 저장 중...'
                        : img.uploadError
                          ? '재시도'
                          : img.savedUrl
                            ? '다시 추가'
                            : '캔버스에 추가'}
                    </Button>
                    <Tooltip title="다시 생성">
                      <IconButton
                        size="small"
                        onClick={() => generate(img.prompt, img.style)}
                        disabled={isGenerating || img.uploading}
                        sx={{ bgcolor: 'rgba(0,0,0,0.7)', color: '#e2e8f0', '&:hover': { bgcolor: 'rgba(255,255,255,0.15)' } }}
                      >
                        <RefreshIcon sx={{ fontSize: 15 }} />
                      </IconButton>
                    </Tooltip>
                  </Box>
                )}

                {/* 업로드 오류 배지 */}
                {img.uploadError && (
                  <Box sx={{ position: 'absolute', top: 8, left: 8, bgcolor: 'rgba(239,68,68,0.85)', borderRadius: 0.8, px: 1, py: 0.3 }}>
                    <Typography sx={{ color: '#fff', fontSize: '0.62rem', fontWeight: 600 }}>업로드 실패</Typography>
                  </Box>
                )}

                {/* 저장 완료 배지 */}
                {img.savedUrl && !img.uploading && (
                  <Box sx={{ position: 'absolute', top: 8, left: 8, bgcolor: 'rgba(34,197,94,0.85)', borderRadius: 0.8, px: 1, py: 0.3 }}>
                    <Typography sx={{ color: '#fff', fontSize: '0.62rem', fontWeight: 600 }}>서버 저장됨 ✓</Typography>
                  </Box>
                )}
              </Box>

              {/* 삭제 버튼 + 프롬프트 */}
              <Box sx={{ display: 'flex', alignItems: 'center', mt: 0.5, gap: 0.5, px: 0.3 }}>
                <Typography sx={{ color: 'rgba(255,255,255,0.25)', fontSize: '0.65rem', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {img.prompt}
                </Typography>
                <Tooltip title="삭제">
                  <IconButton size="small" onClick={() => handleRemove(img.id)}
                    sx={{ color: 'rgba(255,255,255,0.2)', p: 0.2, '&:hover': { color: '#ef4444' } }}>
                    <DeleteIcon sx={{ fontSize: 12 }} />
                  </IconButton>
                </Tooltip>
              </Box>
            </Box>
          ))}
        </Box>
      )}
    </Box>
  );
};

export default AIPanel;
