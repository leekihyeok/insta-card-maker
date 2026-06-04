import React, { useState } from 'react';
import {
  Box, Typography, Card, CardContent, CardMedia, CardActions,
  Button, IconButton, Chip, TextField, InputAdornment,
  Menu, MenuItem, CircularProgress,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import InsertPhotoIcon from '@mui/icons-material/InsertPhoto';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@apollo/client';
import { GET_CARD_NEWS_LIST } from '../../graphql/queries/cardNews';
import { CREATE_CARD_NEWS, DELETE_CARD_NEWS, DUPLICATE_CARD_NEWS } from '../../graphql/mutations/cardNews';
import type { CardNews, CardNewsStatus } from '../../types';
import { formatDistance } from 'date-fns';
import { ko } from 'date-fns/locale';

const STATUS_LABEL: Record<CardNewsStatus, { label: string; color: string }> = {
  DRAFT: { label: '초안', color: '#fbbf24' },
  PUBLISHED: { label: '공개', color: '#22c55e' },
  ARCHIVED: { label: '보관', color: 'rgba(255,255,255,0.3)' },
};

const CardNewsCard: React.FC<{
  cardNews: CardNews;
  onEdit: () => void;
  onDelete: () => void;
  onDuplicate: () => void;
}> = ({ cardNews, onEdit, onDelete, onDuplicate }) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const status = STATUS_LABEL[cardNews.status];

  return (
    <Card
      sx={{
        bgcolor: '#1a1a2e',
        border: '1px solid rgba(255,255,255,0.08)',
        borderRadius: 2,
        cursor: 'pointer',
        transition: 'all 0.2s',
        '&:hover': { border: '1px solid rgba(124,58,237,0.4)', transform: 'translateY(-2px)', boxShadow: '0 8px 32px rgba(0,0,0,0.4)' },
      }}
      onClick={onEdit}
    >
      <Box sx={{ position: 'relative', paddingTop: '125%', bgcolor: '#0f0f1a', overflow: 'hidden' }}>
        {cardNews.thumbnailUrl ? (
          <CardMedia component="img" image={cardNews.thumbnailUrl} sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
        ) : (
          <Box sx={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <InsertPhotoIcon sx={{ color: 'rgba(255,255,255,0.1)', fontSize: 48 }} />
          </Box>
        )}
        <Box sx={{ position: 'absolute', top: 8, right: 8 }}>
          <Chip
            label={status.label}
            size="small"
            sx={{ bgcolor: 'rgba(0,0,0,0.7)', color: status.color, fontSize: '0.65rem', height: 20, fontWeight: 700 }}
          />
        </Box>
      </Box>

      <CardContent sx={{ pb: 1 }}>
        <Typography sx={{ color: '#e2e8f0', fontWeight: 600, fontSize: '0.9rem', mb: 0.5, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {cardNews.title || '제목 없음'}
        </Typography>
        <Typography sx={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.75rem' }}>
          {formatDistance(new Date(cardNews.updatedAt), new Date(), { addSuffix: true, locale: ko })}
        </Typography>
        {cardNews.slides && (
          <Typography sx={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.7rem', mt: 0.5 }}>
            {cardNews.slides.length}장
          </Typography>
        )}
      </CardContent>

      <CardActions sx={{ p: 1, pt: 0 }}>
        <Button size="small" startIcon={<EditIcon sx={{ fontSize: 14 }} />}
          onClick={(e) => { e.stopPropagation(); onEdit(); }}
          sx={{ color: '#a78bfa', fontSize: '0.75rem', '&:hover': { bgcolor: 'rgba(124,58,237,0.1)' } }}>
          편집
        </Button>
        <Box sx={{ flex: 1 }} />
        <IconButton size="small" onClick={(e) => { e.stopPropagation(); setAnchorEl(e.currentTarget); }}
          sx={{ color: 'rgba(255,255,255,0.3)', '&:hover': { color: '#e2e8f0' } }}>
          <MoreVertIcon fontSize="small" />
        </IconButton>
        <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)}
          slotProps={{ paper: { sx: { bgcolor: '#1e1e30', border: '1px solid rgba(255,255,255,0.1)' } } }}>
          <MenuItem onClick={(e) => { e.stopPropagation(); onDuplicate(); setAnchorEl(null); }}
            sx={{ color: '#e2e8f0', fontSize: '0.85rem', gap: 1 }}>
            <ContentCopyIcon fontSize="small" /> 복제
          </MenuItem>
          <MenuItem onClick={(e) => { e.stopPropagation(); onDelete(); setAnchorEl(null); }}
            sx={{ color: '#ef4444', fontSize: '0.85rem', gap: 1 }}>
            <DeleteIcon fontSize="small" /> 삭제
          </MenuItem>
        </Menu>
      </CardActions>
    </Card>
  );
};

const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');

  const { data, loading, refetch } = useQuery(GET_CARD_NEWS_LIST, {
    variables: { input: { page: 1, limit: 50 } },
    fetchPolicy: 'cache-and-network',
  });

  const [createCardNews, { loading: creating }] = useMutation(CREATE_CARD_NEWS);
  const [deleteCardNews] = useMutation(DELETE_CARD_NEWS);
  const [duplicateCardNews] = useMutation(DUPLICATE_CARD_NEWS);

  const cardNewsList: CardNews[] = data?.getCardNewsList?.cardNewsList ?? [];
  const filtered = cardNewsList.filter((cn) =>
    !search || (cn.title ?? '').toLowerCase().includes(search.toLowerCase()),
  );

  const handleCreate = async () => {
    const { data } = await createCardNews({ variables: { input: { title: '새 카드뉴스' } } });
    const id = data?.createCardNews?.cardNews?.id;
    if (id) navigate(`/editor/${id}`);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('삭제하시겠습니까?')) return;
    await deleteCardNews({ variables: { input: { id } } });
    refetch();
  };

  const handleDuplicate = async (id: string) => {
    const { data } = await duplicateCardNews({ variables: { id } });
    const newId = data?.duplicateCardNews?.cardNews?.id;
    if (newId) refetch();
  };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#0a0a14' }}>
      {/* 헤더 */}
      <Box sx={{ px: 4, py: 3, borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', gap: 2 }}>
        <Box>
          <Typography variant="h5" sx={{ color: '#e2e8f0', fontWeight: 800, letterSpacing: '-0.5px' }}>
            인스타 카드메이커
          </Typography>
          <Typography sx={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.8rem' }}>
            {cardNewsList.length}개의 프로젝트
          </Typography>
        </Box>
        <Box sx={{ flex: 1 }} />
        <TextField
          size="small"
          placeholder="검색..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          slotProps={{ input: { startAdornment: <InputAdornment position="start"><SearchIcon sx={{ color: 'rgba(255,255,255,0.3)', fontSize: 18 }} /></InputAdornment> } }}
          sx={{
            width: 240,
            '& .MuiOutlinedInput-root': {
              color: '#e2e8f0',
              '& fieldset': { borderColor: 'rgba(255,255,255,0.1)' },
              '&:hover fieldset': { borderColor: '#7c3aed' },
              '&.Mui-focused fieldset': { borderColor: '#7c3aed' },
            },
          }}
        />
        <Button
          variant="contained"
          startIcon={creating ? <CircularProgress size={14} sx={{ color: '#fff' }} /> : <AddIcon />}
          onClick={handleCreate}
          disabled={creating}
          sx={{ background: 'linear-gradient(135deg, #7c3aed, #db2777)', fontWeight: 700, px: 3, '&:hover': { background: 'linear-gradient(135deg, #6d28d9, #be185d)' } }}
        >
          새 프로젝트
        </Button>
      </Box>

      {/* 콘텐츠 */}
      <Box sx={{ p: 4 }}>
        {loading && filtered.length === 0 ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <CircularProgress sx={{ color: '#7c3aed' }} />
          </Box>
        ) : filtered.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 12 }}>
            <InsertPhotoIcon sx={{ fontSize: 64, color: 'rgba(255,255,255,0.1)', mb: 2 }} />
            <Typography sx={{ color: 'rgba(255,255,255,0.4)', mb: 3 }}>
              {search ? '검색 결과가 없습니다.' : '첫 번째 카드뉴스를 만들어보세요!'}
            </Typography>
            {!search && (
              <Button variant="contained" startIcon={<AddIcon />} onClick={handleCreate}
                sx={{ background: 'linear-gradient(135deg, #7c3aed, #db2777)', fontWeight: 700 }}>
                시작하기
              </Button>
            )}
          </Box>
        ) : (
          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 3 }}>
            {filtered.map((cn) => (
              <Box key={cn.id}>
                <CardNewsCard
                  cardNews={cn}
                  onEdit={() => navigate(`/editor/${cn.id}`)}
                  onDelete={() => handleDelete(cn.id)}
                  onDuplicate={() => handleDuplicate(cn.id)}
                />
              </Box>
            ))}
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default DashboardPage;
