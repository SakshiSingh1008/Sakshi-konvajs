// App.js
import {
  Arrow,
  Circle,
  Layer,
  Line,
  Rect,
  Stage,
  Transformer,
} from "react-konva";
import { useRef, useState } from "react";
import { v4 as uuidv4 } from "uuid";
import { ACTIONS } from "./constants";
import './index.css';  // Tailwind CSS styles

import { TbRectangle } from "react-icons/tb";
import { IoMdDownload } from "react-icons/io";
import { FaLongArrowAltRight } from "react-icons/fa";
import { LuPencil } from "react-icons/lu";
import { GiArrowCursor } from "react-icons/gi";
import { FaRegCircle, FaTrash } from "react-icons/fa";

export default function App() {
  const stageRef = useRef();
  const transformerRef = useRef();
  const isPaining = useRef();
  const currentShapeId = useRef();

  const [action, setAction] = useState(ACTIONS.SELECT);
  const [fillColor, setFillColor] = useState("#ff0000");

  const [rectangles, setRectangles] = useState([]);
  const [circles, setCircles] = useState([]);
  const [arrows, setArrows] = useState([]);
  const [scribbles, setScribbles] = useState([]);

  const [selectedId, setSelectedId] = useState(null);
  const strokeColor = "#000";
  const isDraggable = action === ACTIONS.SELECT;

  function onPointerDown() {
    if (action === ACTIONS.SELECT) return;

    const stage = stageRef.current;
    const { x, y } = stage.getPointerPosition();
    const id = uuidv4();
    currentShapeId.current = id;
    isPaining.current = true;

    switch (action) {
      case ACTIONS.RECTANGLE:
        setRectangles([...rectangles, { id, x, y, width: 20, height: 20, fillColor }]);
        break;
      case ACTIONS.CIRCLE:
        setCircles([...circles, { id, x, y, radius: 20, fillColor }]);
        break;
      case ACTIONS.ARROW:
        setArrows([...arrows, { id, points: [x, y, x + 20, y + 20], fillColor }]);
        break;
      case ACTIONS.SCRIBBLE:
        setScribbles([...scribbles, { id, points: [x, y], fillColor }]);
        break;
    }
  }

  function onPointerMove() {
    if (!isPaining.current || action === ACTIONS.SELECT) return;

    const stage = stageRef.current;
    const { x, y } = stage.getPointerPosition();
    switch (action) {
      case ACTIONS.RECTANGLE:
        setRectangles(rectangles.map(rect =>
          rect.id === currentShapeId.current
            ? { ...rect, width: x - rect.x, height: y - rect.y }
            : rect
        ));
        break;
      case ACTIONS.CIRCLE:
        setCircles(circles.map(circle =>
          circle.id === currentShapeId.current
            ? { ...circle, radius: Math.hypot(x - circle.x, y - circle.y) }
            : circle
        ));
        break;
      case ACTIONS.ARROW:
        setArrows(arrows.map(arrow =>
          arrow.id === currentShapeId.current
            ? { ...arrow, points: [arrow.points[0], arrow.points[1], x, y] }
            : arrow
        ));
        break;
      case ACTIONS.SCRIBBLE:
        setScribbles(scribbles.map(scribble =>
          scribble.id === currentShapeId.current
            ? { ...scribble, points: [...scribble.points, x, y] }
            : scribble
        ));
        break;
    }
  }

  function onPointerUp() {
    isPaining.current = false;
  }

  function handleExport() {
    const uri = stageRef.current.toDataURL();
    const link = document.createElement("a");
    link.download = "drawing.png";
    link.href = uri;
    link.click();
  }

  function onShapeClick(e, id) {
    e.cancelBubble = true;
    setSelectedId(id);
    transformerRef.current.nodes([e.target]);
    transformerRef.current.getLayer().batchDraw();
  }

  function handleDelete() {
    if (!selectedId) return;
    setRectangles(rectangles.filter(r => r.id !== selectedId));
    setCircles(circles.filter(c => c.id !== selectedId));
    setArrows(arrows.filter(a => a.id !== selectedId));
    setScribbles(scribbles.filter(s => s.id !== selectedId));
    setSelectedId(null);
    transformerRef.current.nodes([]);
  }

  return (
    <div className="bg-[#fefce8] min-h-screen w-full overflow-auto flex items-center justify-center">
      <div className="relative w-[80vw] h-[100vh] bg-white border border-gray-300 rounded-xl shadow-lg overflow-hidden">
        {/* Controls */}
        <div className="absolute top-0 z-10 w-full flex justify-center py-4">
          <div className="flex gap-4 items-center px-6 py-3 bg-white border shadow-lg rounded-xl">
            <button className={action === ACTIONS.SELECT ? "bg-violet-300 p-2 rounded" : "p-2 hover:bg-violet-100 rounded"} onClick={() => setAction(ACTIONS.SELECT)}>
              <GiArrowCursor size="2rem" />
            </button>
            <button className={action === ACTIONS.RECTANGLE ? "bg-violet-300 p-2 rounded" : "p-2 hover:bg-violet-100 rounded"} onClick={() => setAction(ACTIONS.RECTANGLE)}>
              <TbRectangle size="2.5rem" />
            </button>
            <button className={action === ACTIONS.CIRCLE ? "bg-violet-300 p-2 rounded" : "p-2 hover:bg-violet-100 rounded"} onClick={() => setAction(ACTIONS.CIRCLE)}>
              <FaRegCircle size="2rem" />
            </button>
            <button className={action === ACTIONS.ARROW ? "bg-violet-300 p-2 rounded" : "p-2 hover:bg-violet-100 rounded"} onClick={() => setAction(ACTIONS.ARROW)}>
              <FaLongArrowAltRight size="2.5rem" />
            </button>
            <button className={action === ACTIONS.SCRIBBLE ? "bg-violet-300 p-2 rounded" : "p-2 hover:bg-violet-100 rounded"} onClick={() => setAction(ACTIONS.SCRIBBLE)}>
              <LuPencil size="2.1rem" />
            </button>
            <input className="w-8 h-8 border rounded mr-2" type="color" value={fillColor} onChange={(e) => setFillColor(e.target.value)} />
            <button onClick={handleExport}><IoMdDownload size="2.2rem" /></button>
            <button onClick={() => { setAction(ACTIONS.DELETE); handleDelete(); }} className="p-2 hover:bg-red-100 rounded">
              <FaTrash size="2rem" />
            </button> 
          </div>
        </div>

        {/* Canvas */}
        <Stage
          ref={stageRef}
          width={window.innerWidth * 0.9}
          height={window.innerHeight * 0.8}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
        >
          <Layer>
            <Rect
              x={0}
              y={0}
              width={window.innerWidth * 0.9}
              height={window.innerHeight * 0.8}
              fill="#fff"
              onClick={() => {
                setSelectedId(null);
                transformerRef.current.nodes([]);
              }}
            />
            {rectangles.map((rect) => (
              <Rect
                key={rect.id}
                {...rect}
                fill={rect.fillColor}
                stroke={strokeColor}
                strokeWidth={2}
                draggable={isDraggable}
                onClick={(e) => onShapeClick(e, rect.id)}
              />
            ))}
            {circles.map((circle) => (
              <Circle
                key={circle.id}
                {...circle}
                fill={circle.fillColor}
                stroke={strokeColor}
                strokeWidth={2}
                draggable={isDraggable}
                onClick={(e) => onShapeClick(e, circle.id)}
              />
            ))}
            {arrows.map((arrow) => (
              <Arrow
                key={arrow.id}
                {...arrow}
                fill={arrow.fillColor}
                stroke={strokeColor}
                strokeWidth={2}
                draggable={isDraggable}
                onClick={(e) => onShapeClick(e, arrow.id)}
              />
            ))}
            {scribbles.map((scribble) => (
              <Line
                key={scribble.id}
                {...scribble}
                stroke={strokeColor}
                fill={scribble.fillColor}
                strokeWidth={2}
                lineCap="round"
                lineJoin="round"
                draggable={isDraggable}
                onClick={(e) => onShapeClick(e, scribble.id)}
              />
            ))}
            <Transformer ref={transformerRef} />
          </Layer>
        </Stage>
      </div>
    </div>
  );
}






