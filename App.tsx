
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React, { useState, useEffect, useRef } from 'react';
import { Hero } from './components/Hero';
import { InputArea } from './components/InputArea';
import { LivePreview } from './components/LivePreview';
import { CreationHistory, Creation, Version } from './components/CreationHistory';
import { bringToLife, Attachment, PromptInputs } from './services/gemini';
import { ArrowUpTrayIcon, GlobeAltIcon } from '@heroicons/react/24/solid';
import { languages, dictionaries, getDictionary, LanguageCode } from './languages';

// Safe local storage wrapper to prevent app crashes
const safeLocalStorageSet = (key: string, value: string) => {
    try {
        localStorage.setItem(key, value);
    } catch (e) {
        console.warn(`Failed to save to localStorage (${key}):`, e);
        // Optional: alert user if quota exceeded
    }
};

// Helper to extract title from HTML
const extractTitleFromHtml = (html: string): string | null => {
    const match = html.match(/<title>(.*?)<\/title>/i);
    return match && match[1] ? match[1].trim() : null;
};

// Helper to check supported MIME types for Gemini API
const isSupportedFile = (file: File) => {
    const validTypes = [
        'image/', 'text/', 'audio/', 'video/', 
        'application/pdf', 'application/json', 'application/javascript', 'application/x-javascript'
    ];
    // If browser detects a supported mime type
    if (file.type && validTypes.some(t => file.type.startsWith(t))) return true;
    
    // Check extensions for common text/code files that might have missing/generic MIME types or 'application/octet-stream'
    const validExtensions = ['.md', '.txt', '.js', '.ts', '.tsx', '.jsx', '.css', '.scss', '.html', '.json', '.svg', '.xml', '.py', '.java', '.c', '.cpp', '.h', '.cs', '.php', '.rb', '.go', '.rs', '.swift', '.kt'];
    return validExtensions.some(ext => file.name.toLowerCase().endsWith(ext));
};

const App: React.FC = () => {
  const [activeCreation, setActiveCreation] = useState<Creation | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [history, setHistory] = useState<Creation[]>([]);
  const [archivedHistory, setArchivedHistory] = useState<Creation[]>([]);
  
  // Language State
  const [currentLang, setCurrentLang] = useState<LanguageCode>('en');
  const [hasSelectedLang, setHasSelectedLang] = useState(false);
  const [isLangMenuOpen, setIsLangMenuOpen] = useState(false);
  
  const [isMaximized, setIsMaximized] = useState(false);
  const importInputRef = useRef<HTMLInputElement>(null);

  const dict = getDictionary(currentLang);

  // Load history and settings from local storage
  useEffect(() => {
    const initApp = async () => {
      try {
        // 1. Load Language Preference
        const savedLang = localStorage.getItem('gemini_app_lang') as LanguageCode;
        if (savedLang && languages[savedLang]) {
            setCurrentLang(savedLang);
            setHasSelectedLang(true);
        }

        // 2. Load History
        const saved = localStorage.getItem('gemini_app_history');
        const savedArchive = localStorage.getItem('gemini_app_archive');
        
        let loadedHistory: Creation[] = [];
        if (saved) {
            const parsed = JSON.parse(saved);
            // Handle date reconstruction
            loadedHistory = parsed.map((item: any) => ({ 
                ...item, 
                timestamp: new Date(item.timestamp),
                versions: item.versions?.map((v: any) => ({...v, timestamp: new Date(v.timestamp)})) || []
            }));
            setHistory(loadedHistory);
        }

        if (savedArchive) {
            const parsed = JSON.parse(savedArchive);
            setArchivedHistory(parsed.map((item: any) => ({ 
                ...item, 
                timestamp: new Date(item.timestamp),
                versions: item.versions?.map((v: any) => ({...v, timestamp: new Date(v.timestamp)})) || []
            })));
        }

        if (loadedHistory.length === 0 && !savedArchive) {
            // Load examples if totally empty
            try {
            const exampleUrls = [
                'https://storage.googleapis.com/sideprojects-asronline/bringanythingtolife/vibecode-blog.json',
                'https://storage.googleapis.com/sideprojects-asronline/bringanythingtolife/cassette.json',
                'https://storage.googleapis.com/sideprojects-asronline/bringanythingtolife/chess.json'
            ];
            const examples = await Promise.all(exampleUrls.map(async (url) => {
                const res = await fetch(url);
                if (!res.ok) return null;
                const data = await res.json();
                return { 
                    ...data, 
                    timestamp: new Date(data.timestamp || Date.now()), 
                    id: data.id || crypto.randomUUID(),
                    versions: data.versions || []
                };
            }));
            setHistory(examples.filter((e): e is Creation => e !== null));
            } catch (e) { console.warn("Failed to load examples"); }
        }
      } catch (e) {
          console.error("Initialization error:", e);
      }
    };
    initApp();
  }, []);

  // Persistence with safety check
  useEffect(() => {
    if (history.length > 0) safeLocalStorageSet('gemini_app_history', JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    if (archivedHistory.length > 0) safeLocalStorageSet('gemini_app_archive', JSON.stringify(archivedHistory));
  }, [archivedHistory]);

  // Language Handler
  const handleLanguageSelect = (lang: LanguageCode) => {
      setCurrentLang(lang);
      setHasSelectedLang(true);
      safeLocalStorageSet('gemini_app_lang', lang);
      setIsLangMenuOpen(false);
  };

  // Archive Handlers
  const handleArchive = (id: string) => {
      const item = history.find(h => h.id === id);
      if (item) {
          setHistory(prev => prev.filter(h => h.id !== id));
          setArchivedHistory(prev => [item, ...prev]);
          if (activeCreation?.id === id) setActiveCreation(null);
      }
  };

  const handleRestore = (id: string) => {
      const item = archivedHistory.find(h => h.id === id);
      if (item) {
          setArchivedHistory(prev => prev.filter(h => h.id !== id));
          setHistory(prev => [item, ...prev]);
      }
  };

  const handleDelete = (id: string) => {
      setArchivedHistory(prev => prev.filter(h => h.id !== id));
  };

  // Helper to convert file to base64
  const fileToBase64 = (file: File): Promise<Attachment> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          const base64 = reader.result.split(',')[1];
          let mimeType = file.type;
          
          // Fix for missing/generic mime types on code/text files which might default to application/octet-stream
          if (!mimeType || mimeType === 'application/octet-stream') {
             if (/\.(ts|tsx|js|jsx|py|java|c|cpp|h|cs|rb|go|rs|php|html|css|json|md|txt)$/i.test(file.name)) {
                 mimeType = 'text/plain';
             }
          }

          resolve({
            content: base64,
            mimeType: mimeType || 'application/octet-stream'
          });
        } else {
          reject(new Error('Failed to convert file to base64'));
        }
      };
      reader.onerror = (error) => reject(error);
    });
  };

  // New logic for restoring projects directly from the input area
  const handleDirectRestore = async (file: File): Promise<boolean> => {
      return new Promise((resolve) => {
          const reader = new FileReader();
          
          reader.onload = (event) => {
              try {
                  const content = event.target?.result as string;
                  if (!content) throw new Error("Empty file");

                  if (file.name.endsWith('.html')) {
                      // Handle HTML Restore
                      const title = extractTitleFromHtml(content);
                      const name = title || file.name.replace('.html', '');
                      const importedCreation: Creation = {
                          id: crypto.randomUUID(),
                          name: name,
                          html: content,
                          timestamp: new Date(),
                          versions: []
                      };
                      setHistory(prev => [importedCreation, ...prev]);
                      setActiveCreation(importedCreation);
                      resolve(true);
                  } else {
                      // Handle JSON Restore
                      const parsed = JSON.parse(content);
                      if (parsed.html && parsed.name) {
                          const importedCreation: Creation = { 
                              ...parsed, 
                              timestamp: new Date(parsed.timestamp || Date.now()), 
                              id: parsed.id || crypto.randomUUID(),
                              versions: parsed.versions?.map((v: any) => ({...v, timestamp: new Date(v.timestamp)})) || []
                          };
                          setHistory(prev => [importedCreation, ...prev]);
                          setActiveCreation(importedCreation);
                          resolve(true);
                      } else {
                          resolve(false);
                      }
                  }
              } catch (e) {
                  console.warn("Direct restore failed (not a valid project file):", e);
                  resolve(false); 
              }
          };

          reader.onerror = () => resolve(false);
          reader.readAsText(file);
      });
  };

  const handleGenerate = async (inputs: PromptInputs, files: File[]) => {
    setIsGenerating(true);
    setActiveCreation(null);

    try {
      // Filter unsupported files to prevent API errors
      const supportedFiles = files.filter(isSupportedFile);
      const unsupportedFiles = files.filter(f => !isSupportedFile(f));

      if (unsupportedFiles.length > 0) {
          alert(`The following files were skipped because their format is not supported by the AI model: ${unsupportedFiles.map(f => f.name).join(', ')}. \n\nSupported formats: Images, PDF, Audio, Video, and Text/Code.`);
      }

      if (supportedFiles.length === 0 && !inputs.description && !inputs.mechanics && !inputs.style) {
          // If everything was filtered out and no text, stop.
           if (unsupportedFiles.length > 0) {
               setIsGenerating(false);
               return; 
           }
      }

      const attachments = await Promise.all(supportedFiles.map(fileToBase64));
      
      // Pass all inputs to Gemini
      const html = await bringToLife(inputs, attachments, undefined, undefined, languages[currentLang]);
      
      if (html) {
        // Determine Name
        let generatedName = "New Creation";
        const titleMatch = extractTitleFromHtml(html);

        if (titleMatch) {
            generatedName = titleMatch;
        } else if (inputs.description) {
            generatedName = inputs.description.split('\n')[0].substring(0, 30).trim();
        } else if (files.length > 0) {
            generatedName = files.length > 1 ? `${files.length} Files` : files[0].name.replace(/\.[^/.]+$/, "");
        }

        const thumb = attachments.find(a => a.mimeType.startsWith('image/')) || attachments[0];
        const thumbUrl = thumb ? `data:${thumb.mimeType};base64,${thumb.content}` : undefined;

        const newCreation: Creation = {
          id: crypto.randomUUID(),
          name: generatedName,
          html: html,
          originalImage: thumbUrl,
          timestamp: new Date(),
          versions: []
        };
        setActiveCreation(newCreation);
        setHistory(prev => [newCreation, ...prev]);
      }

    } catch (error) {
      console.error("Failed to generate:", error);
      alert(dict.error_generating);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleRefine = async (instruction: string, newFiles: File[], specificHtmlContext?: string) => {
    if (!activeCreation) return;
    setIsGenerating(true);
    
    try {
        // Filter unsupported files for refinement too
        const supportedFiles = newFiles.filter(isSupportedFile);
        const unsupportedFiles = newFiles.filter(f => !isSupportedFile(f));

        if (unsupportedFiles.length > 0) {
             alert(`Skipped unsupported files: ${unsupportedFiles.map(f => f.name).join(', ')}`);
        }

        const attachments = await Promise.all(supportedFiles.map(fileToBase64));
        
        // Use the HTML passed from the preview (might be an older version) or the current one
        const htmlContext = specificHtmlContext || activeCreation.html;

        // Refinement now supports attachments
        const newHtml = await bringToLife(
            { description: '', mechanics: '', style: '' }, 
            attachments, // Pass new attachments here 
            htmlContext, 
            instruction, 
            languages[currentLang]
        );

        if (newHtml) {
            let updatedName = activeCreation.name;
            const titleMatch = extractTitleFromHtml(newHtml);
            if (titleMatch) {
                updatedName = titleMatch;
            }

            // --- VERSIONING LOGIC ---
            // Create a snapshot of the state BEFORE this update (the state we refined FROM)
            const previousVersion: Version = {
                id: crypto.randomUUID(),
                timestamp: new Date(),
                html: htmlContext,
                name: activeCreation.name, // The name it had at that time
                instruction: instruction
            };

            const updatedCreation: Creation = {
                ...activeCreation,
                html: newHtml,
                name: updatedName,
                timestamp: new Date(),
                versions: [...(activeCreation.versions || []), previousVersion] // Append to history
            };

            setActiveCreation(updatedCreation);
            setHistory(prev => prev.map(c => c.id === updatedCreation.id ? updatedCreation : c));
        }
    } catch (error) {
        console.error("Refinement failed", error);
        alert(dict.error_refining);
    } finally {
        setIsGenerating(false);
    }
  };

  const handleReset = () => {
    setActiveCreation(null);
    setIsGenerating(false);
  };

  const handleSelectCreation = (creation: Creation) => {
    setActiveCreation(creation);
  };

  const handleImportClick = () => {
    importInputRef.current?.click();
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    // Use the same robust logic as drag-and-drop
    handleDirectRestore(file).then(success => {
        if (!success) {
            alert("Failed to import. The file might be corrupted or not a valid project file.");
        }
        if (importInputRef.current) importInputRef.current.value = '';
    });
  };

  const isFocused = !!activeCreation || isGenerating;

  // --- LANGUAGE SELECTION SCREEN ---
  if (!hasSelectedLang) {
      return (
        <div className="h-[100dvh] w-full bg-zinc-950 bg-dot-grid flex flex-col items-center justify-center p-4 relative overflow-hidden font-sans">
            <div className="absolute inset-0 bg-gradient-to-b from-zinc-900/50 to-zinc-950 pointer-events-none"></div>
            
            <div className="z-10 w-full max-w-md animate-in fade-in zoom-in-95 duration-700">
                <div className="text-center mb-8 space-y-2">
                    <h1 className="text-3xl md:text-4xl font-bold text-white tracking-tight">
                        Welcome
                    </h1>
                    <p className="text-zinc-400 text-sm md:text-base">
                        Select your language to begin / Выберите язык
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-3 bg-[#0E0E10] border border-zinc-800 p-2 rounded-2xl shadow-2xl">
                    {Object.entries(languages).map(([code, name]) => (
                        <button
                            key={code}
                            onClick={() => handleLanguageSelect(code as LanguageCode)}
                            className="group relative flex items-center justify-between px-6 py-4 bg-zinc-900/50 hover:bg-zinc-800 border border-zinc-800/50 hover:border-zinc-600 rounded-xl transition-all duration-200 overflow-hidden"
                        >
                            <div className="flex items-center gap-3 relative z-10">
                                <span className="w-2 h-2 rounded-full bg-zinc-700 group-hover:bg-blue-500 transition-colors"></span>
                                <span className="text-lg font-medium text-zinc-200 group-hover:text-white">{name}</span>
                            </div>
                            <span className="text-xs font-mono font-bold text-zinc-600 group-hover:text-zinc-400 uppercase tracking-wider relative z-10">
                                {code}
                            </span>
                            {/* Hover Effect */}
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
                        </button>
                    ))}
                </div>
                
                <div className="mt-8 text-center">
                    <p className="text-[10px] text-zinc-600 uppercase tracking-widest">Gemini 3.0 Powered</p>
                </div>
            </div>
        </div>
      );
  }

  return (
    <div className="h-[100dvh] bg-zinc-950 bg-dot-grid text-zinc-50 selection:bg-blue-500/30 overflow-hidden relative flex flex-col items-center justify-center">
      
      {/* Main Window */}
      <div 
        className={`
          relative bg-[#0E0E10] border border-zinc-800 shadow-2xl overflow-hidden
          flex flex-col
          transition-all duration-700 ease-in-out
          ${isMaximized ? 'w-full h-full rounded-none' : 'w-[95%] max-w-6xl h-[90%] max-h-[900px] rounded-xl'}
          ${isFocused ? 'opacity-0 scale-95 pointer-events-none blur-sm' : 'opacity-100 scale-100 blur-0'}
        `}
      >
        {/* Header */}
        <div className="h-10 bg-[#18181b] border-b border-zinc-800 flex items-center px-4 space-x-4 shrink-0 z-20">
            <div className="flex items-center space-x-2 group">
                <div className="w-3 h-3 rounded-full bg-[#FF5F56] border border-[#E0443E]"></div>
                <div className="w-3 h-3 rounded-full bg-[#FFBD2E] border border-[#DEA123]"></div>
                <button onClick={() => setIsMaximized(!isMaximized)} className="w-3 h-3 rounded-full bg-[#27C93F] border border-[#1AAB29] hover:brightness-110"></button>
            
                <div className="relative ml-2">
                    <button onClick={() => setIsLangMenuOpen(!isLangMenuOpen)} className="flex items-center space-x-1 text-zinc-400 hover:text-zinc-200 transition-colors px-2 py-0.5 rounded hover:bg-white/5">
                        <GlobeAltIcon className="w-3.5 h-3.5" />
                        <span className="text-[10px] font-bold uppercase tracking-wide">{currentLang}</span>
                    </button>
                    {isLangMenuOpen && (
                        <div className="absolute left-0 top-full mt-2 w-32 bg-zinc-900 border border-zinc-800 rounded-lg shadow-xl overflow-hidden flex flex-col z-50">
                            {Object.entries(languages).map(([code, name]) => (
                                <button key={code} onClick={() => handleLanguageSelect(code as LanguageCode)} className={`px-4 py-2 text-left text-xs hover:bg-zinc-800 transition-colors ${currentLang === code ? 'text-blue-400 font-bold' : 'text-zinc-400'}`}>
                                    {name}
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </div>
            <div className="flex-1 text-center text-xs font-medium text-zinc-500 pointer-events-none">
                Bring Anything to Life
            </div>
            <div className="w-20"></div>
        </div>

        {/* Content */}
        <div className="flex-1 flex flex-col overflow-y-auto scrollbar-thin scrollbar-thumb-zinc-700 scrollbar-track-transparent">
           <div className="flex-1 flex flex-col justify-center items-center p-6 md:p-12">
              <div className="w-full mb-8 md:mb-12">
                  <Hero dict={dict} />
              </div>
              <div className="w-full max-w-4xl h-[400px]">
                  <InputArea 
                    onGenerate={handleGenerate} 
                    onRestore={handleDirectRestore}
                    isGenerating={isGenerating} 
                    disabled={isFocused} 
                    dict={dict} 
                  />
              </div>
           </div>
           
           <div className="p-4 border-t border-zinc-800 bg-zinc-900/30">
               <CreationHistory 
                  history={history} 
                  archivedHistory={archivedHistory}
                  onSelect={handleSelectCreation} 
                  onArchive={handleArchive}
                  onRestore={handleRestore}
                  onDelete={handleDelete}
                  dict={dict} 
               />
           </div>
        </div>
      </div>

      {/* Footer */}
      <div className={`absolute bottom-4 w-full px-6 flex justify-between items-center text-xs text-zinc-600 font-mono transition-opacity duration-500 ${isFocused ? 'opacity-0' : 'opacity-100'}`}>
         <a href="https://x.com/ammaar" target="_blank" rel="noopener noreferrer" className="hover:text-zinc-400">Created by @ammaar</a>
         <button onClick={handleImportClick} className="hover:text-zinc-400 flex items-center space-x-1">
            <ArrowUpTrayIcon className="w-3 h-3" />
            <span>{dict.import_artifact}</span>
         </button>
      </div>

      <input type="file" ref={importInputRef} onChange={handleImportFile} accept=".json, .html" className="hidden" />

      <LivePreview
        creation={activeCreation}
        isLoading={isGenerating}
        isFocused={isFocused}
        onReset={handleReset}
        onRefine={handleRefine}
        dict={dict}
        currentLang={currentLang}
        onLangChange={handleLanguageSelect}
      />
    </div>
  );
};

export default App;
