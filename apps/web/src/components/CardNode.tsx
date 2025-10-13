'use client';

import { useState, useRef, useEffect } from 'react';
import { Handle, Position } from 'reactflow';
import { MessageSquare, StickyNote, FileText, Trash2, Plus } from 'lucide-react';

interface Message {
  id: string;
  question: string;
  answer: string;
  timestamp: Date;
}

interface CardNodeData {
  title: string;
  content: string;
  type: 'conversation' | 'note' | 'template';
  color?: string;
  messages?: Message[];
}

interface CardNodeProps {
  data: CardNodeData;
  id: string;
  selected?: boolean;
}

export default function CardNode({ data, id, selected }: CardNodeProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(data.title);
  const [content, setContent] = useState(data.content);
  const [messages, setMessages] = useState<Message[]>(data.messages || []);
  const [currentQuestion, setCurrentQuestion] = useState('');
  const [isLoadingResponse, setIsLoadingResponse] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (isEditing && textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [isEditing]);

  const getIcon = () => {
    switch (data.type) {
      case 'conversation': return <MessageSquare className="w-4 h-4" />;
      case 'note': return <StickyNote className="w-4 h-4" />;
      case 'template': return <FileText className="w-4 h-4" />;
    }
  };

  const getTypeLabel = () => {
    switch (data.type) {
      case 'conversation': return 'Conversación';
      case 'note': return 'Nota';
      case 'template': return 'Template';
      default: return 'Desconocido';
    }
  };

  const handleDoubleClick = () => {
    setIsEditing(true);
  };

  const handleSave = () => {
    setIsEditing(false);
    // Aquí actualizarías los datos del nodo
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && e.ctrlKey) {
      handleSave();
    } else if (e.key === 'Escape') {
      setIsEditing(false);
      setTitle(data.title);
      setContent(data.content);
    }
  };

  const handleSubmitQuestion = async () => {
    if (!currentQuestion.trim()) return;

    const newMessage: Message = {
      id: Date.now().toString(),
      question: currentQuestion,
      answer: '',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, newMessage]);
    setIsLoadingResponse(true);
    
    // Simular llamada a IA
    setTimeout(() => {
      setMessages(prev => 
        prev.map(msg => 
          msg.id === newMessage.id 
            ? { ...msg, answer: `Respuesta simulada para: "${currentQuestion}"\n\nEsta sería la respuesta de la IA basada en tu pregunta específica.` }
            : msg
        )
      );
      setIsLoadingResponse(false);
    }, 2000);

    setCurrentQuestion('');
  };

  const handleChatKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmitQuestion();
    }
  };

  // Estilo específico para conversaciones tipo chat
  if (data.type === 'conversation') {
    return (
      <div className="relative">
        {/* Handles para conectores */}
        <Handle
          type="target"
          position={Position.Top}
          className="w-3 h-3 bg-gray-400 border-2 border-white"
        />
        <Handle
          type="source"
          position={Position.Bottom}
          className="w-3 h-3 bg-gray-400 border-2 border-white"
        />
        <Handle
          type="target"
          position={Position.Left}
          className="w-3 h-3 bg-gray-400 border-2 border-white"
        />
        <Handle
          type="source"
          position={Position.Right}
          className="w-3 h-3 bg-gray-400 border-2 border-white"
        />
        
        {/* Chat Card */}
        <div
          className={`bg-white rounded-lg shadow-md border transition-all duration-200 cursor-pointer group ${
            selected ? 'border-blue-400 shadow-lg' : 'border-gray-200 hover:border-gray-300'
          }`}
          style={{ 
            width: '450px', 
            height: '600px',
            display: 'flex',
            flexDirection: 'column'
          }}
        >
          {/* Header - Fijo */}
          <div 
            className="flex items-center justify-between p-3 border-b bg-gray-50 rounded-t-lg flex-shrink-0"
          >
            <div className="flex items-center space-x-2">
              <MessageSquare className="w-4 h-4 text-blue-600" />
              <span className="text-sm font-medium text-gray-700">
                Chat Card {messages.length > 0 ? `(${messages.length} mensajes)` : ''}
              </span>
            </div>
            
            <button
              className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 p-1 hover:bg-gray-200 rounded"
              onClick={(e) => {
                e.stopPropagation();
                // Función de eliminar
              }}
            >
              <Trash2 className="w-4 h-4 text-gray-500" />
            </button>
          </div>

          {/* Messages Container */}
          <div className="flex-1 overflow-y-auto p-3 min-h-0">
            {messages.length === 0 ? (
              <div className="flex items-center justify-center h-full text-gray-400">
                <div className="text-center">
                  <MessageSquare className="w-12 h-12 mx-auto mb-3 opacity-30" />
                  <p className="text-sm">Escribe tu primera pregunta abajo</p>
                  <p className="text-xs mt-1 opacity-75">Las respuestas aparecerán aquí</p>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {messages.map((message, index) => (
                  <div key={message.id} className="space-y-3">
                    {/* User Question */}
                    <div className="flex items-start space-x-3">
                      <div className="w-7 h-7 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                        <span className="text-xs text-white font-bold">U</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="bg-blue-50 rounded-lg p-3 break-words">
                          <p className="text-sm text-gray-800 leading-relaxed">{message.question}</p>
                        </div>
                        <div className="text-xs text-gray-400 mt-1">
                          {message.timestamp.toLocaleTimeString()}
                        </div>
                      </div>
                    </div>

                    {/* AI Answer */}
                    <div className="flex items-start space-x-3 ml-2">
                      <div className="w-7 h-7 bg-gradient-to-br from-purple-500 to-blue-500 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                        <span className="text-xs text-white font-bold">AI</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        {message.answer ? (
                          <div className="bg-gray-50 rounded-lg p-3 break-words">
                            <div className="text-sm text-gray-700 space-y-2 leading-relaxed">
                              {message.answer.split('\n\n').map((paragraph, i) => (
                                <p key={i} className="whitespace-pre-wrap">{paragraph}</p>
                              ))}
                            </div>
                          </div>
                        ) : (
                          <div className="bg-gray-50 rounded-lg p-3">
                            <div className="flex items-center space-x-2 text-gray-500">
                              <div className="animate-spin w-4 h-4 border-2 border-gray-300 border-t-blue-500 rounded-full"></div>
                              <span className="text-sm">Generando respuesta...</span>
                            </div>
                          </div>
                        )}
                        {message.answer && (
                          <div className="text-xs text-gray-400 mt-1">
                            IA • Respuesta generada
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Separator */}
                    {index < messages.length - 1 && (
                      <div className="border-t border-gray-100 my-4"></div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Input Area - Fijo */}
          <div className="border-t p-3 bg-white rounded-b-lg flex-shrink-0">
            <div className="flex items-end space-x-2">
              <div className="flex-1">
                <textarea
                  value={currentQuestion}
                  onChange={(e) => setCurrentQuestion(e.target.value)}
                  onKeyPress={handleChatKeyPress}
                  className="w-full p-3 border border-gray-200 rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all duration-200"
                  placeholder="Escribe tu pregunta aquí..."
                  rows={2}
                  disabled={isLoadingResponse}
                  style={{ maxHeight: '80px' }}
                />
              </div>
              <button
                onClick={handleSubmitQuestion}
                disabled={!currentQuestion.trim() || isLoadingResponse}
                className="px-4 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center min-w-12"
              >
                {isLoadingResponse ? (
                  <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full"></div>
                ) : (
                  <Plus className="w-4 h-4" />
                )}
              </button>
            </div>
            <div className="mt-2 text-xs text-gray-400 flex items-center justify-between">
              <span>Presiona Enter para enviar • Shift+Enter para nueva línea</span>
              {messages.length > 0 && (
                <span className="text-blue-500">{messages.length} mensaje{messages.length !== 1 ? 's' : ''}</span>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Estilo específico para notas tipo post-it
  if (data.type === 'note') {
    return (
      <div className="relative">
        {/* Handles para conectores */}
        <Handle
          type="target"
          position={Position.Top}
          className="w-3 h-3 bg-gray-400 border-2 border-white"
        />
        <Handle
          type="source"
          position={Position.Bottom}
          className="w-3 h-3 bg-gray-400 border-2 border-white"
        />
        <Handle
          type="target"
          position={Position.Left}
          className="w-3 h-3 bg-gray-400 border-2 border-white"
        />
        <Handle
          type="source"
          position={Position.Right}
          className="w-3 h-3 bg-gray-400 border-2 border-white"
        />
        
        {/* Post-it Note */}
        <div
          className={`relative w-full h-full shadow-lg transition-all duration-200 cursor-pointer group ${
            selected ? 'ring-2 ring-blue-400 ring-offset-2' : ''
          }`}
          style={{ 
            backgroundColor: data.color || '#FCD34D',
            transform: 'rotate(-1deg)',
            minWidth: '64px',
            minHeight: '64px',
          }}
          onDoubleClick={handleDoubleClick}
        >
          {/* Efecto de papel - textura superior */}
          <div 
            className="absolute inset-0 opacity-20 pointer-events-none"
            style={{
              background: `linear-gradient(45deg, transparent 48%, rgba(255,255,255,0.3) 49%, rgba(255,255,255,0.3) 51%, transparent 52%),
                          linear-gradient(-45deg, transparent 48%, rgba(255,255,255,0.1) 49%, rgba(255,255,255,0.1) 51%, transparent 52%)`
            }}
          />
          
          {/* Sombra de pegamento en la parte superior */}
          <div 
            className="absolute top-0 left-0 right-0 h-2 opacity-20 pointer-events-none"
            style={{
              background: 'linear-gradient(to bottom, rgba(0,0,0,0.1) 0%, transparent 100%)'
            }}
          />
          
          {/* Contenido de la nota */}
          <div className="relative p-2 h-full flex flex-col">
            {/* Título */}
            {isEditing ? (
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                onBlur={handleSave}
                onKeyPress={handleKeyPress}
                className="bg-transparent border-none outline-none text-xs font-medium text-gray-800 placeholder-gray-500 w-full mb-1 resize-none"
                placeholder="Título..."
                style={{ fontFamily: 'Comic Sans MS, cursive' }}
              />
            ) : (
              <h3 
                className="text-xs font-medium text-gray-800 mb-1 break-words overflow-hidden"
                style={{ fontFamily: 'Comic Sans MS, cursive' }}
              >
                {title || 'Nueva Nota'}
              </h3>
            )}
            
            {/* Contenido */}
            {isEditing ? (
              <textarea
                ref={textareaRef}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                onBlur={handleSave}
                onKeyPress={handleKeyPress}
                className="bg-transparent border-none outline-none resize-none flex-1 text-xs text-gray-700 placeholder-gray-500 min-h-0"
                placeholder="Nota..."
                style={{ fontFamily: 'Comic Sans MS, cursive' }}
              />
            ) : (
              <p 
                className="flex-1 text-xs text-gray-700 whitespace-pre-wrap break-words overflow-hidden"
                style={{ fontFamily: 'Comic Sans MS, cursive' }}
              >
                {content || 'Doble clic...'}
              </p>
            )}
          </div>
          
          {/* Efecto de curvatura en la esquina inferior derecha */}
          <div 
            className="absolute bottom-0 right-0 w-3 h-3 opacity-30 pointer-events-none"
            style={{
              background: 'radial-gradient(circle at 100% 100%, transparent 0%, transparent 70%, rgba(0,0,0,0.1) 71%, rgba(0,0,0,0.1) 100%)',
            }}
          />
          
          {/* Botón de eliminar (solo visible en hover) */}
          <button
            className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center text-xs hover:bg-red-600 z-10"
            onClick={(e) => {
              e.stopPropagation();
              // Aquí llamarías a la función de eliminar
            }}
          >
            ×
          </button>
        </div>
      </div>
    );
  }

  // Estilo normal para templates
  return (
    <div
      className={`bg-white rounded-lg shadow-md border-2 transition-all duration-200 cursor-pointer group ${
        selected ? 'border-blue-400 shadow-lg' : 'border-gray-200 hover:border-gray-300'
      }`}
      onDoubleClick={handleDoubleClick}
      style={{ width: '300px', minHeight: '200px' }}
    >
      <Handle
        type="target"
        position={Position.Top}
        className="w-3 h-3 bg-gray-400 border-2 border-white"
      />
      <Handle
        type="source"
        position={Position.Bottom}
        className="w-3 h-3 bg-gray-400 border-2 border-white"
      />
      <Handle
        type="target"
        position={Position.Left}
        className="w-3 h-3 bg-gray-400 border-2 border-white"
      />
      <Handle
        type="source"
        position={Position.Right}
        className="w-3 h-3 bg-gray-400 border-2 border-white"
      />

      {/* Header */}
      <div 
        className="flex items-center justify-between p-3 border-b"
        style={{ borderColor: data.color || '#e5e7eb' }}
      >
        <div className="flex items-center space-x-2">
          <div style={{ color: data.color }}>{getIcon()}</div>
          <span className="text-sm font-medium text-gray-600 capitalize">
            {getTypeLabel()}
          </span>
        </div>
        
        <button
          className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 p-1 hover:bg-gray-100 rounded"
          onClick={(e) => {
            e.stopPropagation();
            // Aquí llamarías a la función de eliminar
          }}
        >
          <Trash2 className="w-4 h-4 text-gray-500" />
        </button>
      </div>

      {/* Content */}
      <div className="p-4">
        {isEditing ? (
          <div className="space-y-3">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onBlur={handleSave}
              onKeyPress={handleKeyPress}
              className="w-full p-2 border border-gray-200 rounded-md text-sm font-medium"
              placeholder="Título..."
            />
            <textarea
              ref={textareaRef}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              onBlur={handleSave}
              onKeyPress={handleKeyPress}
              className="w-full p-2 border border-gray-200 rounded-md text-sm resize-none"
              rows={4}
              placeholder="Contenido..."
            />
          </div>
        ) : (
          <div className="space-y-2">
            <h3 className="text-sm font-medium text-gray-800 break-words">
              {title || `Nueva ${getTypeLabel()}`}
            </h3>
            <p className="text-xs text-gray-600 whitespace-pre-wrap break-words">
              {content || 'Haz doble clic para editar...'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
