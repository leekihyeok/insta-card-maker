import React, { useCallback, useState, useEffect } from 'react';
import { Box, Typography, IconButton, Tooltip, Divider, Checkbox } from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import DeleteIcon from '@mui/icons-material/Delete';
import DragIndicatorIcon from '@mui/icons-material/DragIndicator';
import TextFieldsIcon from '@mui/icons-material/TextFields';
import ImageIcon from '@mui/icons-material/Image';
import CategoryIcon from '@mui/icons-material/Category';
import GradientIcon from '@mui/icons-material/Gradient';
import AlignHorizontalLeftIcon from '@mui/icons-material/AlignHorizontalLeft';
import AlignHorizontalCenterIcon from '@mui/icons-material/AlignHorizontalCenter';
import AlignHorizontalRightIcon from '@mui/icons-material/AlignHorizontalRight';
import AlignVerticalTopIcon from '@mui/icons-material/AlignVerticalTop';
import AlignVerticalCenterIcon from '@mui/icons-material/AlignVerticalCenter';
import AlignVerticalBottomIcon from '@mui/icons-material/AlignVerticalBottom';
import {
  DndContext, closestCenter, PointerSensor, useSensor, useSensors,
} from '@dnd-kit/core';
import type { DragEndEvent } from '@dnd-kit/core';
import {
  SortableContext, verticalListSortingStrategy, useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { IText, FabricImage, type FabricObject, type Canvas } from 'fabric';
import { useAppDispatch, useAppSelector } from '../../store';
import { setSelectedElements } from '../../store/slices/editorSlice';

interface LayerPanelProps {
  canvasApi: any;
}

function getIcon(obj: FabricObject) {
  if ((obj as any).data?.elementType === 'OVERLAY') return <GradientIcon sx={{ fontSize: 13 }} />;
  if (obj instanceof IText) return <TextFieldsIcon sx={{ fontSize: 13 }} />;
  if (obj instanceof FabricImage) return <ImageIcon sx={{ fontSize: 13 }} />;
  return <CategoryIcon sx={{ fontSize: 13 }} />;
}

function getLabel(obj: FabricObject, idx: number) {
  if ((obj as any).data?.elementType === 'OVERLAY') return `오버레이 ${idx + 1}`;
  if (obj instanceof IText) return (obj.text ?? '').slice(0, 12) || `텍스트 ${idx + 1}`;
  if (obj instanceof FabricImage) return `이미지 ${idx + 1}`;
  return `도형 ${idx + 1}`;
}

interface SortableItemProps {
  id: string;
  obj: FabricObject;
  displayIdx: number;
  isChecked: boolean;
  onToggle: () => void;
  onToggleVisible: () => void;
  onRemove: () => void;
}

const SortableItem: React.FC<SortableItemProps> = ({
  id, obj, displayIdx, isChecked, onToggle, onToggleVisible, onRemove,
}) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id });

  return (
    <Box
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.4 : 1 }}
      onClick={onToggle}
      sx={{
        display: 'flex', alignItems: 'center', gap: 0.3,
        p: '3px 4px', borderRadius: 1, mb: 0.4, cursor: 'pointer',
        bgcolor: isChecked ? 'rgba(124,58,237,0.18)' : 'rgba(255,255,255,0.02)',
        border: isChecked ? '1px solid rgba(124,58,237,0.45)' : '1px solid rgba(255,255,255,0.06)',
        '&:hover': { bgcolor: isChecked ? 'rgba(124,58,237,0.22)' : 'rgba(255,255,255,0.05)' },
        zIndex: isDragging ? 999 : undefined,
      }}
    >
      {/* 체크박스 */}
      <Checkbox
        size="small"
        checked={isChecked}
        onClick={(e) => e.stopPropagation()}
        onChange={onToggle}
        sx={{
          p: 0.2, flexShrink: 0,
          '& .MuiSvgIcon-root': { fontSize: 13, color: isChecked ? '#a78bfa' : 'rgba(255,255,255,0.25)' },
        }}
      />

      {/* drag handle */}
      <Box
        {...attributes}
        {...listeners}
        onClick={(e) => e.stopPropagation()}
        sx={{ color: 'rgba(255,255,255,0.2)', display: 'flex', cursor: 'grab', '&:active': { cursor: 'grabbing' }, flexShrink: 0 }}
      >
        <DragIndicatorIcon sx={{ fontSize: 13 }} />
      </Box>

      <Box sx={{ color: 'rgba(255,255,255,0.4)', display: 'flex', flexShrink: 0 }}>
        {getIcon(obj)}
      </Box>

      <Typography sx={{
        color: '#e2e8f0', fontSize: '0.7rem', flex: 1,
        overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
      }}>
        {getLabel(obj, displayIdx)}
      </Typography>

      <Tooltip title={obj.visible ? '숨기기' : '표시'}>
        <IconButton size="small" onClick={(e) => { e.stopPropagation(); onToggleVisible(); }}
          sx={{ color: obj.visible ? 'rgba(255,255,255,0.3)' : 'rgba(255,255,255,0.1)', p: 0.2, '&:hover': { color: '#a78bfa' } }}>
          {obj.visible
            ? <VisibilityIcon sx={{ fontSize: 11 }} />
            : <VisibilityOffIcon sx={{ fontSize: 11 }} />}
        </IconButton>
      </Tooltip>

      <Tooltip title="삭제">
        <IconButton size="small" onClick={(e) => { e.stopPropagation(); onRemove(); }}
          sx={{ color: 'rgba(255,255,255,0.3)', p: 0.2, '&:hover': { color: '#ef4444' } }}>
          <DeleteIcon sx={{ fontSize: 11 }} />
        </IconButton>
      </Tooltip>
    </Box>
  );
};

const LayerPanel: React.FC<LayerPanelProps> = ({ canvasApi }) => {
  const dispatch = useAppDispatch();
  const { selectedElementIds } = useAppSelector((s) => s.editor);
  const [tick, setTick] = useState(0);
  // 현재 캔버스에서 선택된 FabricObject 목록 (체크박스 표시용)
  const [checkedObjs, setCheckedObjs] = useState<FabricObject[]>([]);

  const getCanvas = useCallback((): Canvas | null => canvasApi?.getCanvas?.() ?? null, [canvasApi]);
  const refresh = useCallback(() => setTick((t) => t + 1), []);

  // 캔버스 선택이 바뀔 때마다 체크 상태 동기화
  useEffect(() => {
    const canvas = getCanvas();
    if (!canvas) { setCheckedObjs([]); return; }
    setCheckedObjs(canvas.getActiveObjects());
  }, [selectedElementIds, tick, getCanvas]);

  const getObjects = useCallback((): FabricObject[] => {
    const canvas = getCanvas();
    if (!canvas) return [];
    return [...canvas.getObjects()].reverse();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [getCanvas, tick]);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }));

  // 체크박스 토글 (멀티 선택)
  const toggleSelect = useCallback((obj: FabricObject) => {
    const canvas = getCanvas();
    if (!canvas) return;

    const isChecked = checkedObjs.includes(obj);
    const newObjs = isChecked
      ? checkedObjs.filter((o) => o !== obj)
      : [...checkedObjs, obj];

    canvasApi?.setActiveObjects?.(newObjs);

    const ids = newObjs.map((o, i) => (o as any).data?.elementId ?? `__obj_${i}`);
    dispatch(setSelectedElements(ids));
  }, [checkedObjs, canvasApi, getCanvas, dispatch]);

  const handleDragEnd = useCallback((event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const canvas = getCanvas();
    if (!canvas) return;

    const objs = getObjects();
    const fromVisual = objs.findIndex((_, i) => String(i) === String(active.id));
    const toVisual   = objs.findIndex((_, i) => String(i) === String(over.id));
    if (fromVisual === -1 || toVisual === -1) return;

    const total = objs.length;
    const fromCanvas = total - 1 - fromVisual;
    const toCanvas   = total - 1 - toVisual;
    canvasApi?.reorderObjects?.(fromCanvas, toCanvas);
    refresh();
  }, [getCanvas, getObjects, canvasApi, refresh]);

  const toggleVisibility = useCallback((obj: FabricObject) => {
    const canvas = getCanvas();
    if (!canvas) return;
    obj.set('visible', !obj.visible);
    canvas.renderAll();
    refresh();
  }, [getCanvas, refresh]);

  const removeObject = useCallback((obj: FabricObject) => {
    const canvas = getCanvas();
    if (!canvas) return;
    canvas.remove(obj);
    canvas.renderAll();
    refresh();
  }, [getCanvas, refresh]);

  const objects = getObjects();
  const checkedCount = checkedObjs.length;

  const ALIGN_BTNS = [
    { type: 'left'    as const, icon: <AlignHorizontalLeftIcon sx={{ fontSize: 15 }} />,   tip: '왼쪽 정렬' },
    { type: 'hcenter' as const, icon: <AlignHorizontalCenterIcon sx={{ fontSize: 15 }} />, tip: '가운데 정렬 (좌우)' },
    { type: 'right'   as const, icon: <AlignHorizontalRightIcon sx={{ fontSize: 15 }} />,  tip: '오른쪽 정렬' },
    { type: 'top'     as const, icon: <AlignVerticalTopIcon sx={{ fontSize: 15 }} />,      tip: '위쪽 정렬' },
    { type: 'vcenter' as const, icon: <AlignVerticalCenterIcon sx={{ fontSize: 15 }} />,   tip: '가운데 정렬 (상하)' },
    { type: 'bottom'  as const, icon: <AlignVerticalBottomIcon sx={{ fontSize: 15 }} />,   tip: '아래쪽 정렬' },
  ];

  const btnSx = {
    color: 'rgba(255,255,255,0.45)', p: 0.6, borderRadius: 1,
    '&:hover': { color: '#a78bfa', bgcolor: 'rgba(124,58,237,0.15)' },
    '&:disabled': { color: 'rgba(255,255,255,0.15)' },
  };

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* 헤더 */}
      <Box sx={{ px: 2, pt: 2, pb: 1, borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Typography sx={{ color: '#e2e8f0', fontWeight: 700, fontSize: '0.85rem' }}>레이어</Typography>
        <Typography sx={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.7rem' }}>
          {checkedCount > 0 ? `${checkedCount}개 선택` : `${objects.length}개`}
        </Typography>
      </Box>

      {/* 정렬 버튼 */}
      <Box sx={{ px: 1.5, py: 1, borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <Typography sx={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.6rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1, mb: 0.8 }}>
          정렬 {checkedCount > 1 && <Box component="span" sx={{ color: '#a78bfa' }}>({checkedCount}개)</Box>}
        </Typography>
        <Box sx={{ display: 'flex', gap: 0.3, flexWrap: 'wrap' }}>
          {ALIGN_BTNS.map(({ type, icon, tip }) => (
            <Tooltip key={type} title={checkedCount === 0 ? '요소를 선택하세요' : tip} placement="bottom" arrow>
              <span>
                <IconButton
                  size="small"
                  sx={btnSx}
                  disabled={checkedCount === 0}
                  onClick={() => canvasApi?.alignActive?.(type)}
                >
                  {icon}
                </IconButton>
              </span>
            </Tooltip>
          ))}
        </Box>
        <Divider sx={{ mt: 1, borderColor: 'rgba(255,255,255,0.04)' }} />
      </Box>

      {/* 레이어 목록 */}
      <Box sx={{ flex: 1, overflowY: 'auto', p: 1 }}>
        {objects.length === 0 && (
          <Typography sx={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.75rem', textAlign: 'center', py: 3 }}>
            요소를 추가하세요
          </Typography>
        )}

        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={objects.map((_, i) => String(i))} strategy={verticalListSortingStrategy}>
            {objects.map((obj, idx) => (
              <SortableItem
                key={String(idx)}
                id={String(idx)}
                obj={obj}
                displayIdx={idx}
                isChecked={checkedObjs.includes(obj)}
                onToggle={() => toggleSelect(obj)}
                onToggleVisible={() => toggleVisibility(obj)}
                onRemove={() => removeObject(obj)}
              />
            ))}
          </SortableContext>
        </DndContext>
      </Box>
    </Box>
  );
};

export default LayerPanel;
