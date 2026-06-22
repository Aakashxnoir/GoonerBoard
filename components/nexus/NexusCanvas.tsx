"use client";

import React, { useRef, useCallback } from "react";
import {
  ReactFlow,
  ReactFlowProvider,
  Background,
  BackgroundVariant,
  MiniMap,
  useReactFlow,
  Panel,
  applyNodeChanges,
  applyEdgeChanges,
  type NodeChange,
  type EdgeChange,
  type Connection,
  type Edge,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { useParams } from "next/navigation";
import { type CustomNode, type CanvasNodeData } from "@/store/canvasStore";
import {
  useUpdateMyPresence,
  useStorage,
  useMutation,
  type Storage,
} from "@/lib/liveblocks";

import { NexusTextNode }       from "./nodes/NexusTextNode";
import { NexusTodoNode }       from "./nodes/NexusTodoNode";
import { NexusTableNode }      from "./nodes/NexusTableNode";
import { NexusSocialLinkNode } from "./nodes/NexusSocialLinkNode";
import { NexusDocNode }        from "./nodes/NexusDocNode";
import { NexusImageNode }      from "./nodes/NexusImageNode";

import {
  Plus, Minus, Maximize2,
  FileText, Notebook, CheckSquare, Grid, Link2,
  Trash2, HelpCircle, Image as ImageIcon,
} from "lucide-react";

const SERVER_ACCENTS: Record<string, string> = {
  "rizz-hq":   "#EF4444",
  "sigma-lab": "#22C55E",
  "the-void":  "#A855F7",
  "my-space":  "#F59E0B",
};

const nodeTypes = {
  textNode:       NexusTextNode,
  todoNode:       NexusTodoNode,
  tableNode:      NexusTableNode,
  socialLinkNode: NexusSocialLinkNode,
  docNode:        NexusDocNode,
  imageNode:      NexusImageNode,
};

const nodeTypesList = [
  { type: "textNode",       label: "Text Note",    description: "Markdown text notepad",    icon: FileText },
  { type: "docNode",        label: "Doc Editor",   description: "Rich document formatting", icon: Notebook },
  { type: "todoNode",       label: "Todo List",    description: "Task checklist & status",  icon: CheckSquare },
  { type: "tableNode",      label: "Data Grid",    description: "Matrix layout datasheet",  icon: Grid },
  { type: "socialLinkNode", label: "Social Embed", description: "Quick link card preview",  icon: Link2 },
  { type: "imageNode",      label: "Image Frame",  description: "Upload local or web images", icon: ImageIcon },
];

function CanvasInner() {
  const params    = useParams();
  const serverId  = (params?.serverId as string) || "the-void";
  const accent    = SERVER_ACCENTS[serverId] ?? "#A855F7";

  const nodes = useStorage((root: Storage) => root.nodes) ?? [];
  const edges = useStorage((root: Storage) => root.edges) ?? [];

  const onNodesChange = useMutation(
    ({ storage }, changes: NodeChange<CustomNode>[]) => {
      const list = storage.get("nodes");
      const next = applyNodeChanges(changes, list.toArray());
      list.clear();
      next.forEach((n) => list.push(n as CustomNode));
    }, []
  );

  const onEdgesChange = useMutation(
    ({ storage }, changes: EdgeChange[]) => {
      const list = storage.get("edges");
      const next = applyEdgeChanges(changes, list.toArray());
      list.clear();
      next.forEach((e) => list.push(e));
    }, []
  );

  const onConnect = useMutation(
    ({ storage }, connection: Connection) => {
      const list = storage.get("edges");
      const newEdge: Edge = {
        ...connection,
        id:       `e-${connection.source}-${connection.target}-${Date.now()}`,
        animated: true,
        style:    { stroke: accent, strokeWidth: 1.5 },
      };
      list.push(newEdge);
    }, [accent]
  );

  const addNode = useMutation(
    ({ storage }, type: CustomNode["type"], x: number, y: number) => {
      const list = storage.get("nodes");
      const id   = `${type}-${Date.now()}`;
      let data: CanvasNodeData = {};

      switch (type) {
        case "textNode":
          data = { title: "Text Note", text: "Start typing your ideas here..." };
          break;
        case "todoNode":
          data = { title: "Task List", items: [{ id: "1", text: "First task", completed: false }] };
          break;
        case "tableNode":
          data = { title: "Data Grid", headers: ["Name", "Status"], rows: [["Task Item", "Pending"]] };
          break;
        case "socialLinkNode":
          data = { url: "", loaded: false };
          break;
        case "docNode":
          data = {
            title:     "Untitled Document",
            content:   "<h1>Start typing here...</h1><p>Use the toolbar to format. Auto-saves as you type.</p>",
            lastSaved: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          };
          break;
        case "imageNode":
          data = {
            title: "Image Frame",
            url: "",
            description: "",
          };
          break;
      }

      list.push({ id, type, position: { x, y }, data } as CustomNode);
    }, []
  );

  const clearCanvas = useMutation(({ storage }) => {
    storage.get("nodes").clear();
    storage.get("edges").clear();
  }, []);

  const { zoomIn, zoomOut, fitView, screenToFlowPosition } = useReactFlow();
  const updateMyPresence = useUpdateMyPresence();
  const wrapperRef = useRef<HTMLDivElement>(null);

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!wrapperRef.current) return;
    const bounds = wrapperRef.current.getBoundingClientRect();
    updateMyPresence({ cursor: { x: e.clientX - bounds.left, y: e.clientY - bounds.top } });
  };

  const handlePointerLeave = () => updateMyPresence({ cursor: null });

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  }, []);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const type = e.dataTransfer.getData("application/reactflow");
    if (!type) return;
    const { x, y } = screenToFlowPosition({ x: e.clientX, y: e.clientY });
    addNode(type as CustomNode["type"], x, y);
  }, [screenToFlowPosition, addNode]);

  const onDragStart = (e: React.DragEvent, type: string) => {
    e.dataTransfer.setData("application/reactflow", type);
    e.dataTransfer.effectAllowed = "move";
  };

  return (
    <div className="flex h-full w-full overflow-hidden select-none" style={{ background: "var(--bg-base)" }}>

      {/* ── Left tools panel ── */}
      <aside
        className="flex flex-col shrink-0"
        style={{
          width:          "220px",
          background:     "rgba(11,13,21,0.95)",
          borderRight:    "1px solid rgba(255,255,255,0.06)",
          backdropFilter: "blur(16px)",
          zIndex:         10,
        }}
      >
        {/* Panel header */}
        <div
          className="px-4 py-3 shrink-0"
          style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}
        >
          <span className="text-[10px] font-bold uppercase tracking-widest" style={{ color: "var(--text-muted)" }}>
            Canvas Tools
          </span>
          <p className="text-[9px] mt-0.5" style={{ color: "var(--text-muted)" }}>
            Drag onto canvas to add
          </p>
        </div>

        {/* Tool list */}
        <div className="flex-1 flex flex-col gap-1.5 p-3 overflow-y-auto custom-scrollbar">
          {nodeTypesList.map((node) => {
            const Icon = node.icon;
            return (
              <div
                key={node.type}
                id={`tool-${node.type}`}
                onClick={() => addNode(node.type as CustomNode["type"], 300, 200)}
                className="flex items-center gap-3 p-2.5 rounded-xl cursor-grab active:cursor-grabbing transition-all duration-150"
                style={{
                  background: "rgba(255,255,255,0.03)",
                  border:     "1px solid rgba(255,255,255,0.06)",
                }}
                draggable
                onDragStart={(e) => onDragStart(e, node.type)}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLElement).style.background = `${accent}12`;
                  (e.currentTarget as HTMLElement).style.borderColor = `${accent}30`;
                  (e.currentTarget as HTMLElement).style.transform = "translateX(2px)";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.03)";
                  (e.currentTarget as HTMLElement).style.borderColor = "rgba(255,255,255,0.06)";
                  (e.currentTarget as HTMLElement).style.transform = "translateX(0)";
                }}
                aria-label={`Drag ${node.label} onto canvas`}
              >
                <div
                  className="p-1.5 rounded-lg shrink-0"
                  style={{ background: `${accent}15`, color: accent }}
                >
                  <Icon size={13} />
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-[11px] font-semibold text-white">{node.label}</span>
                  <span className="text-[9px] truncate" style={{ color: "var(--text-muted)" }}>
                    {node.description}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Tip */}
        <div
          className="mx-3 mb-3 p-3 rounded-xl flex items-start gap-2"
          style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.05)" }}
        >
          <HelpCircle size={11} className="shrink-0 mt-0.5" style={{ color: accent }} />
          <span className="text-[9px] leading-normal" style={{ color: "var(--text-muted)" }}>
            Drag tools onto the board, or click a tool and it will appear at the center.
          </span>
        </div>

        {/* Clear canvas */}
        <div className="px-3 pb-4">
          <button
            id="btn-clear-canvas"
            onClick={clearCanvas}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-[11px] font-semibold transition-all duration-150 cursor-pointer"
            style={{
              background: "rgba(237,66,69,0.08)",
              border:     "1px solid rgba(237,66,69,0.18)",
              color:      "#F87171",
            }}
            aria-label="Clear all canvas nodes"
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.background = "rgba(237,66,69,0.15)";
              (e.currentTarget as HTMLElement).style.borderColor = "rgba(237,66,69,0.35)";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.background = "rgba(237,66,69,0.08)";
              (e.currentTarget as HTMLElement).style.borderColor = "rgba(237,66,69,0.18)";
            }}
          >
            <Trash2 size={12} />
            Clear Canvas
          </button>
        </div>
      </aside>

      {/* ── Canvas zone ── */}
      <div
        ref={wrapperRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onDragOver={onDragOver}
        onDrop={onDrop}
        className="flex-1 h-full relative"
      >
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          nodeTypes={nodeTypes}
          fitView
          minZoom={0.1}
          maxZoom={4}
          colorMode="dark"
          proOptions={{ hideAttribution: true }}
          style={{ background: "var(--bg-base)" }}
        >
          {/* Dot grid background */}
          <Background
            color="rgba(255,255,255,0.07)"
            gap={24}
            size={1}
            variant={BackgroundVariant.Dots}
          />

          {/* Zoom controls */}
          <Panel position="bottom-left" className="m-4">
            <div
              className="flex items-center rounded-xl overflow-hidden"
              style={{
                background:     "rgba(15,17,28,0.9)",
                border:         "1px solid rgba(255,255,255,0.1)",
                backdropFilter: "blur(16px)",
                boxShadow:      "0 4px 24px rgba(0,0,0,0.4)",
              }}
            >
              {[
                { action: () => zoomIn(),   Icon: Plus,      id: "btn-zoom-in",  label: "Zoom in" },
                { action: () => zoomOut(),  Icon: Minus,     id: "btn-zoom-out", label: "Zoom out" },
                { action: () => fitView(),  Icon: Maximize2, id: "btn-fit-view", label: "Fit view" },
              ].map(({ action, Icon, id, label }, idx) => (
                <button
                  key={id}
                  id={id}
                  onClick={action}
                  className="p-2.5 transition-all duration-150 cursor-pointer flex items-center justify-center"
                  title={label}
                  aria-label={label}
                  style={{
                    color:       "var(--text-secondary)",
                    borderRight: idx < 2 ? "1px solid rgba(255,255,255,0.08)" : "none",
                  }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLElement).style.background = `${accent}15`;
                    (e.currentTarget as HTMLElement).style.color = accent;
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLElement).style.background = "transparent";
                    (e.currentTarget as HTMLElement).style.color = "var(--text-secondary)";
                  }}
                >
                  <Icon size={13} />
                </button>
              ))}
            </div>
          </Panel>

          {/* Minimap */}
          <MiniMap
            zoomable
            pannable
            nodeColor={accent}
            maskColor="rgba(7,9,16,0.7)"
            style={{ height: 90, width: 130, bottom: 20, right: 20 }}
          />
        </ReactFlow>
      </div>
    </div>
  );
}

export const NexusCanvas: React.FC = () => (
  <ReactFlowProvider>
    <CanvasInner />
  </ReactFlowProvider>
);

export default NexusCanvas;
