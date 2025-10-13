'use client';

import { useState } from 'react';
import { MessageSquare, StickyNote, FileText, Settings, Sparkles, Undo2, Redo2 } from 'lucide-react';
import ColorPicker from './ColorPicker';

interface SidebarProps {
  onCreateCard: (type: 'conversation' | 'note' | 'template', color?: string) => void;
  onOpenSettings?: () => void;
  onUndo?: () => void;
  onRedo?: () => void;
  canUndo?: boolean;
  canRedo?: boolean;
}

const CARD_TYPES = [
  {
    id: 'conversation' as const,
    icon: MessageSquare,
    title: 'Conversación',
    description: 'Nueva conversación con IA',
    color: 'text-green-600',
    bgColor: 'bg-green-50',
    hoverColor: 'hover:bg-green-100'
  },
  {
    id: 'note' as const,
    icon: StickyNote,
    title: 'Nota',
    description: 'Nota rápida',
    color: 'text-yellow-600',
    bgColor: 'bg-yellow-50',
    hoverColor: 'hover:bg-yellow-100'
  },
  {
    id: 'template' as const,
    icon: FileText,
    title: 'Template',
    description: 'Plantilla reutilizable',
    color: 'text-purple-600',
    bgColor: 'bg-purple-50',
    hoverColor: 'hover:bg-purple-100'
  }
];

export default function Sidebar({ 
  onCreateCard, 
  onOpenSettings, 
  onUndo, 
  onRedo, 
  canUndo = false, 
  canRedo = false 
}: SidebarProps) {
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);
  const [showColorPicker, setShowColorPicker] = useState(false);

  const handleCardClick = (type: 'conversation' | 'note' | 'template') => {
    if (type === 'note') {
      setShowColorPicker(true);
    } else {
      onCreateCard(type);
    }
  };

  const handleColorSelect = (color: string) => {
    onCreateCard('note', color);
  };

  return (
    <>
      <div className="fixed left-0 top-0 h-full bg-white border-r border-gray-200 shadow-sm z-40 w-16 flex flex-col">
        {/* Logo/Brand */}
        <div className="p-3 border-b border-gray-100">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
        </div>

        {/* Card creation tools */}
        <div className="py-4">
          {CARD_TYPES.map((type) => {
            const Icon = type.icon;
            const isHovered = hoveredItem === type.id;
            
            return (
              <div key={type.id} className="relative px-2 mb-2">
                <button
                  onClick={() => handleCardClick(type.id)}
                  onMouseEnter={() => setHoveredItem(type.id)}
                  onMouseLeave={() => setHoveredItem(null)}
                  className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-200 ${type.bgColor} ${type.hoverColor}`}
                >
                  <Icon className={`w-5 h-5 ${type.color}`} />
                </button>
                
                {/* Tooltip */}
                {isHovered && (
                  <div className="absolute left-16 top-0 ml-2 z-50">
                    <div className="bg-gray-900 text-white px-3 py-2 rounded-lg shadow-lg whitespace-nowrap">
                      <div className="font-medium text-sm">{type.title}</div>
                      <div className="text-xs text-gray-300">{type.description}</div>
                      <div className="absolute left-0 top-1/2 transform -translate-y-1/2 -translate-x-1">
                        <div className="w-2 h-2 bg-gray-900 rotate-45"></div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          {/* Settings y otros botones - resto del código igual */}
          <div className="px-2 py-2 border-t border-gray-100">
            <div className="relative mb-2">
              <button
                onClick={onOpenSettings}
                onMouseEnter={() => setHoveredItem('settings')}
                onMouseLeave={() => setHoveredItem(null)}
                className="w-12 h-12 rounded-xl flex items-center justify-center bg-gray-50 hover:bg-gray-100 transition-all duration-200"
              >
                <Settings className="w-5 h-5 text-gray-600" />
              </button>
              
              {/* Settings tooltip */}
              {hoveredItem === 'settings' && (
                <div className="absolute left-16 top-0 ml-2 z-50">
                  <div className="bg-gray-900 text-white px-3 py-2 rounded-lg shadow-lg whitespace-nowrap">
                    <div className="font-medium text-sm">Configuración</div>
                    <div className="text-xs text-gray-300">Personalizar canvas</div>
                    <div className="absolute left-0 top-1/2 transform -translate-y-1/2 -translate-x-1">
                      <div className="w-2 h-2 bg-gray-900 rotate-45"></div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Undo */}
            <div className="relative mb-2">
              <button
                onClick={onUndo}
                onMouseEnter={() => setHoveredItem('undo')}
                onMouseLeave={() => setHoveredItem(null)}
                disabled={!canUndo}
                className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-200 ${
                  canUndo 
                    ? 'bg-blue-50 hover:bg-blue-100 text-blue-600' 
                    : 'bg-gray-50 text-gray-300 cursor-not-allowed'
                }`}
              >
                <Undo2 className="w-5 h-5" />
              </button>
              
              {/* Undo tooltip */}
              {hoveredItem === 'undo' && (
                <div className="absolute left-16 top-0 ml-2 z-50">
                  <div className="bg-gray-900 text-white px-3 py-2 rounded-lg shadow-lg whitespace-nowrap">
                    <div className="font-medium text-sm">Deshacer</div>
                    <div className="text-xs text-gray-300">
                      {canUndo ? 'Ctrl/Cmd + Z' : 'Sin cambios que deshacer'}
                    </div>
                    <div className="absolute left-0 top-1/2 transform -translate-y-1/2 -translate-x-1">
                      <div className="w-2 h-2 bg-gray-900 rotate-45"></div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Redo */}
            <div className="relative">
              <button
                onClick={onRedo}
                onMouseEnter={() => setHoveredItem('redo')}
                onMouseLeave={() => setHoveredItem(null)}
                disabled={!canRedo}
                className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-200 ${
                  canRedo 
                    ? 'bg-blue-50 hover:bg-blue-100 text-blue-600' 
                    : 'bg-gray-50 text-gray-300 cursor-not-allowed'
                }`}
              >
                <Redo2 className="w-5 h-5" />
              </button>
              
              {/* Redo tooltip */}
              {hoveredItem === 'redo' && (
                <div className="absolute left-16 top-0 ml-2 z-50">
                  <div className="bg-gray-900 text-white px-3 py-2 rounded-lg shadow-lg whitespace-nowrap">
                    <div className="font-medium text-sm">Rehacer</div>
                    <div className="text-xs text-gray-300">
                      {canRedo ? 'Ctrl/Cmd + Shift + Z' : 'Sin cambios que rehacer'}
                    </div>
                    <div className="absolute left-0 top-1/2 transform -translate-y-1/2 -translate-x-1">
                      <div className="w-2 h-2 bg-gray-900 rotate-45"></div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Flex spacer para llenar el resto del espacio */}
        <div className="flex-1"></div>
      </div>

      {/* Color Picker */}
      <ColorPicker 
        isOpen={showColorPicker}
        onClose={() => setShowColorPicker(false)}
        onColorSelect={handleColorSelect}
      />
    </>
  );
}