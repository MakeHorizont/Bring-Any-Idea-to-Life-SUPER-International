
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React, { useState } from 'react';
import { ClockIcon, ArrowRightIcon, DocumentIcon, PhotoIcon, ArchiveBoxIcon, TrashIcon, ArrowUturnLeftIcon } from '@heroicons/react/24/outline';

export interface Version {
    id: string;
    timestamp: Date;
    html: string;
    name: string;
    instruction?: string;
}

export interface Creation {
  id: string;
  name: string;
  html: string;
  originalImage?: string; // Base64 data URL
  timestamp: Date;
  versions?: Version[]; // History of changes
}

interface CreationHistoryProps {
  history: Creation[];
  archivedHistory: Creation[];
  onSelect: (creation: Creation) => void;
  onArchive: (id: string) => void;
  onRestore: (id: string) => void;
  onDelete: (id: string) => void;
  dict: any;
}

export const CreationHistory: React.FC<CreationHistoryProps> = ({ history, archivedHistory, onSelect, onArchive, onRestore, onDelete, dict }) => {
  const [tab, setTab] = useState<'active' | 'archive'>('active');
  
  const items = tab === 'active' ? history : archivedHistory;

  return (
    <div className="w-full animate-in fade-in slide-in-from-bottom-8 duration-700">
      <div className="flex items-center justify-between mb-3 px-2">
        <div className="flex items-center space-x-4">
            <button 
                onClick={() => setTab('active')}
                className={`flex items-center space-x-2 text-xs font-bold uppercase tracking-wider transition-colors ${tab === 'active' ? 'text-white border-b border-blue-500 pb-0.5' : 'text-zinc-600 hover:text-zinc-400'}`}
            >
                <ClockIcon className="w-4 h-4" />
                <span>{dict.tab_active} ({history.length})</span>
            </button>
            <button 
                onClick={() => setTab('archive')}
                className={`flex items-center space-x-2 text-xs font-bold uppercase tracking-wider transition-colors ${tab === 'archive' ? 'text-white border-b border-blue-500 pb-0.5' : 'text-zinc-600 hover:text-zinc-400'}`}
            >
                <ArchiveBoxIcon className="w-4 h-4" />
                <span>{dict.tab_archive} ({archivedHistory.length})</span>
            </button>
        </div>
      </div>
      
      {/* Horizontal Scroll Container */}
      <div className="flex overflow-x-auto space-x-4 pb-2 px-2 scrollbar-hide min-h-[140px]">
        {items.length === 0 ? (
            <div className="flex items-center justify-center w-full h-28 text-zinc-700 text-xs italic">
                Empty
            </div>
        ) : items.map((item) => {
          const isPdf = item.originalImage?.startsWith('data:application/pdf');
          // Calculate version count including current
          const versionCount = (item.versions?.length || 0) + 1;
          
          return (
            <div
              key={item.id}
              className="group flex-shrink-0 relative flex flex-col w-48 h-32 bg-zinc-900/50 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-600 rounded-lg transition-all duration-200 overflow-hidden"
            >
               {/* Main Click Area */}
               <button onClick={() => onSelect(item)} className="absolute inset-0 z-0 text-left p-4 flex flex-col h-full">
                    <div className="flex items-start justify-between mb-2">
                        <div className="p-1.5 bg-zinc-800 rounded group-hover:bg-zinc-700 transition-colors border border-zinc-700/50">
                            {isPdf ? (
                                <DocumentIcon className="w-4 h-4 text-zinc-400" />
                            ) : item.originalImage ? (
                                <PhotoIcon className="w-4 h-4 text-zinc-400" />
                            ) : (
                                <DocumentIcon className="w-4 h-4 text-zinc-400" />
                            )}
                        </div>
                        <div className="flex flex-col items-end">
                            <span className="text-[10px] font-mono text-zinc-600 group-hover:text-zinc-400">
                                {item.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                            {versionCount > 1 && (
                                <span className="text-[9px] bg-blue-500/20 text-blue-400 px-1 rounded mt-0.5">
                                    v{versionCount}
                                </span>
                            )}
                        </div>
                    </div>
                    <div className="mt-auto mb-4">
                        <h3 className="text-sm font-medium text-zinc-300 group-hover:text-white truncate pr-2">
                            {item.name}
                        </h3>
                    </div>
               </button>

               {/* Action Bar overlay on hover */}
               <div className="absolute bottom-0 left-0 right-0 h-8 bg-zinc-950/90 border-t border-zinc-800 flex items-center justify-end px-2 space-x-2 translate-y-full group-hover:translate-y-0 transition-transform duration-200 z-10">
                    {tab === 'active' ? (
                        <button 
                            onClick={(e) => { e.stopPropagation(); onArchive(item.id); }}
                            className="text-[10px] text-zinc-400 hover:text-yellow-400 flex items-center gap-1"
                            title={dict.action_archive}
                        >
                            <ArchiveBoxIcon className="w-3.5 h-3.5" />
                        </button>
                    ) : (
                        <>
                             <button 
                                onClick={(e) => { e.stopPropagation(); onRestore(item.id); }}
                                className="text-[10px] text-zinc-400 hover:text-green-400 flex items-center gap-1"
                                title={dict.action_restore}
                            >
                                <ArrowUturnLeftIcon className="w-3.5 h-3.5" />
                            </button>
                            <button 
                                onClick={(e) => { 
                                    e.stopPropagation(); 
                                    if(confirm(dict.confirm_delete)) onDelete(item.id); 
                                }}
                                className="text-[10px] text-zinc-400 hover:text-red-400 flex items-center gap-1"
                                title={dict.action_delete}
                            >
                                <TrashIcon className="w-3.5 h-3.5" />
                            </button>
                        </>
                    )}
               </div>
            </div>
          );
        })}
      </div>
      <style>{`
        .scrollbar-hide::-webkit-scrollbar {
            display: none;
        }
        .scrollbar-hide {
            -ms-overflow-style: none;
            scrollbar-width: none;
        }
      `}</style>
    </div>
  );
};
