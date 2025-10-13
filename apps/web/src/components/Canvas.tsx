'use client';

import { useState, useCallback, useEffect } from 'react';
import ReactFlow, {
  Node,
  Edge,
  addEdge,
  Connection,
  useNodesState,
  useEdgesState,
  Controls,
  Background,
  MiniMap,
  BackgroundVariant,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { User } from '@supabase/supabase-js';
import CardNode from './CardNode';
import Toolbar from './Toolbar';
import ThemeSelector from './ThemeSelector';
import { BackgroundType } from './BackgroundSelector';
import Sidebar from '@/components/Sidebar';
import Settings from '@/components/Settings';
import { Plus } from 'lucide-react'; // Cambiar de 'react-feather' a 'lucide-react'


// Definir temas disponibles
export const THEMES = {
  general: { name: 'General', color: '#6B7280', icon: '💭' },
  programming: { name: 'Programación', color: '#3B82F6', icon: '💻' },
  design: { name: 'Diseño', color: '#10B981', icon: '🎨' },
  research: { name: 'Investigación', color: '#F59E0B', icon: '🔍' },
  ideas: { name: 'Ideas', color: '#8B5CF6', icon: '💡' },
  tasks: { name: 'Tareas', color: '#EF4444', icon: '✅' },
} as const;

export type ThemeKey = keyof typeof THEMES;

const nodeTypes = {
  card: CardNode,
};

const initialNodes: Node[] = [
  {
    id: '1',
    type: 'card',
    position: { x: 250, y: 25 },
    data: {
      title: 'Bienvenido a Prompt Canvas',
      content: 'Haz clic en el botón + para crear tu primera tarjeta de conversación',
      type: 'note',
      color: '#3B82F6',
    },
  },
];

const initialEdges: Edge[] = [];

interface CanvasProps {
  user: User;
}

interface CanvasData {
  id: string;
  name: string;
  nodes: Node[];
  edges: Edge[];
  createdAt: Date;
  updatedAt: Date;
}

export default function Canvas({ user }: CanvasProps) {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const [pendingConnection, setPendingConnection] = useState<Connection | null>(null);
  const [backgroundType, setBackgroundType] = useState<BackgroundType>('white-solid');
  const [showSettings, setShowSettings] = useState(false);

  const [canvases, setCanvases] = useState<CanvasData[]>([]);
  const [currentCanvasId, setCurrentCanvasId] = useState<string | null>(null);
  const [showCanvasList, setShowCanvasList] = useState(false);

  const currentCanvas = canvases.find(c => c.id === currentCanvasId);

  const createNewCanvas = () => {
    const newCanvas: CanvasData = {
      id: Date.now().toString(),
      name: `Chat ${canvases.length + 1}`,
      nodes: [],
      edges: [],
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    setCanvases(prev => [...prev, newCanvas]);
    setCurrentCanvasId(newCanvas.id);
    setNodes([]);
    setEdges([]);
  };

  const switchCanvas = (canvasId: string) => {
    const canvas = canvases.find(c => c.id === canvasId);
    if (canvas) {
      setCurrentCanvasId(canvasId);
      setNodes(canvas.nodes);
      setEdges(canvas.edges);
    }
  };

  const saveCurrentCanvas = () => {
    if (currentCanvasId) {
      setCanvases(prev => 
        prev.map(canvas => 
          canvas.id === currentCanvasId
            ? { ...canvas, nodes, edges, updatedAt: new Date() }
            : canvas
        )
      );
    }
  };

  // Auto-save when nodes or edges change
  useEffect(() => {
    if (currentCanvasId) {
      saveCurrentCanvas();
    }
  }, [nodes, edges]);

  // Initialize with first canvas
  useEffect(() => {
    if (canvases.length === 0) {
      createNewCanvas();
    }
  }, []);

  const onConnect = useCallback(
    (params: Connection) => {
      setPendingConnection(params);
    },
    []
  );

  const handleThemeSelect = useCallback((theme: ThemeKey) => {
    if (pendingConnection && pendingConnection.source && pendingConnection.target) {
      const newEdge: Edge = {
        id: `edge-${Date.now()}`,
        source: pendingConnection.source,
        target: pendingConnection.target,
        sourceHandle: pendingConnection.sourceHandle,
        targetHandle: pendingConnection.targetHandle,
        data: { theme },
        style: { stroke: THEMES[theme].color, strokeWidth: 2 },
        type: 'smoothstep',
      };
      setEdges((eds) => [...eds, newEdge]);
      setPendingConnection(null);
    }
  }, [pendingConnection, setEdges]);

  const handleThemeCancel = useCallback(() => {
    setPendingConnection(null);
  }, []);

  const addCard = useCallback((type: 'conversation' | 'note' | 'template' = 'conversation', color?: string) => {
    const getCardColor = () => {
      if (type === 'conversation') return '#10B981';
      if (type === 'note') return color || '#FCD34D';
      return '#8B5CF6';
    };

    const newNode: Node = {
      id: `card-${Date.now()}`,
      type: 'card',
      position: { 
        x: Math.random() * 400 + 100, 
        y: Math.random() * 300 + 100 
      },
      data: {
        title: type === 'conversation' ? '' : 
              type === 'note' ? 'Nueva Nota' : 'Nuevo Template',
        content: '',
        type: type,
        color: getCardColor(),
      },
    };
    
    setNodes((nds) => [...nds, newNode]);
  }, [setNodes]);

  const updateNodeData = useCallback((nodeId: string, newData: any) => {
    setNodes((nds) =>
      nds.map((node) =>
        node.id === nodeId
          ? { ...node, data: { ...node.data, ...newData } }
          : node
      )
    );
  }, [setNodes]);

  const deleteNode = useCallback((nodeId: string) => {
    setNodes((nds) => nds.filter((node) => node.id !== nodeId));
    setEdges((eds) => eds.filter((edge) => 
      edge.source !== nodeId && edge.target !== nodeId
    ));
  }, [setNodes, setEdges]);

  const getBackgroundClass = () => {
    return `bg-${backgroundType}`;
  };

  const handleCreateCard = (type: 'conversation' | 'note' | 'template', color?: string) => {
    addCard(type, color);
  };

  return (
    <div className={`relative h-screen ${getBackgroundClass()}`}>
      <Sidebar 
        onCreateCard={handleCreateCard} 
        onOpenSettings={() => setShowSettings(true)}
      />
      
      <div className="absolute top-4 left-4 z-50">
        <div className="bg-white rounded-lg shadow-md border p-2">
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowCanvasList(!showCanvasList)}
              className="flex items-center space-x-2 px-3 py-1 hover:bg-gray-100 rounded"
            >
              <span className="text-sm font-medium">
                {currentCanvas?.name || 'Chat 1'}
              </span>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            
            <button
              onClick={createNewCanvas}
              className="p-1 hover:bg-gray-100 rounded"
              title="Nuevo Chat"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          {showCanvasList && (
            <div className="absolute top-full left-0 mt-1 bg-white border rounded-lg shadow-lg min-w-48 max-h-64 overflow-y-auto">
              {canvases.map(canvas => (
                <button
                  key={canvas.id}
                  onClick={() => {
                    switchCanvas(canvas.id);
                    setShowCanvasList(false);
                  }}
                  className={`w-full text-left px-3 py-2 hover:bg-gray-100 border-b last:border-b-0 ${
                    canvas.id === currentCanvasId ? 'bg-blue-50' : ''
                  }`}
                >
                  <div className="font-medium text-sm">{canvas.name}</div>
                  <div className="text-xs text-gray-500">
                    {canvas.nodes.length} tarjetas • {canvas.updatedAt.toLocaleDateString()}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="ml-16 h-full">
        <Toolbar 
          selectedNode={selectedNode}
          onDeleteNode={deleteNode}
          user={user}
          onOpenSettings={() => setShowSettings(true)}
        />
        
        {pendingConnection && (
          <ThemeSelector
            onSelectTheme={handleThemeSelect}
            onCancel={handleThemeCancel}
            position={{ x: 200, y: 200 }}
          />
        )}
        
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onNodeClick={(_, node) => setSelectedNode(node.id)}
          onPaneClick={() => setSelectedNode(null)}
          nodeTypes={nodeTypes}
          fitView
          attributionPosition="bottom-left"
        >
          <Controls />
          <MiniMap 
            nodeColor={(node) => {
              switch (node.data?.type) {
                case 'conversation': return '#10B981';
                case 'note': return '#F59E0B';
                case 'template': return '#8B5CF6';
                default: return '#6B7280';
              }
            }}
            nodeStrokeWidth={3}
            zoomable
            pannable
          />
          {backgroundType.includes('dots') && (
            <Background variant={BackgroundVariant.Dots} gap={20} size={1} />
          )}
        </ReactFlow>

        <Settings
          isOpen={showSettings}
          onClose={() => setShowSettings(false)}
          currentBackground={backgroundType}
          onBackgroundChange={setBackgroundType}
        />
      </div>
    </div>
  );
}
