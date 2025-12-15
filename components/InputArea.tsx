
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React, { useCallback, useState, useEffect } from 'react';
import { ArrowUpTrayIcon, SparklesIcon, CpuChipIcon, DocumentIcon, XMarkIcon, PlusIcon, ArchiveBoxIcon, TagIcon, ArrowPathIcon, PhotoIcon, ClipboardDocumentIcon, CodeBracketSquareIcon } from '@heroicons/react/24/outline';
import { Creation } from './CreationHistory';

interface InputAreaProps {
  onGenerate: (inputs: { description: string; mechanics: string; style: string }, files: File[]) => void;
  onRestore: (file: File) => Promise<boolean>;
  isGenerating: boolean;
  disabled?: boolean;
  dict: any;
}

// Hacker / Demoscene Tags
const TAGS_DESCRIPTION = [
    "Mega Demo", "Raymarching Engine", "Voxel World", "Physics Sandbox", "Fractal Explorer", 
    "Retro FPS", "Bullet Hell", "Rhythm Game", "Space Sim", "Cyberdeck Interface", 
    "Terminal Emulator", "Dungeon Crawler", "Metroidvania", "Glitch Art Generator", 
    "Audio Synthesizer", "Tracker Music Player", "Particle Life", "Cellular Automata", 
    "Fluid Simulation", "N-Body Physics", "ASCII RPG", "Roguelike", "Tower Defense", 
    "Racing Game", "Chess AI", "Neural Network Viz", "Sorting Algorithm Viz", "Dashboard"
];

const TAGS_MECHANICS = [
    "Procedural Generation", "Destructible Terrain", "Gravity Manipulation", "Time Dilation", 
    "Boids Algorithm", "Inverse Kinematics", "Ragdoll Physics", "Stealth System", 
    "Dialogue Trees", "Crafting System", "Permadeath", "Skill Trees", "Trading Economy", 
    "Twin Stick Shooter", "Turn Based", "Real Time Strategy", "Deck Building", 
    "Touch Gestures", "Gamepad Rumble", "Motion Controls", "Voice Commands", 
    "Multi-agent System", "Pathfinding A*", "Genetic Algorithm"
];

const TAGS_STYLE = [
    "Cyberpunk", "Vaporwave", "CRT Monitor Effect", "Scanlines", "Pixel Art", "Voxel", 
    "Low Poly", "Wireframe", "Vector Graphics", "Neon Glow", "Dark Mode", "Terminal Green", 
    "Amber Phosphor", "Glitch", "Chromatic Aberration", "ASCII", "Blueprint", "Hand Drawn", 
    "Watercolor", "Noir", "Gothic", "Steampunk", "Biopunk", "Minimalist", "Flat Design", 
    "Glassmorphism", "Brutalism", "Abstract Math"
];

const TagSelector = ({ tags, onSelect }: { tags: string[], onSelect: (tag: string) => void }) => {
    return (
        <div className="flex overflow-x-auto gap-2 pb-2 pt-1 scrollbar-thin scrollbar-thumb-zinc-700 scrollbar-track-transparent mask-linear-fade">
            {tags.map((tag, idx) => (
                <button
                    key={idx}
                    onClick={() => onSelect(tag)}
                    className="flex-shrink-0 px-2 py-1 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 rounded text-[10px] text-zinc-400 hover:text-zinc-200 transition-colors whitespace-nowrap font-mono"
                >
                    &gt; {tag}
                </button>
            ))}
        </div>
    );
};

const FileIcon = ({ file }: { file: File }) => {
    if (file.type.startsWith('image/')) {
        return <img src={URL.createObjectURL(file)} alt="preview" className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" />;
    }
    if (file.type.includes('zip') || file.name.endsWith('.zip')) {
        return (
            <div className="w-full h-full flex flex-col items-center justify-center p-2 text-yellow-500 bg-zinc-900">
                <ArchiveBoxIcon className="w-8 h-8 mb-1" />
                <span className="text-[8px] text-center break-all leading-tight text-zinc-400 font-mono">ARCHIVE</span>
            </div>
        );
    }
    if (file.type.includes('pdf')) {
        return (
            <div className="w-full h-full flex flex-col items-center justify-center p-2 text-red-500 bg-zinc-900">
                <DocumentIcon className="w-8 h-8 mb-1" />
                <span className="text-[8px] text-center break-all leading-tight text-zinc-400 font-mono">PDF</span>
            </div>
        );
    }
    return (
        <div className="w-full h-full flex flex-col items-center justify-center p-2 text-zinc-500 bg-zinc-900">
            <DocumentIcon className="w-8 h-8 mb-1" />
            <span className="text-[8px] text-center break-all leading-tight font-mono">{file.name.split('.').pop()?.toUpperCase()}</span>
        </div>
    );
};

export const InputArea: React.FC<InputAreaProps> = ({ onGenerate, onRestore, isGenerating, disabled = false, dict }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [inputs, setInputs] = useState({ description: '', mechanics: '', style: '' });
  const [isRestoring, setIsRestoring] = useState(false);
  
  // Mode determines the view. If we have files OR the user has explicitly clicked "Expand" to write a lot, we go to form mode.
  // However, we now support writing directly in the initial mode.
  const [expandedMode, setExpandedMode] = useState(false);
  
  const mode = (files.length > 0 || expandedMode) ? 'form' : 'initial';

  const handleFiles = async (fileList: FileList | null | File[]) => {
    if (!fileList || (fileList instanceof FileList && fileList.length === 0) || (Array.isArray(fileList) && fileList.length === 0)) return;
    const newFiles = Array.isArray(fileList) ? fileList : Array.from(fileList);
    
    // Check if the first file is a Project Restore candidate
    const firstFile = newFiles[0];
    const isProjectFile = firstFile.name.endsWith('.json') || firstFile.name.endsWith('.html');
    
    if (isProjectFile && files.length === 0) {
        setIsRestoring(true);
        try {
            const success = await onRestore(firstFile);
            setIsRestoring(false);
            if (success) return; 
        } catch (e) {
            console.error("Auto-restore failed, treating as attachment", e);
            setIsRestoring(false);
        }
    }

    setFiles(prev => [...prev, ...newFiles]);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleFiles(e.target.files);
    e.target.value = '';
  };

  const handleRemoveFile = (index: number) => {
      setFiles(prev => prev.filter((_, i) => i !== index));
      if (files.length <= 1 && !inputs.description && !inputs.mechanics && !inputs.style) {
          setExpandedMode(false);
      }
  };

  const handleDrop = useCallback((e: React.DragEvent<HTMLElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (disabled || isGenerating || isRestoring) return;
    handleFiles(e.dataTransfer.files);
  }, [disabled, isGenerating, isRestoring]);

  const handleDragOver = useCallback((e: React.DragEvent<HTMLElement>) => {
    e.preventDefault();
    if (!disabled && !isGenerating && !isRestoring) {
        setIsDragging(true);
    }
  }, [disabled, isGenerating, isRestoring]);

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLElement>) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleSubmit = () => {
      onGenerate(inputs, files);
      if (!expandedMode) {
          // If we were in initial mode, clear inputs after generate (optional, but good for UX)
          setInputs({ description: '', mechanics: '', style: '' });
      }
  };

  const addTag = (field: 'description' | 'mechanics' | 'style', tag: string) => {
      setInputs(prev => {
          const current = prev[field];
          const separator = current.length > 0 ? ', ' : '';
          return { ...prev, [field]: current + separator + tag };
      });
  };

  // Paste Handler
  useEffect(() => {
    const handleGlobalPaste = (e: ClipboardEvent) => {
        if (disabled || isGenerating || isRestoring) return;
        
        const isFocusingInput = e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLInputElement;

        if (e.clipboardData && e.clipboardData.files.length > 0) {
            e.preventDefault();
            handleFiles(Array.from(e.clipboardData.files));
        }
    };

    window.addEventListener('paste', handleGlobalPaste);
    return () => window.removeEventListener('paste', handleGlobalPaste);
  }, [disabled, isGenerating, isRestoring]);

  const handlePasteClick = async () => {
      try {
          const items = await navigator.clipboard.read();
          const newFiles: File[] = [];
          
          for (const item of items) {
              const imageType = item.types.find(type => type.startsWith('image/'));
              if (imageType) {
                  const blob = await item.getType(imageType);
                  const file = new File([blob], `pasted_image_${Date.now()}.${imageType.split('/')[1]}`, { type: imageType });
                  newFiles.push(file);
              }
          }
          
          if (newFiles.length > 0) {
              handleFiles(newFiles);
          } else {
              alert("No images found in clipboard. Try using Ctrl+V directly.");
          }
      } catch (err) {
          console.warn("Clipboard read failed (likely permissions), asking user to use shortcut", err);
          alert("Clipboard access is restricted by the browser. Please use the keyboard shortcut Ctrl+V to paste.");
      }
  };

  if (mode === 'form') {
      return (
        <div className="w-full h-full bg-[#18181b] rounded-xl border border-zinc-700 flex flex-col overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-300">
            <div className="flex-1 p-6 overflow-y-auto scrollbar-thin scrollbar-thumb-zinc-700">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 h-full">
                    {/* Left Col: Inputs */}
                    <div className="space-y-5 flex flex-col justify-center">
                        <div className="group">
                            <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2 group-focus-within:text-blue-400 transition-colors flex justify-between font-mono">
                                <span>{dict.input_desc_label}</span>
                                <CodeBracketSquareIcon className="w-3 h-3" />
                            </label>
                            <textarea 
                                value={inputs.description}
                                onChange={(e) => setInputs({...inputs, description: e.target.value})}
                                placeholder={dict.input_desc_placeholder}
                                className="w-full bg-zinc-900/50 border border-zinc-700 rounded-lg p-3 text-sm text-white placeholder-zinc-600 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none resize-none h-20 transition-all font-mono"
                            />
                            <TagSelector tags={TAGS_DESCRIPTION} onSelect={(t) => addTag('description', t)} />
                        </div>
                        <div className="group">
                            <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2 group-focus-within:text-blue-400 transition-colors flex justify-between font-mono">
                                <span>{dict.input_mech_label}</span>
                                <CodeBracketSquareIcon className="w-3 h-3" />
                            </label>
                            <textarea 
                                value={inputs.mechanics}
                                onChange={(e) => setInputs({...inputs, mechanics: e.target.value})}
                                placeholder={dict.input_mech_placeholder}
                                className="w-full bg-zinc-900/50 border border-zinc-700 rounded-lg p-3 text-sm text-white placeholder-zinc-600 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none resize-none h-20 transition-all font-mono"
                            />
                             <TagSelector tags={TAGS_MECHANICS} onSelect={(t) => addTag('mechanics', t)} />
                        </div>
                        <div className="group">
                            <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2 group-focus-within:text-blue-400 transition-colors flex justify-between font-mono">
                                <span>{dict.input_style_label}</span>
                                <CodeBracketSquareIcon className="w-3 h-3" />
                            </label>
                            <textarea 
                                value={inputs.style}
                                onChange={(e) => setInputs({...inputs, style: e.target.value})}
                                placeholder={dict.input_style_placeholder}
                                className="w-full bg-zinc-900/50 border border-zinc-700 rounded-lg p-3 text-sm text-white placeholder-zinc-600 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none resize-none h-20 transition-all font-mono"
                            />
                             <TagSelector tags={TAGS_STYLE} onSelect={(t) => addTag('style', t)} />
                        </div>
                    </div>

                    {/* Right Col: Files Preview */}
                    <div className="bg-zinc-900/30 rounded-xl border border-zinc-800 p-5 flex flex-col h-full max-h-[600px]">
                        <div className="flex justify-between items-center mb-4">
                            <span className="text-xs font-bold text-zinc-500 uppercase tracking-wider font-mono">Binary Assets: {files.length}</span>
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={handlePasteClick}
                                    className="cursor-pointer text-zinc-400 hover:text-white hover:bg-zinc-800 px-3 py-1.5 rounded-md text-xs font-bold flex items-center gap-1.5 transition-all"
                                    title="Paste from Clipboard (Ctrl+V)"
                                >
                                    <ClipboardDocumentIcon className="w-3.5 h-3.5" />
                                    <span>Paste</span>
                                </button>
                                <label className="cursor-pointer text-blue-400 hover:text-blue-300 hover:bg-blue-400/10 px-3 py-1.5 rounded-md text-xs font-bold flex items-center gap-1.5 transition-all">
                                    <PlusIcon className="w-3.5 h-3.5" />
                                    Add
                                    <input type="file" multiple className="hidden" onChange={handleFileChange} />
                                </label>
                            </div>
                        </div>
                        <div className="grid grid-cols-3 md:grid-cols-3 gap-3 overflow-y-auto pr-1 flex-1 content-start">
                            {files.map((file, idx) => (
                                <div key={idx} className="relative group aspect-square bg-zinc-800 rounded-lg border border-zinc-700 overflow-hidden shadow-sm hover:shadow-md transition-all hover:border-zinc-500">
                                    <button 
                                        onClick={() => handleRemoveFile(idx)}
                                        className="absolute top-1 right-1 bg-black/60 hover:bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-all z-20 backdrop-blur-sm"
                                        title="Remove"
                                    >
                                        <XMarkIcon className="w-3 h-3" />
                                    </button>
                                    <FileIcon file={file} />
                                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <p className="text-[9px] text-white truncate text-center font-mono">{file.name}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
            
            {/* Action Bar */}
            <div className="p-5 border-t border-zinc-800 bg-zinc-800/50 flex justify-between items-center">
                <button
                    onClick={() => { setFiles([]); setExpandedMode(false); }}
                    className="text-xs text-zinc-500 hover:text-zinc-300 px-3 py-2 rounded hover:bg-zinc-700/50 transition-colors font-mono"
                >
                    [CANCEL]
                </button>
                <button
                    onClick={handleSubmit}
                    disabled={isGenerating}
                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 disabled:bg-zinc-700 disabled:cursor-not-allowed text-white font-bold py-2.5 px-8 rounded-lg transition-all shadow-lg hover:shadow-blue-500/25 active:scale-95 font-mono tracking-wide"
                >
                    {isGenerating ? (
                        <CpuChipIcon className="w-5 h-5 animate-spin" />
                    ) : (
                        <SparklesIcon className="w-5 h-5" />
                    )}
                    {isGenerating ? "COMPILING..." : "EXECUTE"}
                </button>
            </div>
        </div>
      );
  }

  // Initial Drop Zone Mode
  return (
    <div className="w-full h-full flex flex-col">
      <div 
        className={`flex-1 relative group transition-all duration-300 ${isDragging ? 'scale-[1.01]' : ''}`}
      >
        <div
          className={`
            relative flex flex-col items-center justify-center
            h-full min-h-[16rem]
            bg-zinc-900/30 
            backdrop-blur-sm
            rounded-xl border-2 border-dashed
            overflow-hidden
            transition-all duration-300
            ${isDragging 
              ? 'border-blue-500 bg-zinc-900/50 shadow-[inset_0_0_20px_rgba(59,130,246,0.1)]' 
              : 'border-zinc-800 hover:border-zinc-600 hover:bg-zinc-900/60'
            }
            ${isGenerating || isRestoring ? 'pointer-events-none opacity-50' : ''}
          `}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
            {/* Technical Grid Background */}
            <div className="absolute inset-0 opacity-[0.03] pointer-events-none" 
                 style={{backgroundImage: 'linear-gradient(#ffffff 1px, transparent 1px), linear-gradient(90deg, #ffffff 1px, transparent 1px)', backgroundSize: '32px 32px'}}>
            </div>
            
            <div className="relative z-10 flex flex-col items-center text-center space-y-6 p-6 w-full max-w-3xl">
                
                {/* Icon Circle */}
                <div className={`relative w-20 h-20 rounded-3xl flex items-center justify-center transition-transform duration-500 ${isDragging ? 'scale-110' : 'group-hover:-translate-y-2'}`}>
                    <div className={`absolute inset-0 rounded-3xl bg-zinc-800 border border-zinc-700 shadow-2xl flex items-center justify-center ${isGenerating || isRestoring ? 'animate-pulse' : ''}`}>
                        {isGenerating || isRestoring ? (
                            <ArrowPathIcon className="w-10 h-10 text-blue-400 animate-spin" />
                        ) : (
                            <ArrowUpTrayIcon className={`w-10 h-10 text-zinc-400 transition-all duration-300 ${isDragging ? '-translate-y-1 text-blue-400' : ''}`} />
                        )}
                    </div>
                </div>

                <div className="w-full space-y-4">
                    <h3 className="text-2xl md:text-4xl text-zinc-100 font-bold tracking-tighter">
                        <span className="text-transparent bg-clip-text bg-gradient-to-br from-white to-zinc-500">{isRestoring ? 'DECOMPILING PROJECT...' : "INITIALIZE PROJECT"}</span>
                    </h3>
                    
                    {/* Main Text Input on Landing */}
                    {!isRestoring && (
                        <div className="w-full max-w-xl mx-auto relative group/input">
                            <div className="absolute inset-0 bg-blue-500/10 rounded-lg blur opacity-0 group-focus-within/input:opacity-100 transition-opacity"></div>
                            <textarea
                                value={inputs.description}
                                onChange={(e) => setInputs(prev => ({...prev, description: e.target.value}))}
                                placeholder="> Enter system parameters (description) or Drag & Drop assets..."
                                className="w-full bg-zinc-950/80 border border-zinc-700 rounded-lg p-4 text-sm md:text-base text-zinc-100 placeholder-zinc-500 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none resize-none h-24 md:h-32 transition-all font-mono shadow-inner"
                                disabled={isGenerating || isRestoring}
                            />
                            
                            {/* Quick Action Buttons inside the input area context */}
                            <div className="absolute bottom-3 right-3 flex gap-2">
                                <button
                                    onClick={() => setExpandedMode(true)}
                                    className="p-1.5 rounded hover:bg-zinc-800 text-zinc-500 hover:text-blue-400 transition-colors"
                                    title="Advanced Options"
                                >
                                    <CodeBracketSquareIcon className="w-5 h-5" />
                                </button>
                                {(inputs.description.length > 0) && (
                                    <button
                                        onClick={handleSubmit}
                                        className="bg-blue-600 hover:bg-blue-500 text-white px-3 py-1 rounded text-xs font-bold font-mono tracking-wide animate-in zoom-in"
                                    >
                                        RUN
                                    </button>
                                )}
                            </div>
                        </div>
                    )}
                    
                    <p className="text-zinc-500 text-sm font-mono tracking-tight">
                        {isRestoring ? 'Analyzing binary structure...' : "Accepts: Images, Archives, Data, Text"}
                    </p>

                    <div className="flex items-center justify-center gap-4 pt-2">
                        <label className="cursor-pointer bg-zinc-800 hover:bg-zinc-700 text-zinc-300 px-4 py-2 rounded text-xs font-bold transition-all border border-zinc-700 hover:border-zinc-500 font-mono flex items-center gap-2">
                            <PlusIcon className="w-4 h-4" />
                            LOAD FILES
                            <input
                                type="file"
                                multiple
                                className="hidden"
                                onChange={handleFileChange}
                                disabled={isGenerating || disabled || isRestoring}
                            />
                        </label>
                        <button
                            type="button"
                            onClick={(e) => { e.preventDefault(); handlePasteClick(); }}
                            className="bg-zinc-800 hover:bg-zinc-700 text-zinc-300 px-4 py-2 rounded text-xs font-bold transition-all border border-zinc-700 hover:border-zinc-500 font-mono flex items-center gap-2"
                        >
                            <ClipboardDocumentIcon className="w-4 h-4" />
                            PASTE (CTRL+V)
                        </button>
                    </div>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};
