// frontend/src/components/AnnotationCanvas.jsx
import React, { useEffect, useRef, forwardRef, useImperativeHandle } from 'react';
import { fabric } from 'fabric';

const AnnotationCanvas = forwardRef(({ imageUrl }, ref) => {
  const canvasRef = useRef(null);
  const toolRef = useRef('select'); // current tool
  const drawingObjectRef = useRef(null);
  const startPointerRef = useRef(null);

  useEffect(() => {
    const canvas = new fabric.Canvas('anocanvas', {
      isDrawingMode: false,
      selection: true,
      preserveObjectStacking: true
    });
    canvasRef.current = canvas;

    // default brush settings for freehand
    canvas.freeDrawingBrush.width = 3;

    // mouse handlers for shapes (rect/circle/arrow)
    const onMouseDown = (opt) => {
      const pointer = canvas.getPointer(opt.e);
      startPointerRef.current = pointer;

      if (toolRef.current === 'rect') {
        const rect = new fabric.Rect({
          left: pointer.x,
          top: pointer.y,
          width: 0,
          height: 0,
          stroke: '#ff4d4f',
          strokeWidth: 2,
          fill: 'rgba(255,77,79,0.12)',
          selectable: true,
          objectCaching: false
        });
        drawingObjectRef.current = rect;
        canvas.add(rect);
      } else if (toolRef.current === 'circle') {
        const circ = new fabric.Ellipse({
          left: pointer.x,
          top: pointer.y,
          rx: 0,
          ry: 0,
          stroke: '#facc15',
          strokeWidth: 2,
          fill: 'rgba(250,204,21,0.12)',
          originX: 'center',
          originY: 'center',
          selectable: true,
          objectCaching: false
        });
        drawingObjectRef.current = circ;
        canvas.add(circ);
      } else if (toolRef.current === 'arrow') {
        // create a temporary line - we'll add head on mouseup
        const points = [pointer.x, pointer.y, pointer.x, pointer.y];
        const line = new fabric.Line(points, {
          stroke: '#0f172a',
          strokeWidth: 3,
          selectable: true,
          objectCaching: false
        });
        drawingObjectRef.current = line;
        canvas.add(line);
      }
    };

    const onMouseMove = (opt) => {
      if (!drawingObjectRef.current) return;
      const pointer = canvas.getPointer(opt.e);
      const obj = drawingObjectRef.current;

      if (obj.type === 'rect') {
        const start = startPointerRef.current;
        const left = Math.min(pointer.x, start.x);
        const top = Math.min(pointer.y, start.y);
        const width = Math.abs(pointer.x - start.x);
        const height = Math.abs(pointer.y - start.y);
        obj.set({ left, top, width, height });
        obj.setCoords();
        canvas.renderAll();
      } else if (obj.type === 'ellipse') {
        const start = startPointerRef.current;
        const rx = Math.abs(pointer.x - start.x) / 2;
        const ry = Math.abs(pointer.y - start.y) / 2;
        const centerX = (pointer.x + start.x) / 2;
        const centerY = (pointer.y + start.y) / 2;
        obj.set({ rx, ry, left: centerX, top: centerY });
        obj.setCoords();
        canvas.renderAll();
      } else if (obj.type === 'line') {
        obj.set({ x2: pointer.x, y2: pointer.y });
        obj.setCoords();
        canvas.renderAll();
      }
    };

    const onMouseUp = (opt) => {
      if (!drawingObjectRef.current) return;
      const canvasObj = drawingObjectRef.current;
      // finalize arrow -> add triangle head
      if (toolRef.current === 'arrow' && canvasObj.type === 'line') {
        const x1 = canvasObj.x1, y1 = canvasObj.y1, x2 = canvasObj.x2, y2 = canvasObj.y2;
        // create triangle head
        const angle = Math.atan2(y2 - y1, x2 - x1);
        const size = 10;
        // triangle points relative to origin; we will rotate and position it
        const triangle = new fabric.Triangle({
          left: x2,
          top: y2,
          originX: 'center',
          originY: 'center',
          width: size,
          height: size,
          fill: '#0f172a',
          selectable: true,
        });
        triangle.rotate((angle * 180) / Math.PI + 90);
        // group the line and triangle into a single object for easier manipulation
        const group = new fabric.Group([canvasObj.clone(), triangle], {
          left: Math.min(x1, x2),
          top: Math.min(y1, y2),
          selectable: true
        });
        // remove original line and add group
        canvas.remove(canvasObj);
        canvas.add(group);
      } else {
        // ensure ellipse type is actually ellipse (fabric creates type 'ellipse')
        if (canvasObj.type === 'rect') {
          // done already
        } else if (canvasObj.type === 'line') {
          // maybe arrow drawing ended but not converted - leave as line
        } else if (canvasObj.type === 'ellipse') {
          // ok
        }
      }

      // cleanup
      drawingObjectRef.current = null;
      startPointerRef.current = null;
      canvas.renderAll();
    };

    // Use proper fabric event names
    canvas.on('mouse:down', onMouseDown);
    canvas.on('mouse:move', onMouseMove);
    canvas.on('mouse:up', onMouseUp);

    return () => {
      canvas.off('mouse:down', onMouseDown);
      canvas.off('mouse:move', onMouseMove);
      canvas.off('mouse:up', onMouseUp);
      try { canvas.dispose(); } catch (e) {}
    };
  }, []);

  // update background when imageUrl changes
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.clear();
    // set some default background color to avoid white-on-white
    canvas.setBackgroundColor('#fff', canvas.renderAll.bind(canvas));
    if (!imageUrl) return;

    fabric.Image.fromURL(imageUrl, (img) => {
      // scale to fit width cap
      const maxWidth = 900;
      const scale = img.width > maxWidth ? maxWidth / img.width : 1;
      canvas.setWidth(img.width * scale);
      canvas.setHeight(img.height * scale);
      img.scale(scale);
      img.selectable = false;
      canvas.setBackgroundImage(img, canvas.renderAll.bind(canvas));
    }, { crossOrigin: 'anonymous' });
  }, [imageUrl]);

  useImperativeHandle(ref, () => ({
    setTool: (tool) => {
      const canvas = canvasRef.current;
      toolRef.current = tool;
      if (!canvas) return;
      // reset modes
      canvas.isDrawingMode = false;
      canvas.selection = (tool === 'select');
      canvas.forEachObject((o) => o.selectable = (tool === 'select'));
      if (tool === 'draw') {
        canvas.isDrawingMode = true;
        // default brush
        canvas.freeDrawingBrush.width = 3;
      } else {
        canvas.isDrawingMode = false;
      }
    },
    enableDraw: () => {
      const canvas = canvasRef.current;
      canvas.isDrawingMode = true;
      toolRef.current = 'draw';
    },
    disableDraw: () => {
      const canvas = canvasRef.current;
      canvas.isDrawingMode = false;
      toolRef.current = 'select';
    },
    undo: () => {
      const canvas = canvasRef.current;
      const objs = canvas.getObjects();
      if (objs.length > 0) {
        canvas.remove(objs[objs.length - 1]);
        canvas.renderAll();
      }
    },
    addText: (text) => {
      const canvas = canvasRef.current;
      const t = new fabric.IText(text || 'Label', { left: 50, top: 50, fill: '#e11d48' });
      canvas.add(t);
    },
    toJSON: () => {
      const canvas = canvasRef.current;
      return canvas.toJSON(['selectable']);
    },
    toDataUrl: (opts = {}) => {
      const canvas = canvasRef.current;
      // export with white background
      const bgColor = opts.background || '#ffffff';
      const origBg = canvas.backgroundColor;
      canvas.setBackgroundColor(bgColor, canvas.renderAll.bind(canvas));
      const dataUrl = canvas.toDataURL({ format: 'png', quality: 0.9 });
      canvas.setBackgroundColor(origBg, canvas.renderAll.bind(canvas));
      return dataUrl;
    }
  }));

  return (
    <div className="overflow-auto">
      <canvas id="anocanvas" />
    </div>
  );
});

export default AnnotationCanvas;
