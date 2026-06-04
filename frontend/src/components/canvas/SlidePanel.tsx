import React, { useCallback } from 'react';
import {
  Box, Typography, IconButton, Tooltip, Divider,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import { useMutation } from '@apollo/client';
import { DndContext, closestCenter, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import type { DragEndEvent } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, useSortable, arrayMove } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { CREATE_CARD_SLIDE, DELETE_CARD_SLIDE, REORDER_SLIDES } from '../../graphql/mutations/cardNews';
import { useAppDispatch, useAppSelector } from '../../store';
import { addSlide, removeSlide, setActiveSlide, reorderSlides } from '../../store/slices/editorSlice';
import type { CardSlide } from '../../types';

interface SlideThumbnailProps {
  slide: CardSlide;
  isActive: boolean;
  index: number;
  onSelect: () => void;
  onDelete: () => void;
}

const SlideThumbnail: React.FC<SlideThumbnailProps> = ({ slide, isActive, index, onSelect, onDelete }) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: slide.id });
  const style = { transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.5 : 1 };

  return (
    <Box
      ref={setNodeRef}
      style={style}
      {...attributes}
      sx={{ position: 'relative', '&:hover .slide-actions': { opacity: 1 } }}
    >
      <Box
        onClick={onSelect}
        {...listeners}
        sx={{
          width: '100%',
          aspectRatio: '4/5',
          borderRadius: 1.5,
          border: isActive ? '2px solid #7c3aed' : '2px solid rgba(255,255,255,0.1)',
          overflow: 'hidden',
          cursor: 'pointer',
          position: 'relative',
          transition: 'border 0.15s, transform 0.15s',
          bgcolor: slide.bgColor || '#ffffff',
          backgroundImage: slide.bgGradient
            ? `linear-gradient(${slide.bgGradient.direction}, ${slide.bgGradient.stops.map(s => s.color).join(', ')})`
            : undefined,
          '&:hover': { transform: 'scale(1.02)' },
        }}
      >
        {slide.previewUrl && (
          <Box component="img" src={slide.previewUrl} sx={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        )}
        <Box
          sx={{
            position: 'absolute', bottom: 4, left: 4,
            bgcolor: 'rgba(0,0,0,0.6)', borderRadius: 0.5, px: 0.8, py: 0.2,
          }}
        >
          <Typography sx={{ color: '#fff', fontSize: '0.65rem', fontWeight: 600 }}>{index + 1}</Typography>
        </Box>
      </Box>

      <Box
        className="slide-actions"
        sx={{
          position: 'absolute', top: 4, right: 4,
          display: 'flex', gap: 0.3, opacity: 0, transition: 'opacity 0.15s',
        }}
      >
        <Tooltip title="삭제">
          <IconButton
            size="small"
            onClick={(e) => { e.stopPropagation(); onDelete(); }}
            sx={{ bgcolor: 'rgba(0,0,0,0.7)', color: '#ef4444', p: 0.3, '&:hover': { bgcolor: 'rgba(0,0,0,0.9)' } }}
          >
            <DeleteIcon sx={{ fontSize: 12 }} />
          </IconButton>
        </Tooltip>
      </Box>
    </Box>
  );
};

interface SlidePanelProps {
  cardNewsId: string;
  onSlideSelect?: (slideId: string) => void;
}

const SlidePanel: React.FC<SlidePanelProps> = ({ cardNewsId, onSlideSelect }) => {
  const dispatch = useAppDispatch();
  const { slides, activeSlideId } = useAppSelector((s) => s.editor);

  const [createSlide] = useMutation(CREATE_CARD_SLIDE);
  const [deleteSlide] = useMutation(DELETE_CARD_SLIDE);
  const [reorderMutation] = useMutation(REORDER_SLIDES);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));

  const handleAddSlide = useCallback(async () => {
    const { data } = await createSlide({ variables: { input: { cardNewsId, orderIndex: slides.length } } });
    const slide = data?.createCardSlide?.cardSlide;
    if (slide) dispatch(addSlide(slide));
  }, [createSlide, cardNewsId, slides.length, dispatch]);

  const handleDeleteSlide = useCallback(async (slideId: string) => {
    if (slides.length <= 1) return;
    await deleteSlide({ variables: { id: slideId } });
    dispatch(removeSlide(slideId));
  }, [deleteSlide, slides.length, dispatch]);

  const handleDragEnd = useCallback(async (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIdx = slides.findIndex((s) => s.id === active.id);
    const newIdx = slides.findIndex((s) => s.id === over.id);
    const reordered = arrayMove(slides, oldIdx, newIdx);
    dispatch(reorderSlides(reordered));

    await reorderMutation({ variables: { cardNewsId, slideIds: reordered.map((s) => s.id) } });
  }, [slides, dispatch, reorderMutation, cardNewsId]);

  return (
    <Box
      sx={{
        width: 120,
        bgcolor: '#0a0a14',
        borderRight: '1px solid rgba(255,255,255,0.06)',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
    >
      <Box sx={{ p: 1.5, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Typography sx={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.7rem', fontWeight: 600, letterSpacing: 1 }}>
          슬라이드
        </Typography>
        <Tooltip title="슬라이드 추가">
          <IconButton
            size="small"
            onClick={handleAddSlide}
            sx={{ color: '#a78bfa', p: 0.3, '&:hover': { bgcolor: 'rgba(124,58,237,0.2)' } }}
          >
            <AddIcon sx={{ fontSize: 16 }} />
          </IconButton>
        </Tooltip>
      </Box>
      <Divider sx={{ borderColor: 'rgba(255,255,255,0.06)' }} />

      <Box sx={{ flex: 1, overflowY: 'auto', p: 1, display: 'flex', flexDirection: 'column', gap: 1 }}>
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={slides.map((s) => s.id)} strategy={verticalListSortingStrategy}>
            {slides.map((slide, idx) => (
              <SlideThumbnail
                key={slide.id}
                slide={slide}
                index={idx}
                isActive={slide.id === activeSlideId}
                onSelect={() => onSlideSelect ? onSlideSelect(slide.id) : dispatch(setActiveSlide(slide.id))}
                onDelete={() => handleDeleteSlide(slide.id)}
              />
            ))}
          </SortableContext>
        </DndContext>

        {slides.length === 0 && (
          <Box
            onClick={handleAddSlide}
            sx={{
              width: '100%', aspectRatio: '4/5', borderRadius: 1.5,
              border: '2px dashed rgba(255,255,255,0.15)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer', '&:hover': { borderColor: '#7c3aed' },
            }}
          >
            <AddIcon sx={{ color: 'rgba(255,255,255,0.3)', fontSize: 24 }} />
          </Box>
        )}
      </Box>

      <Box sx={{ p: 1, borderTop: '1px solid rgba(255,255,255,0.06)', textAlign: 'center' }}>
        <Typography sx={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.65rem' }}>
          {slides.length}장
        </Typography>
      </Box>
    </Box>
  );
};

export default SlidePanel;
