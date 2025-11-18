import React, { useEffect } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  useNodesState,
  useEdgesState,
  useViewport,
  useReactFlow,
  BackgroundVariant,
} from "@xyflow/react";
import type { Node } from "@xyflow/react";
import NoteCard from "./cards/NoteCard";
import SketchCard from "./cards/SketchCard";

const ZoomDisplay: React.FC = () => {
  const { zoom } = useViewport();

  return (
    <button type="button" className="react-flow__controls-button zoom-display">
      {Math.round(zoom * 100)}%
    </button>
  );
};

const FitViewButton: React.FC = () => {
  const reactFlowInstance = useReactFlow();

  const handleFitView = () => {
    reactFlowInstance.fitView({ padding: 0.1, maxZoom: 1.0 });
  };

  return (
    <button
      type="button"
      className="react-flow__controls-button fit-view-button"
      onClick={handleFitView}
      title="Fit View"
    >
      [ ]
    </button>
  );
};

// Define node types for custom nodes
const nodeTypes = {
  "note-card": NoteCard,
  "sketch-card": SketchCard,
};

// Test data with note card and sketch card
const initialNodes: Node[] = [
  {
    id: "1",
    type: "note-card",
    position: { x: 100, y: 100 },
    data: {},
  },
  {
    id: "2",
    type: "sketch-card",
    position: { x: 600, y: 100 },
    data: {},
    style: { width: 350, height: 350 },
  },
];

const MasterCanvas: React.FC = () => {
  const [nodes, , onNodesChange] = useNodesState(initialNodes);
  const [edges, , onEdgesChange] = useEdgesState([]);
  const [isLocked, setIsLocked] = React.useState(false);

  useEffect(() => {
    const fullscreenButton = document.querySelector<HTMLButtonElement>(
      ".react-flow__controls-fitview"
    );
    if (fullscreenButton) {
      const handleFullscreenClick = () => {
        if (!document.fullscreenElement) {
          document.documentElement.requestFullscreen();
        } else {
          document.exitFullscreen();
        }
      };
      fullscreenButton.addEventListener("click", handleFullscreenClick);
      return () => {
        fullscreenButton.removeEventListener("click", handleFullscreenClick);
      };
    }
  }, []);

  useEffect(() => {
    const lockButton = document.querySelector<HTMLButtonElement>(
      ".react-flow__controls-interactive"
    );
    if (lockButton) {
      const handleLockClick = () => {
        setIsLocked(!isLocked);
      };
      lockButton.addEventListener("click", handleLockClick);
      return () => {
        lockButton.removeEventListener("click", handleLockClick);
      };
    }
  }, [isLocked]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (isLocked && event.code === "Space") {
        event.preventDefault();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isLocked]);

  return (
    <div className="h-screen w-screen bg-gray-50">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        nodeTypes={nodeTypes}
        minZoom={0.2}
        maxZoom={2.0}
        panOnDrag={isLocked ? [] : [2]}
        zoomOnScroll={!isLocked}
        style={{ width: "100%", height: "100%" }}
        proOptions={{ hideAttribution: true }}
      >
        <Background variant={BackgroundVariant.Dots} gap={20} />
        <Controls position="bottom-left">
          <ZoomDisplay />
          <FitViewButton />
        </Controls>
      </ReactFlow>
    </div>
  );
};

export default MasterCanvas;
