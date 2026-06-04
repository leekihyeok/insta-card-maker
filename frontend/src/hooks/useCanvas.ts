import { useEffect, useRef, useCallback, useState } from 'react';
import {
  Canvas, IText, FabricImage, Rect, Circle, Gradient, Textbox, Shadow, ActiveSelection,
  type FabricObject,
} from 'fabric';
import { useAppDispatch, useAppSelector } from '../store';
import { pushHistory, setSelectedElements, setDirty, undo, redo, setCroppingMode } from '../store/slices/editorSlice';
import { ElementType } from '../types';

const CANVAS_WIDTH = 1080;
const CANVAS_HEIGHT = 1350;

function hexToRgb(color: string) {
  const hex = color.replace('#', '').padEnd(6, '0');
  return {
    r: parseInt(hex.slice(0, 2), 16),
    g: parseInt(hex.slice(2, 4), 16),
    b: parseInt(hex.slice(4, 6), 16),
  };
}

export type OverlayType = 'linear' | 'radial-in' | 'radial-out' | 'solid';

export interface OverlayConfig {
  type: OverlayType;
  color: string;
  opacity: number;
  angle: number;
  coverage: number;
}

function buildLinearFill(color: string, opacity: number, angle: number, coverage: number) {
  const { r, g, b } = hexToRgb(color);
  const rad = (angle * Math.PI) / 180;
  const x1 = CANVAS_WIDTH / 2 - Math.cos(rad) * CANVAS_WIDTH / 2;
  const y1 = CANVAS_HEIGHT / 2 - Math.sin(rad) * CANVAS_HEIGHT / 2;
  const fx2 = CANVAS_WIDTH / 2 + Math.cos(rad) * CANVAS_WIDTH / 2;
  const fy2 = CANVAS_HEIGHT / 2 + Math.sin(rad) * CANVAS_HEIGHT / 2;
  const c = Math.min(Math.max(coverage, 0.01), 1);
  return new Gradient({
    type: 'linear',
    gradientUnits: 'pixels',
    coords: { x1, y1, x2: x1 + (fx2 - x1) * c, y2: y1 + (fy2 - y1) * c },
    colorStops: [
      { offset: 0, color: `rgba(${r},${g},${b},${opacity})` },
      { offset: 1, color: `rgba(${r},${g},${b},0)` },
    ],
  });
}

function buildRadialFill(color: string, opacity: number, coverage: number, outward: boolean) {
  const { r, g, b } = hexToRgb(color);
  const cx = CANVAS_WIDTH / 2;
  const cy = CANVAS_HEIGHT / 2;
  const maxR = Math.sqrt(cx * cx + cy * cy) * Math.min(Math.max(coverage, 0.01), 1.5);
  return new Gradient({
    type: 'radial',
    gradientUnits: 'pixels',
    coords: { x1: cx, y1: cy, r1: 0, x2: cx, y2: cy, r2: maxR } as any,
    colorStops: outward
      ? [{ offset: 0, color: `rgba(${r},${g},${b},0)` }, { offset: 1, color: `rgba(${r},${g},${b},${opacity})` }]
      : [{ offset: 0, color: `rgba(${r},${g},${b},${opacity})` }, { offset: 1, color: `rgba(${r},${g},${b},0)` }],
  });
}

function buildOverlayFill(cfg: OverlayConfig) {
  const { r, g, b } = hexToRgb(cfg.color);
  switch (cfg.type) {
    case 'solid':      return `rgba(${r},${g},${b},${cfg.opacity})`;
    case 'linear':     return buildLinearFill(cfg.color, cfg.opacity, cfg.angle, cfg.coverage);
    case 'radial-in':  return buildRadialFill(cfg.color, cfg.opacity, cfg.coverage, false);
    case 'radial-out': return buildRadialFill(cfg.color, cfg.opacity, cfg.coverage, true);
  }
}

export const useCanvas = (canvasRef: React.RefObject<HTMLCanvasElement | null>) => {
  const dispatch = useAppDispatch();
  const { canvasScale, history, historyIndex } = useAppSelector((s) => s.editor);
  const fabricRef = useRef<Canvas | null>(null);
  const isLoadingJsonRef = useRef(false);
  const [isReady, setIsReady] = useState(false);

  const historyRef = useRef(history);
  const historyIndexRef = useRef(historyIndex);
  useEffect(() => { historyRef.current = history; }, [history]);
  useEffect(() => { historyIndexRef.current = historyIndex; }, [historyIndex]);

  const getCanvas = useCallback(() => fabricRef.current, []);

  const snapLinesRef  = useRef<Array<{ type: 'h' | 'v'; pos: number }>>([]);
  const clipboardRef  = useRef<FabricObject[]>([]);
  const pasteOffsetRef = useRef(0);

  type CropRect = { x: number; y: number; w: number; h: number };
  const cropStateRef = useRef<{
    active: boolean;
    image: FabricImage | null;
    nat: CropRect;   // natural image bounds in virtual canvas coords
    crop: CropRect;  // current crop window in virtual canvas coords
    drag: { handle: number; sx: number; sy: number; sc: CropRect; initNat: CropRect } | null;
  }>({ active: false, image: null, nat: { x:0,y:0,w:0,h:0 }, crop: { x:0,y:0,w:0,h:0 }, drag: null });

  const exitCropModeRef = useRef<(apply: boolean) => void>(() => {});

  useEffect(() => {
    if (!canvasRef.current) return;
    if (fabricRef.current) fabricRef.current.dispose();

    const canvas = new Canvas(canvasRef.current, {
      width: CANVAS_WIDTH * canvasScale,
      height: CANVAS_HEIGHT * canvasScale,
      backgroundColor: '#ffffff',
      selection: true,
      preserveObjectStacking: true,
    });

    canvas.setZoom(canvasScale);

    const getIds = (objs: FabricObject[]) =>
      objs.length > 0
        ? objs.map((o, i) => (o as any).data?.elementId ?? `__obj_${i}`)
        : [];

    canvas.on('selection:created', (e) => {
      dispatch(setSelectedElements(getIds((e as any).selected ?? [])));
    });
    canvas.on('selection:updated', (e) => {
      dispatch(setSelectedElements(getIds((e as any).selected ?? [])));
    });
    canvas.on('selection:cleared', () => dispatch(setSelectedElements([])));
    canvas.on('object:modified', () => saveHistoryFn(canvas));
    canvas.on('object:added', () => { if (!isLoadingJsonRef.current) dispatch(setDirty(true)); });

    const SNAP_T = 8;

    const getBBox = (obj: FabricObject) => {
      const c = (obj as any).aCoords as Record<string, { x: number; y: number }>;
      const xs = [c.tl.x, c.tr.x, c.br.x, c.bl.x];
      const ys = [c.tl.y, c.tr.y, c.br.y, c.bl.y];
      const l = Math.min(...xs), r = Math.max(...xs);
      const t = Math.min(...ys), b = Math.max(...ys);
      return { l, r, t, b, cx: (l + r) / 2, cy: (t + b) / 2 };
    };

    const computeSnap = (target: FabricObject) => {
      target.setCoords();
      const { l, r, t, b, cx, cy } = getBBox(target);
      const vX: number[] = [0, CANVAS_WIDTH / 2, CANVAS_WIDTH];
      const hY: number[] = [0, CANVAS_HEIGHT / 2, CANVAS_HEIGHT];
      canvas.getObjects().forEach((obj) => {
        if (obj === target || !obj.visible) return;
        obj.setCoords();
        const bb = getBBox(obj);
        vX.push(bb.l, bb.cx, bb.r);
        hY.push(bb.t, bb.cy, bb.b);
      });

      const lines: typeof snapLinesRef.current = [];
      let dx = 0, dy = 0;

      let bestX = SNAP_T + 1, bestXPos = 0, bestXDelta = 0;
      for (const sx of vX) {
        ([[ Math.abs(l - sx), sx - l ], [ Math.abs(cx - sx), sx - cx ], [ Math.abs(r - sx), sx - r ]] as [number, number][])
          .forEach(([dist, delta]) => {
            if (dist < bestX) { bestX = dist; bestXPos = sx; bestXDelta = delta; }
          });
      }
      if (bestX <= SNAP_T) { dx = bestXDelta; lines.push({ type: 'v', pos: bestXPos }); }

      let bestY = SNAP_T + 1, bestYPos = 0, bestYDelta = 0;
      for (const sy of hY) {
        ([[ Math.abs(t - sy), sy - t ], [ Math.abs(cy - sy), sy - cy ], [ Math.abs(b - sy), sy - b ]] as [number, number][])
          .forEach(([dist, delta]) => {
            if (dist < bestY) { bestY = dist; bestYPos = sy; bestYDelta = delta; }
          });
      }
      if (bestY <= SNAP_T) { dy = bestYDelta; lines.push({ type: 'h', pos: bestYPos }); }

      if (dx !== 0 || dy !== 0) {
        target.set({ left: (target.left ?? 0) + dx, top: (target.top ?? 0) + dy });
        target.setCoords();
      }
      snapLinesRef.current = lines;
    };

    canvas.on('object:moving', ({ target }) => { if (target) computeSnap(target); });

    canvas.on('mouse:up', () => {
      if (snapLinesRef.current.length > 0) {
        snapLinesRef.current = [];
        canvas.requestRenderAll();
      }
      const cs = cropStateRef.current;
      if (cs.active && cs.drag) {
        cropStateRef.current = { ...cs, drag: null };
      }
    });

    canvas.on('after:render', () => {
      const ctx = (canvas as any).contextContainer as CanvasRenderingContext2D;
      if (!ctx) return;
      const zoom = canvas.getZoom();

      // Snap lines
      if (snapLinesRef.current.length > 0) {
        ctx.save();
        ctx.strokeStyle = '#ff3b96';
        ctx.lineWidth = 1;
        ctx.setLineDash([5, 3]);
        snapLinesRef.current.forEach(({ type, pos }) => {
          const sp = pos * zoom;
          ctx.beginPath();
          if (type === 'v') { ctx.moveTo(sp, 0); ctx.lineTo(sp, canvas.height ?? CANVAS_HEIGHT); }
          else              { ctx.moveTo(0, sp); ctx.lineTo(canvas.width ?? CANVAS_WIDTH, sp); }
          ctx.stroke();
        });
        ctx.restore();
      }

      // Crop overlay
      const cs = cropStateRef.current;
      if (!cs.active) return;
      const { crop: cr } = cs;
      const cx = cr.x * zoom, cy = cr.y * zoom;
      const cw = cr.w * zoom, ch = cr.h * zoom;
      const cW = canvas.width ?? CANVAS_WIDTH;
      const cH = canvas.height ?? CANVAS_HEIGHT;

      ctx.save();

      // Dim outside
      ctx.fillStyle = 'rgba(0,0,0,0.55)';
      ctx.beginPath();
      ctx.rect(0, 0, cW, cH);
      ctx.rect(cx, cy, cw, ch);
      ctx.fill('evenodd');

      // Border
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([]);
      ctx.strokeRect(cx, cy, cw, ch);

      // Rule-of-thirds grid
      ctx.strokeStyle = 'rgba(255,255,255,0.35)';
      ctx.lineWidth = 0.75;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      for (let i = 1; i < 3; i++) {
        ctx.moveTo(cx + cw * i / 3, cy);
        ctx.lineTo(cx + cw * i / 3, cy + ch);
        ctx.moveTo(cx, cy + ch * i / 3);
        ctx.lineTo(cx + cw, cy + ch * i / 3);
      }
      ctx.stroke();
      ctx.setLineDash([]);

      // Handles: 0=TL 1=TC 2=TR 3=MR 4=BR 5=BC 6=BL 7=ML
      const HPTS: [number, number][] = [
        [0,0],[0.5,0],[1,0],[1,0.5],[1,1],[0.5,1],[0,1],[0,0.5],
      ];
      const HS = 8;
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = 'rgba(0,0,0,0.5)';
      ctx.lineWidth = 1;
      HPTS.forEach(([fx, fy]) => {
        const hx = cx + fx * cw;
        const hy = cy + fy * ch;
        ctx.fillRect(hx - HS / 2, hy - HS / 2, HS, HS);
        ctx.strokeRect(hx - HS / 2, hy - HS / 2, HS, HS);
      });

      ctx.restore();
    });

    // Crop handle hit-test helpers
    const CROP_HPTS: [number, number][] = [
      [0,0],[0.5,0],[1,0],[1,0.5],[1,1],[0.5,1],[0,1],[0,0.5],
    ];
    const CROP_CURSORS = ['nw-resize','n-resize','ne-resize','e-resize','se-resize','s-resize','sw-resize','w-resize','move'];

    const findCropHandle = (vx: number, vy: number): number => {
      const { crop: cr } = cropStateRef.current;
      const zoom = canvas.getZoom();
      const hitR = 10 / zoom; // hit radius in virtual coords
      for (let i = 0; i < CROP_HPTS.length; i++) {
        const [fx, fy] = CROP_HPTS[i];
        const hx = cr.x + fx * cr.w;
        const hy = cr.y + fy * cr.h;
        if (Math.abs(vx - hx) <= hitR && Math.abs(vy - hy) <= hitR) return i;
      }
      if (vx >= cr.x && vx <= cr.x + cr.w && vy >= cr.y && vy <= cr.y + cr.h) return 8;
      return -1;
    };

    canvas.on('mouse:down', (e: any) => {
      const cs = cropStateRef.current;
      if (cs.active) {
        const pt = e.scenePoint ?? { x: 0, y: 0 };
        const handle = findCropHandle(pt.x, pt.y);
        cropStateRef.current = { ...cs, drag: handle >= 0 ? { handle, sx: pt.x, sy: pt.y, sc: { ...cs.crop }, initNat: { ...cs.nat } } : null };
        canvas.requestRenderAll();
        return;
      }
      if (!e.target) {
        const active = canvas.getActiveObject() as any;
        if (active?.isEditing) active.exitEditing();
        canvas.discardActiveObject();
        canvas.renderAll();
        dispatch(setSelectedElements([]));
      }
    });

    canvas.on('mouse:move', (e: any) => {
      const cs = cropStateRef.current;
      if (!cs.active) return;
      const pt = e.scenePoint ?? { x: 0, y: 0 };
      if (!cs.drag) {
        const h = findCropHandle(pt.x, pt.y);
        canvas.setCursor(h >= 0 ? CROP_CURSORS[h] : 'default');
        return;
      }
      const { handle, sx, sy, sc, initNat } = cs.drag;
      const dx = pt.x - sx, dy = pt.y - sy;
      const { nat, crop } = cs;
      const MIN = 20; // minimum crop size in virtual px
      let { x, y, w, h } = sc;

      if (handle === 8) {
        // Pan the image under the fixed crop window (crop window stays, image moves)
        const newNatX = Math.max(crop.x + crop.w - initNat.w, Math.min(crop.x, initNat.x + dx));
        const newNatY = Math.max(crop.y + crop.h - initNat.h, Math.min(crop.y, initNat.y + dy));
        if (cs.image) {
          // Image displayed left = nat.x + originalCropX * scaleX (origin-agnostic via setXY)
          const origCropX = (cs.image as any).cropX ?? 0;
          const origCropY = (cs.image as any).cropY ?? 0;
          const newDispL = newNatX + origCropX * (cs.image.scaleX ?? 1);
          const newDispT = newNatY + origCropY * (cs.image.scaleY ?? 1);
          (cs.image as any).setXY({ x: newDispL, y: newDispT }, 'left', 'top');
          cs.image.setCoords();
        }
        cropStateRef.current = { ...cs, nat: { ...initNat, x: newNatX, y: newNatY } };
        canvas.requestRenderAll();
        return;
      } else {
        const moveL = [0, 6, 7].includes(handle);
        const moveR = [2, 3, 4].includes(handle);
        const moveT = [0, 1, 2].includes(handle);
        const moveB = [4, 5, 6].includes(handle);
        if (moveL) {
          const nx = Math.max(nat.x, Math.min(sc.x + sc.w - MIN, sc.x + dx));
          w = sc.w + (sc.x - nx); x = nx;
        }
        if (moveR) w = Math.max(MIN, Math.min(nat.x + nat.w - x, sc.w + dx));
        if (moveT) {
          const ny = Math.max(nat.y, Math.min(sc.y + sc.h - MIN, sc.y + dy));
          h = sc.h + (sc.y - ny); y = ny;
        }
        if (moveB) h = Math.max(MIN, Math.min(nat.y + nat.h - y, sc.h + dy));
      }
      cropStateRef.current = { ...cs, crop: { x, y, w, h } };
      canvas.requestRenderAll();
    });

    const restoreFromHistory = (idx: number) => {
      const entry = historyRef.current[idx];
      if (!entry?.canvasJson) return;
      isLoadingJsonRef.current = true;
      canvas.discardActiveObject();
      canvas.loadFromJSON(entry.canvasJson).then(() => {
        canvas.renderAll();
        isLoadingJsonRef.current = false;
        dispatch(setSelectedElements([]));
      });
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (cropStateRef.current.active) {
        if (e.key === 'Escape') { e.preventDefault(); exitCropModeRef.current(false); return; }
        if (e.key === 'Enter')  { e.preventDefault(); exitCropModeRef.current(true);  return; }
        return; // block all other keys in crop mode
      }
      const active = canvas.getActiveObject() as any;
      const isEditing = active instanceof IText && active.isEditing;

      if ((e.ctrlKey || e.metaKey) && e.key === 'c') {
        if (isEditing) return;
        const objs = canvas.getActiveObjects();
        if (objs.length === 0) return;
        e.preventDefault();
        void Promise.all(objs.map((obj) => obj.clone())).then((clones) => {
          clipboardRef.current = clones;
          pasteOffsetRef.current = 0;
        });
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key === 'v') {
        if (isEditing) return;
        if (clipboardRef.current.length === 0) return;
        e.preventDefault();
        pasteOffsetRef.current += 20;
        const offset = pasteOffsetRef.current;
        const originals = clipboardRef.current;
        void Promise.all(originals.map((obj) => obj.clone())).then((pastes) => {
          pastes.forEach((obj, i) => {
            obj.set({
              left: (originals[i].left ?? 0) + offset,
              top:  (originals[i].top  ?? 0) + offset,
            });
            (obj as any).data = {
              ...(originals[i] as any).data,
              elementId: `el_${Date.now()}_${i}`,
            };
            canvas.add(obj);
          });
          canvas.discardActiveObject();
          if (pastes.length === 1) {
            canvas.setActiveObject(pastes[0]);
          } else {
            canvas.setActiveObject(new ActiveSelection(pastes));
          }
          canvas.renderAll();
          saveHistoryFn(canvas);
        });
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
        if (isEditing) return;
        e.preventDefault();
        const idx = historyIndexRef.current;
        if (idx > 0) {
          restoreFromHistory(idx - 1);
          dispatch(undo());
        }
        return;
      }

      if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || (e.key === 'z' && e.shiftKey))) {
        if (isEditing) return;
        e.preventDefault();
        const idx = historyIndexRef.current;
        if (idx < historyRef.current.length - 1) {
          restoreFromHistory(idx + 1);
          dispatch(redo());
        }
        return;
      }

      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (active && !isEditing) {
          canvas.remove(active);
          canvas.renderAll();
          saveHistoryFn(canvas);
        }
        return;
      }

      if (active && ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
        if (isEditing) return;
        e.preventDefault();
        const step = e.shiftKey ? 10 : 1;
        if (e.key === 'ArrowLeft')  active.set({ left: (active.left ?? 0) - step });
        if (e.key === 'ArrowRight') active.set({ left: (active.left ?? 0) + step });
        if (e.key === 'ArrowUp')    active.set({ top: (active.top ?? 0) - step });
        if (e.key === 'ArrowDown')  active.set({ top: (active.top ?? 0) + step });
        active.setCoords();
        canvas.renderAll();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    fabricRef.current = canvas;
    setIsReady(true);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      canvas.dispose();
      fabricRef.current = null;
    };
  }, []);

  useEffect(() => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    canvas.setZoom(canvasScale);
    canvas.setDimensions({ width: CANVAS_WIDTH * canvasScale, height: CANVAS_HEIGHT * canvasScale });
    canvas.renderAll();
  }, [canvasScale]);

  const toJsonWithData = (canvas: Canvas): string => {
    const raw = canvas.toJSON() as any;
    const objs = canvas.getObjects();
    if (Array.isArray(raw.objects)) {
      raw.objects = raw.objects.map((s: any, i: number) => ({
        ...s,
        data: (objs[i] as any)?.data ?? null,
      }));
    }
    return JSON.stringify(raw);
  };

  const saveHistoryFn = useCallback((canvas: Canvas) => {
    dispatch(pushHistory({ canvasJson: toJsonWithData(canvas), timestamp: Date.now() }));
  }, [dispatch]);

  const loadFromJson = useCallback((jsonStr: string): Promise<void> => {
    const canvas = fabricRef.current;
    if (!canvas || !jsonStr) return Promise.resolve();
    isLoadingJsonRef.current = true;
    canvas.discardActiveObject();
    return canvas.loadFromJSON(jsonStr).then(() => {
      canvas.renderAll();
      isLoadingJsonRef.current = false;
      dispatch(setDirty(false));
    });
  }, [dispatch]);

  const exportToJson = useCallback((): string => {
    const canvas = fabricRef.current;
    if (!canvas) return '{}';
    return toJsonWithData(canvas);
  }, []);

  const exportToDataUrl = useCallback((format: 'png' | 'jpeg' = 'png', quality = 1, scale = 2): string => {
    const canvas = fabricRef.current;
    if (!canvas) return '';
    return canvas.toDataURL({ format, quality, multiplier: scale / canvasScale });
  }, [canvasScale]);

  const addText = useCallback((text = '텍스트를 입력하세요') => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    const tbox = new Textbox(text, {
      left: CANVAS_WIDTH / 2,
      top: CANVAS_HEIGHT / 2,
      originX: 'center',
      originY: 'center',
      width: 700,
      fontSize: 48,
      fontFamily: 'Noto Sans KR',
      fill: '#000000',
      fontWeight: 'normal',
      lineHeight: 1.5,
      charSpacing: 0,
      textAlign: 'left',
      splitByGrapheme: true,
    });
    (tbox as any).data = { elementType: ElementType.TEXT, elementId: `el_${Date.now()}` };
    canvas.add(tbox);
    canvas.setActiveObject(tbox);
    canvas.renderAll();
    saveHistoryFn(canvas);
  }, [saveHistoryFn]);

  const addImage = useCallback((url: string, elementId?: string) => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    FabricImage.fromURL(url, { crossOrigin: 'anonymous' }).then((img) => {
      const imgW = img.width ?? 1;
      const imgH = img.height ?? 1;
      const scale = Math.max(CANVAS_WIDTH / imgW, CANVAS_HEIGHT / imgH);
      img.set({
        left: CANVAS_WIDTH / 2,
        top: CANVAS_HEIGHT / 2,
        originX: 'center',
        originY: 'center',
        scaleX: scale,
        scaleY: scale,
      });
      (img as any).data = {
        elementType: ElementType.IMAGE,
        elementId: elementId || `el_${Date.now()}`,
        naturalWidth: imgW,
        naturalHeight: imgH,
      };
      canvas.add(img);
      canvas.setActiveObject(img);
      canvas.renderAll();
      saveHistoryFn(canvas);
    });
  }, [canvasScale, saveHistoryFn]);

  const getActiveImageCrop = useCallback((): { left: number; top: number; right: number; bottom: number } | null => {
    const canvas = fabricRef.current;
    if (!canvas) return null;
    const obj = canvas.getActiveObject() as any;
    if (!obj || obj.type !== 'image') return null;
    return {
      left:   obj.data?.cropLeft   ?? 0,
      top:    obj.data?.cropTop    ?? 0,
      right:  obj.data?.cropRight  ?? 0,
      bottom: obj.data?.cropBottom ?? 0,
    };
  }, []);

  const applyImageCrop = useCallback((left: number, top: number, right: number, bottom: number) => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    const img = canvas.getActiveObject() as any;
    if (!img || img.type !== 'image') return;

    const el = img.getElement() as HTMLImageElement;
    const natW: number = img.data?.naturalWidth  || el.naturalWidth  || img.width  || 1;
    const natH: number = img.data?.naturalHeight || el.naturalHeight || img.height || 1;

    const leftPx   = Math.round(natW * left   / 100);
    const rightPx  = Math.round(natW * right  / 100);
    const topPx    = Math.round(natH * top    / 100);
    const bottomPx = Math.round(natH * bottom / 100);

    img.set({
      cropX:  leftPx,
      cropY:  topPx,
      width:  Math.max(1, natW - leftPx - rightPx),
      height: Math.max(1, natH - topPx  - bottomPx),
    });
    img.data = { ...img.data, cropLeft: left, cropTop: top, cropRight: right, cropBottom: bottom };
    img.dirty = true;
    canvas.renderAll();
  }, []);

  const enterCropMode = useCallback(() => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    const img = canvas.getActiveObject() as FabricImage;
    if (!img || (img as any).type !== 'image') return;
    if (cropStateRef.current.active) return;

    const scaleX = img.scaleX ?? 1;
    const scaleY = img.scaleY ?? 1;
    const data = (img as any).data ?? {};
    const el = img.getElement() as HTMLImageElement;
    const natW: number = data.naturalWidth  || el.naturalWidth  || img.width  || 1;
    const natH: number = data.naturalHeight || el.naturalHeight || img.height || 1;
    const cropX = (img as any).cropX ?? 0;
    const cropY = (img as any).cropY ?? 0;

    // Use aCoords for actual corner positions (works regardless of originX/Y)
    img.setCoords();
    const ac = (img as any).aCoords as Record<string, { x: number; y: number }>;
    const xs = [ac.tl.x, ac.tr.x, ac.br.x, ac.bl.x];
    const ys = [ac.tl.y, ac.tr.y, ac.br.y, ac.bl.y];
    const dispLeft = Math.min(...xs);
    const dispTop  = Math.min(...ys);
    const dispW    = Math.max(...xs) - dispLeft;
    const dispH    = Math.max(...ys) - dispTop;
    const natLeft  = dispLeft - cropX * scaleX;
    const natTop   = dispTop  - cropY * scaleY;

    const nat  = { x: natLeft, y: natTop, w: natW * scaleX, h: natH * scaleY };
    const crop = { x: dispLeft, y: dispTop, w: dispW, h: dispH };

    // Freeze ALL canvas objects so Fabric doesn't drag/select them during crop
    canvas.getObjects().forEach((obj) => {
      (obj as any).__cropEvented    = (obj as any).evented    !== false;
      (obj as any).__cropSelectable = (obj as any).selectable !== false;
      obj.set({ evented: false, selectable: false });
    });
    canvas.discardActiveObject();
    canvas.selection = false;
    canvas.defaultCursor = 'crosshair';

    cropStateRef.current = { active: true, image: img, nat, crop, drag: null };
    dispatch(setCroppingMode(true));
    canvas.requestRenderAll();
  }, [dispatch]);

  const exitCropMode = useCallback((apply: boolean) => {
    const canvas = fabricRef.current;
    const cs = cropStateRef.current;
    if (!cs.active || !cs.image || !canvas) return;

    const img = cs.image;

    if (apply) {
      const scaleX = img.scaleX ?? 1;
      const scaleY = img.scaleY ?? 1;
      const data = (img as any).data ?? {};
      const el = img.getElement() as HTMLImageElement;
      const natWsrc: number = data.naturalWidth  || el.naturalWidth  || 1;
      const natHsrc: number = data.naturalHeight || el.naturalHeight || 1;

      const cropXpx = Math.round((cs.crop.x - cs.nat.x) / scaleX);
      const cropYpx = Math.round((cs.crop.y - cs.nat.y) / scaleY);
      const newWpx  = Math.round(cs.crop.w / scaleX);
      const newHpx  = Math.round(cs.crop.h / scaleY);

      const safeCX = Math.max(0, Math.min(natWsrc - 1, cropXpx));
      const safeCY = Math.max(0, Math.min(natHsrc - 1, cropYpx));
      const safeW  = Math.max(1, Math.min(natWsrc - safeCX, newWpx));
      const safeH  = Math.max(1, Math.min(natHsrc - safeCY, newHpx));

      img.set({ cropX: safeCX, cropY: safeCY, width: safeW, height: safeH });
      // Reposition so the cropped region sits exactly at the crop window on canvas
      // Position the image so the cropped region sits at the crop window (origin-agnostic)
      const newDispLeft = cs.nat.x + safeCX * scaleX;
      const newDispTop  = cs.nat.y + safeCY * scaleY;
      (img as any).setXY({ x: newDispLeft, y: newDispTop }, 'left', 'top');
      (img as any).data = {
        ...data,
        cropLeft:   (safeCX / natWsrc) * 100,
        cropTop:    (safeCY / natHsrc) * 100,
        cropRight:  ((natWsrc - safeCX - safeW) / natWsrc) * 100,
        cropBottom: ((natHsrc - safeCY - safeH) / natHsrc) * 100,
      };
      img.dirty = true;
      img.setCoords();
    }

    // Restore all objects' original evented/selectable state
    canvas.getObjects().forEach((obj) => {
      if ('__cropEvented' in obj) {
        obj.set({
          evented:    (obj as any).__cropEvented,
          selectable: (obj as any).__cropSelectable,
        });
        delete (obj as any).__cropEvented;
        delete (obj as any).__cropSelectable;
      }
    });
    // Ensure the crop image itself is fully interactive after restore
    img.set({ selectable: true, evented: true, hasControls: true, hasBorders: true });
    canvas.selection = true;
    canvas.defaultCursor = 'default';
    canvas.setActiveObject(img);

    cropStateRef.current = { active: false, image: null, nat: {x:0,y:0,w:0,h:0}, crop: {x:0,y:0,w:0,h:0}, drag: null };
    dispatch(setCroppingMode(false));
    canvas.requestRenderAll();
    if (apply) saveHistoryFn(canvas);
  }, [dispatch, saveHistoryFn]);

  // Keep exitCropModeRef current for use inside canvas event handlers
  useEffect(() => { exitCropModeRef.current = exitCropMode; }, [exitCropMode]);

  const addRect = useCallback(() => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    const rect = new Rect({
      left: CANVAS_WIDTH / 2 - 100,
      top: CANVAS_HEIGHT / 2 - 100,
      width: 200,
      height: 200,
      fill: '#3b82f6',
      rx: 8,
      ry: 8,
    });
    (rect as any).data = { elementType: ElementType.SHAPE, elementId: `el_${Date.now()}` };
    canvas.add(rect);
    canvas.setActiveObject(rect);
    canvas.renderAll();
    saveHistoryFn(canvas);
  }, [canvasScale, saveHistoryFn]);

  const addCircle = useCallback(() => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    const circle = new Circle({
      left: CANVAS_WIDTH / 2 - 80,
      top: CANVAS_HEIGHT / 2 - 80,
      radius: 80,
      fill: '#8b5cf6',
    });
    (circle as any).data = { elementType: ElementType.SHAPE, elementId: `el_${Date.now()}` };
    canvas.add(circle);
    canvas.setActiveObject(circle);
    canvas.renderAll();
    saveHistoryFn(canvas);
  }, [canvasScale, saveHistoryFn]);

  const setBackground = useCallback((color: string) => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    canvas.set('backgroundColor', color);
    canvas.renderAll();
    dispatch(setDirty(true));
  }, [dispatch]);

  const setBackgroundImage = useCallback(async (url: string): Promise<void> => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    const img = await FabricImage.fromURL(url, { crossOrigin: 'anonymous' });
    img.set({ scaleX: canvas.width! / img.width!, scaleY: canvas.height! / img.height! });
    canvas.backgroundImage = img;
    canvas.renderAll();
    dispatch(setDirty(true));
  }, [dispatch]);

  const setGradientBackground = useCallback((stops: { color: string; offset: number }[], angle = 135) => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    const rad = (angle * Math.PI) / 180;
    const w = canvas.width!;
    const h = canvas.height!;
    const gradient = new Gradient({
      type: 'linear',
      gradientUnits: 'pixels',
      coords: {
        x1: w / 2 - Math.cos(rad) * w / 2,
        y1: h / 2 - Math.sin(rad) * h / 2,
        x2: w / 2 + Math.cos(rad) * w / 2,
        y2: h / 2 + Math.sin(rad) * h / 2,
      },
      colorStops: stops.map((s) => ({ offset: s.offset, color: s.color })),
    });
    const rect = new Rect({ width: w, height: h, left: 0, top: 0, selectable: false, evented: false });
    rect.set('fill', gradient);
    canvas.backgroundImage = rect;
    canvas.renderAll();
    dispatch(setDirty(true));
  }, [dispatch]);

  const addOverlay = useCallback((cfg: OverlayConfig): string => {
    const canvas = fabricRef.current;
    if (!canvas) return '';
    const elementId = `overlay_${Date.now()}`;
    const rect = new Rect({
      left: CANVAS_WIDTH / 2,
      top: CANVAS_HEIGHT / 2,
      originX: 'center',
      originY: 'center',
      width: CANVAS_WIDTH,
      height: CANVAS_HEIGHT,
      fill: buildOverlayFill(cfg),
      selectable: false,
      evented: false,
      hasControls: false,
      hasBorders: false,
      lockMovementX: true,
      lockMovementY: true,
      lockScalingX: true,
      lockScalingY: true,
      lockRotation: true,
    });
    (rect as any).data = { elementType: ElementType.OVERLAY, elementId, overlayConfig: cfg };
    canvas.add(rect);
    canvas.renderAll();
    saveHistoryFn(canvas);
    return elementId;
  }, [saveHistoryFn]);

  const updateOverlayById = useCallback((elementId: string, cfg: OverlayConfig) => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    const obj = canvas.getObjects().find((o) => (o as any).data?.elementId === elementId);
    if (!obj) return;
    obj.set({ fill: buildOverlayFill(cfg) });
    (obj as any).data = { ...(obj as any).data, overlayConfig: cfg };
    (obj as any).dirty = true;
    canvas.renderAll();
    dispatch(setDirty(true));
  }, [dispatch]);

  const removeOverlayById = useCallback((elementId: string) => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    const obj = canvas.getObjects().find((o) => (o as any).data?.elementId === elementId);
    if (!obj) return;
    canvas.remove(obj);
    canvas.renderAll();
    saveHistoryFn(canvas);
  }, [saveHistoryFn]);

  const getOverlayList = useCallback(() => {
    const canvas = fabricRef.current;
    if (!canvas) return [] as Array<{ elementId: string; config: OverlayConfig | undefined }>;
    return canvas.getObjects()
      .filter((o) => (o as any).data?.elementType === ElementType.OVERLAY)
      .map((o) => ({
        elementId: (o as any).data.elementId as string,
        config: (o as any).data.overlayConfig as OverlayConfig | undefined,
      }));
  }, []);

  const reorderObjects = useCallback((fromIdx: number, toIdx: number) => {
    const canvas = fabricRef.current;
    if (!canvas || fromIdx === toIdx) return;
    const obj = canvas.getObjects()[fromIdx];
    if (!obj) return;
    canvas.remove(obj);
    canvas.insertAt(toIdx, obj);
    canvas.renderAll();
    saveHistoryFn(canvas);
  }, [saveHistoryFn]);

  const deleteSelected = useCallback(() => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    const active = canvas.getActiveObjects();
    canvas.discardActiveObject();
    active.forEach((obj) => canvas.remove(obj));
    canvas.renderAll();
    saveHistoryFn(canvas);
  }, [saveHistoryFn]);

  const bringForward = useCallback(() => {
    const canvas = fabricRef.current;
    const active = canvas?.getActiveObject();
    if (canvas && active) { canvas.bringObjectForward(active); canvas.renderAll(); }
  }, []);

  const sendBackward = useCallback(() => {
    const canvas = fabricRef.current;
    const active = canvas?.getActiveObject();
    if (canvas && active) { canvas.sendObjectBackwards(active); canvas.renderAll(); }
  }, []);

  const bringToFront = useCallback(() => {
    const canvas = fabricRef.current;
    const active = canvas?.getActiveObject();
    if (canvas && active) { canvas.bringObjectToFront(active); canvas.renderAll(); }
  }, []);

  const sendToBack = useCallback(() => {
    const canvas = fabricRef.current;
    const active = canvas?.getActiveObject();
    if (canvas && active) { canvas.sendObjectToBack(active); canvas.renderAll(); }
  }, []);

  const applyTextProp = useCallback((active: IText, prop: string, value: unknown) => {
    if (prop === 'shadow') {
      if (value && typeof value === 'object') {
        const sv = value as { color: string; blur: number; offsetX: number; offsetY: number };
        (active as any).shadow = new Shadow({ color: sv.color, blur: sv.blur, offsetX: sv.offsetX, offsetY: sv.offsetY });
      } else {
        (active as any).shadow = null;
      }
    } else {
      (active as any)[prop] = value;
    }
    active.dirty = true;
  }, []);

  const updateTextPropertyLive = useCallback((prop: string, value: unknown) => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    const active = canvas.getActiveObject();
    if (!active || !(active instanceof IText)) return;
    applyTextProp(active, prop, value);
    canvas.renderAll();
    dispatch(setDirty(true));
  }, [applyTextProp, dispatch]);

  const updateTextProperty = useCallback((prop: string, value: unknown) => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    const active = canvas.getActiveObject();
    if (!active || !(active instanceof IText)) return;
    applyTextProp(active, prop, value);
    canvas.renderAll();
    saveHistoryFn(canvas);
  }, [applyTextProp, saveHistoryFn]);

  const saveHistory = useCallback(() => {
    const canvas = fabricRef.current;
    if (canvas) saveHistoryFn(canvas);
  }, [saveHistoryFn]);

  const undoCanvas = useCallback(() => {
    const canvas = fabricRef.current;
    const idx = historyIndexRef.current;
    if (!canvas || idx <= 0) return;
    const entry = historyRef.current[idx - 1];
    if (!entry?.canvasJson) return;
    isLoadingJsonRef.current = true;
    canvas.discardActiveObject();
    canvas.loadFromJSON(entry.canvasJson).then(() => {
      canvas.renderAll();
      isLoadingJsonRef.current = false;
      dispatch(setSelectedElements([]));
    });
    dispatch(undo());
  }, [dispatch]);

  const redoCanvas = useCallback(() => {
    const canvas = fabricRef.current;
    const idx = historyIndexRef.current;
    const hist = historyRef.current;
    if (!canvas || idx >= hist.length - 1) return;
    const entry = hist[idx + 1];
    if (!entry?.canvasJson) return;
    isLoadingJsonRef.current = true;
    canvas.discardActiveObject();
    canvas.loadFromJSON(entry.canvasJson).then(() => {
      canvas.renderAll();
      isLoadingJsonRef.current = false;
      dispatch(setSelectedElements([]));
    });
    dispatch(redo());
  }, [dispatch]);

  const setActiveObjects = useCallback((objs: FabricObject[]) => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    if (objs.length === 0) {
      canvas.discardActiveObject();
    } else if (objs.length === 1) {
      canvas.setActiveObject(objs[0]);
    } else {
      const sel = new ActiveSelection(objs);
      canvas.setActiveObject(sel);
    }
    canvas.requestRenderAll();
  }, []);

  const alignActive = useCallback((type: 'left' | 'hcenter' | 'right' | 'top' | 'vcenter' | 'bottom') => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    const objs = canvas.getActiveObjects();
    if (objs.length === 0) return;

    const isMulti = objs.length > 1;

    if (isMulti) canvas.discardActiveObject();

    objs.forEach((obj) => {
      obj.setCoords();
      const c = obj.aCoords as Record<string, { x: number; y: number }>;
      const xs = [c.tl.x, c.tr.x, c.br.x, c.bl.x];
      const ys = [c.tl.y, c.tr.y, c.br.y, c.bl.y];
      const bL = Math.min(...xs);
      const bT = Math.min(...ys);
      const bW = Math.max(...xs) - bL;
      const bH = Math.max(...ys) - bT;
      const dL = (obj.left ?? 0) - bL;
      const dT = (obj.top  ?? 0) - bT;

      switch (type) {
        case 'left':    obj.set({ left: dL }); break;
        case 'right':   obj.set({ left: CANVAS_WIDTH  - bW + dL }); break;
        case 'hcenter': obj.set({ left: (CANVAS_WIDTH  - bW) / 2 + dL }); break;
        case 'top':     obj.set({ top:  dT }); break;
        case 'bottom':  obj.set({ top:  CANVAS_HEIGHT - bH + dT }); break;
        case 'vcenter': obj.set({ top:  (CANVAS_HEIGHT - bH) / 2 + dT }); break;
      }
      obj.setCoords();
    });

    if (isMulti) {
      const sel = new ActiveSelection(objs);
      canvas.setActiveObject(sel);
    }

    canvas.renderAll();
    saveHistoryFn(canvas);
  }, [saveHistoryFn]);

  return {
    isReady,
    getCanvas,
    getIsLoadingJson: () => isLoadingJsonRef.current,
    loadFromJson,
    exportToJson,
    exportToDataUrl,
    addText,
    addImage,
    addRect,
    addCircle,
    addTriangle: addRect,
    addLine: addRect,
    setBackground,
    setBackgroundImage,
    setGradientBackground,
    addOverlay,
    updateOverlayById,
    removeOverlayById,
    getOverlayList,
    reorderObjects,
    deleteSelected,
    bringForward,
    sendBackward,
    bringToFront,
    sendToBack,
    updateTextProperty,
    updateTextPropertyLive,
    saveHistory,
    undoCanvas,
    redoCanvas,
    alignActive,
    setActiveObjects,
    getActiveImageCrop,
    applyImageCrop,
    enterCropMode,
    exitCropMode,
  };
};
