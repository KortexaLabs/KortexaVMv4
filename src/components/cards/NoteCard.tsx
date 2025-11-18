import React, { useState } from "react";
import { Handle, Position } from "@xyflow/react";
import type { NodeProps } from "@xyflow/react";

const NoteCard: React.FC<NodeProps> = ({ selected }) => {
  const [content, setContent] = useState("");
  const [showSlashMenu, setShowSlashMenu] = useState(false);

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newContent = e.target.value;
    setContent(newContent);

    // Show slash menu when user types "/"
    if (newContent.endsWith("/") && !newContent.endsWith("//")) {
      setShowSlashMenu(true);
    } else if (showSlashMenu && !newContent.endsWith("/")) {
      setShowSlashMenu(false);
    }
  };

  const handleSlashCommand = (command: string) => {
    const contentWithoutSlash = content.slice(0, -1); // Remove the "/"
    setContent(`${contentWithoutSlash}${command}\n`);
    setShowSlashMenu(false);
  };

  return (
    <div
      className={`
        bg-white rounded-[5px] shadow-xl border border-gray-200 w-[400px]
        ${selected ? "ring-2 ring-blue-500" : ""}
      `}
    >
      {/* Header with drag handle */}
      <div className="bg-gray-50 rounded-t-[5px] h-8 flex items-center px-3 border-b border-gray-200">
        <div className="text-gray-500 text-sm mr-2">:::</div>
        <span className="text-gray-700 text-sm font-medium">Note</span>
      </div>

      {/* Editor container with nodrag class */}
      <div className="nodrag p-3 min-h-[120px] relative">
        <textarea
          value={content}
          onChange={handleTextChange}
          className="w-full h-full min-h-[100px] resize-none border-none outline-none bg-transparent text-gray-800 placeholder-gray-500"
          placeholder="Start typing your note... (type / for commands)"
        />

        {/* Slash Command Menu */}
        {showSlashMenu && (
          <div className="absolute top-10 left-3 bg-white border border-gray-200 rounded-md shadow-lg z-10 w-48">
            <div className="text-xs text-gray-500 px-3 py-2 border-b border-gray-100">
              Commands
            </div>
            <button
              onClick={() => handleSlashCommand("# Heading 1")}
              className="w-full text-left px-3 py-2 hover:bg-gray-50 border-b border-gray-100 flex items-start gap-3"
            >
              <div className="shrink-0 w-5 h-5 mt-0.5 text-lg leading-5">
                📌
              </div>
              <div>
                <div className="font-medium">Heading 1</div>
                <div className="text-xs text-gray-500">
                  Large section heading
                </div>
              </div>
            </button>
            <button
              onClick={() => handleSlashCommand("## Heading 2")}
              className="w-full text-left px-3 py-2 hover:bg-gray-50 border-b border-gray-100 flex items-start gap-3"
            >
              <div className="shrink-0 w-5 h-5 mt-0.5 text-lg leading-5">
                📍
              </div>
              <div>
                <div className="font-medium">Heading 2</div>
                <div className="text-xs text-gray-500">
                  Medium section heading
                </div>
              </div>
            </button>
            <button
              onClick={() => handleSlashCommand("- List item")}
              className="w-full text-left px-3 py-2 hover:bg-gray-50 border-b border-gray-100 flex items-start gap-3"
            >
              <div className="shrink-0 w-5 h-5 mt-0.5 text-lg leading-5">•</div>
              <div>
                <div className="font-medium">Bullet List</div>
                <div className="text-xs text-gray-500">
                  Create a bulleted list
                </div>
              </div>
            </button>
            <button
              onClick={() => handleSlashCommand("1. Numbered item")}
              className="w-full text-left px-3 py-2 hover:bg-gray-50 border-b border-gray-100 flex items-start gap-3"
            >
              <div className="shrink-0 w-5 h-5 mt-0.5 text-lg leading-5">
                1.
              </div>
              <div>
                <div className="font-medium">Numbered List</div>
                <div className="text-xs text-gray-500">
                  Create a numbered list
                </div>
              </div>
            </button>
            <button
              onClick={() => handleSlashCommand("```\ncode\n```")}
              className="w-full text-left px-3 py-2 hover:bg-gray-50 flex items-start gap-3"
            >
              <div className="shrink-0 w-5 h-5 mt-0.5 text-lg leading-5">{`</>`}</div>
              <div>
                <div className="font-medium">Code Block</div>
                <div className="text-xs text-gray-500">Insert a code block</div>
              </div>
            </button>
          </div>
        )}
      </div>

      {/* React Flow Handles */}
      <Handle type="target" position={Position.Top} className="opacity-0" />
      <Handle type="source" position={Position.Bottom} className="opacity-0" />
    </div>
  );
};

export default NoteCard;
