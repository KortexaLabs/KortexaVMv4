import React, { useState, useRef, useEffect } from "react";
import { Handle, Position, NodeResizer } from "@xyflow/react";
import type { NodeProps } from "@xyflow/react";
import { Tldraw, DefaultColorStyle } from "tldraw";
import type { Editor } from "tldraw";
import "tldraw/tldraw.css";

const SketchCard: React.FC<NodeProps> = ({ selected }) => {
  const editorRef = useRef<Editor | null>(null);
  const [currentTool, setCurrentTool] = useState("draw");
  const [currentColor, setCurrentColor] = useState("black");
  const cardRef = useRef<HTMLDivElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const [isCompact, setIsCompact] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    const el = cardRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const width = entry.contentRect.width;

      // Use a slightly larger threshold so the full toolbar
      // only appears when there is enough horizontal space
      if (width < 380) {
        setIsCompact(true);
      } else {
        setIsCompact(false);
        setIsMenuOpen(false);
      }
    });

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isMenuOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (!menuRef.current) return;

      // Check if the click is outside the toolbar (which contains the menu button)
      // The popup menu is a separate element, so we need to check both
      const popupMenu = document.querySelector(".sketch-card-popup-menu");
      const isInsideToolbar = menuRef.current.contains(event.target as Node);
      const isInsidePopup =
        popupMenu && popupMenu.contains(event.target as Node);

      if (!isInsideToolbar && !isInsidePopup) {
        setIsMenuOpen(false);
      }
    };

    // Use mousedown instead of click to catch events before Tldraw processes them
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isMenuOpen]);

  const handleToolChange = (tool: string) => {
    setCurrentTool(tool);
    if (editorRef.current) {
      editorRef.current.setCurrentTool(tool);
    }
  };

  const handleColorChange = (colorName: string) => {
    setCurrentColor(colorName);
    if (editorRef.current) {
      // Map dropdown values to Tldraw's exact color names
      const colorMap: Record<string, string> = {
        black: "black",
        white: "white",
        red: "red",
        "light-red": "light-red",
        orange: "orange",
        yellow: "yellow",
        green: "green",
        "light-green": "light-green",
        blue: "blue",
        "light-blue": "light-blue",
        violet: "violet",
        "light-violet": "light-violet",
        grey: "grey",
      };

      const tldrawColor = colorMap[colorName] || "black";

      // Use Tldraw's DefaultColorStyle with the mapped color value
      editorRef.current.setStyleForNextShapes(
        DefaultColorStyle,
        tldrawColor as string
      );
    }
  };

  const handleClearCanvas = () => {
    if (editorRef.current) {
      const shapes = editorRef.current.getCurrentPageShapes();
      shapes.forEach((shape) => {
        editorRef.current?.deleteShape(shape.id);
      });
    }
  };

  const handleUndo = () => {
    if (editorRef.current) {
      editorRef.current.undo();
    }
  };

  const handleRedo = () => {
    if (editorRef.current) {
      editorRef.current.redo();
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-xl border border-gray-200 flex flex-col h-full w-full">
      {/* Node Resizer */}
      <NodeResizer
        minWidth={250}
        minHeight={250}
        maxWidth={500}
        maxHeight={500}
        isVisible={selected}
      />

      {/* Header with drag handle and paintbrush icon */}
      <div className="bg-gray-50 rounded-t-xl h-8 flex items-center px-3 border-b border-gray-100 flex-shrink-0">
        <div className="text-gray-500 text-sm mr-2">🖌️</div>
        <span className="text-gray-700 text-sm font-medium">Sketch</span>
      </div>

      {/* Tldraw Canvas with locked camera */}
      <div ref={cardRef} className="nodrag h-full w-full relative flex-grow">
        <Tldraw
          hideUi={true}
          onMount={(editor) => {
            editorRef.current = editor;
            editor.setCurrentTool("draw");
          }}
          cameraOptions={{
            isLocked: true,
            zoomSpeed: 0,
            panSpeed: 0,
          }}
        />

        {/* Enhanced Custom Toolbar - Responsive / collapsible */}
        <div
          ref={menuRef}
          className="absolute bottom-2 left-1/2 transform -translate-x-1/2 bg-white/95 border border-gray-300 rounded-lg shadow-md px-2 py-1.5 flex items-center gap-1.5 max-w-[90%] backdrop-blur-sm"
        >
          {/* Drawing Tools (always visible) */}
          <div className="flex gap-1 shrink-0">
            <button
              type="button"
              onClick={() => handleToolChange("draw")}
              className={`p-1.5 rounded-md text-xs leading-none min-w-[24px] h-6 flex items-center justify-center ${
                currentTool === "draw"
                  ? "bg-blue-100 border border-blue-300 text-blue-700"
                  : "hover:bg-gray-100 text-gray-700"
              }`}
              title="Pencil"
            >
              ✏️
            </button>
            <button
              type="button"
              onClick={() => handleToolChange("eraser")}
              className={`p-1.5 rounded-md text-xs leading-none min-w-[24px] h-6 flex items-center justify-center ${
                currentTool === "eraser"
                  ? "bg-blue-100 border border-blue-300 text-blue-700"
                  : "hover:bg-gray-100 text-gray-700"
              }`}
              title="Eraser"
            >
              🧽
            </button>
          </div>

          {/* Full toolbar content on wider cards */}
          {!isCompact && (
            <>
              {/* Color Dropdown */}
              <div className="flex items-center border-l border-gray-200 pl-1.5 ml-1.5 shrink-0">
                <select
                  value={currentColor}
                  onChange={(e) => handleColorChange(e.target.value)}
                  className="text-xs leading-tight border border-gray-300 rounded-md px-2 py-1.5 bg-white h-8 min-w-[72px]"
                  title="Select Color"
                >
                  <option value="black">⚫ Black</option>
                  <option value="red">🔴 Red</option>
                  <option value="orange">🟠 Orange</option>
                  <option value="yellow">🟡 Yellow</option>
                  <option value="green">🟢 Green</option>
                  <option value="blue">🔵 Blue</option>
                  <option value="violet">🟣 Violet</option>
                  <option value="white">⚪ White</option>
                  <option value="grey">⚪ Grey</option>
                </select>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-1 border-l border-gray-200 pl-1.5 ml-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    handleUndo();
                    setIsMenuOpen(false);
                  }}
                  className="p-1.5 rounded-md hover:bg-gray-100 text-xs leading-none min-w-[24px] h-6 flex items-center justify-center text-gray-700"
                  title="Undo"
                >
                  ↩️
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleRedo();
                    setIsMenuOpen(false);
                  }}
                  className="p-1.5 rounded-md hover:bg-gray-100 text-xs leading-none min-w-[24px] h-6 flex items-center justify-center text-gray-700"
                  title="Redo"
                >
                  ↪️
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleClearCanvas();
                    setIsMenuOpen(false);
                  }}
                  className="p-1.5 rounded-md hover:bg-gray-100 text-xs leading-none min-w-[24px] h-6 flex items-center justify-center text-gray-700"
                  title="Clear"
                >
                  🗑️
                </button>
              </div>
            </>
          )}

          {/* Compact mode: show a single collapsible menu icon */}
          {isCompact && (
            <button
              type="button"
              onClick={() => setIsMenuOpen((open) => !open)}
              className="ml-auto p-1.5 rounded-md hover:bg-gray-100 text-xs leading-none min-w-[24px] h-6 flex items-center justify-center text-gray-700"
              title="More tools"
            >
              ⋯
            </button>
          )}
        </div>

        {/* Collapsible menu content when in compact mode */}
        {isCompact && isMenuOpen && (
          <div className="sketch-card-popup-menu absolute bottom-12 left-1/2 transform -translate-x-1/2 bg-white border border-gray-300 rounded-lg shadow-lg px-3 py-2 flex flex-col gap-2 z-10">
            {/* Color Dropdown in menu */}
            <div className="flex items-center">
              <span className="text-xs text-gray-500 mr-2">Color</span>
              <select
                value={currentColor}
                onChange={(e) => {
                  handleColorChange(e.target.value);
                  setIsMenuOpen(false);
                }}
                className="text-xs leading-tight border border-gray-300 rounded-md px-2 py-1.5 bg-white h-8 min-w-[96px]"
                title="Select Color"
              >
                <option value="black">⚫ Black</option>
                <option value="red">🔴 Red</option>
                <option value="orange">🟠 Orange</option>
                <option value="yellow">🟡 Yellow</option>
                <option value="green">🟢 Green</option>
                <option value="blue">🔵 Blue</option>
                <option value="violet">🟣 Violet</option>
                <option value="white">⚪ White</option>
                <option value="grey">⚪ Grey</option>
              </select>
            </div>

            {/* Action buttons in menu */}
            <div className="flex gap-1 justify-end">
              <button
                type="button"
                onClick={() => {
                  handleUndo();
                  setIsMenuOpen(false);
                }}
                className="p-1.5 rounded-md hover:bg-gray-100 text-xs leading-none min-w-[24px] h-6 flex items-center justify-center text-gray-700"
                title="Undo"
              >
                ↩️
              </button>
              <button
                type="button"
                onClick={() => {
                  handleRedo();
                  setIsMenuOpen(false);
                }}
                className="p-1.5 rounded-md hover:bg-gray-100 text-xs leading-none min-w-[24px] h-6 flex items-center justify-center text-gray-700"
                title="Redo"
              >
                ↪️
              </button>
              <button
                type="button"
                onClick={() => {
                  handleClearCanvas();
                  setIsMenuOpen(false);
                }}
                className="p-1.5 rounded-md hover:bg-gray-100 text-xs leading-none min-w-[24px] h-6 flex items-center justify-center text-gray-700"
                title="Clear"
              >
                🗑️
              </button>
            </div>
          </div>
        )}
      </div>

      {/* React Flow Handles */}
      <Handle type="target" position={Position.Top} className="opacity-0" />
      <Handle type="source" position={Position.Bottom} className="opacity-0" />
    </div>
  );
};

const MemoizedSketchCard = React.memo(SketchCard);

export default MemoizedSketchCard;
