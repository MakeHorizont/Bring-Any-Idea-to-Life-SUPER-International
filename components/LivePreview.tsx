
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React, { useEffect, useState, useRef } from 'react';
import { ArrowDownTrayIcon, PlusIcon, ViewColumnsIcon, DocumentIcon, CodeBracketIcon, XMarkIcon, ArchiveBoxIcon, PaperAirplaneIcon, GlobeAltIcon, PaperClipIcon, ClipboardDocumentIcon, ChevronDownIcon } from '@heroicons/react/24/outline';
import { Creation } from './CreationHistory';
import { languages, LanguageCode } from '../languages';

interface LivePreviewProps {
  creation: Creation | null;
  isLoading: boolean;
  isFocused: boolean;
  onReset: () => void;
  onRefine: (instruction: string, files: File[], htmlContext?: string) => void;
  dict: any;
  currentLang: LanguageCode;
  onLangChange: (lang: LanguageCode) => void;
}

declare global {
  interface Window {
    pdfjsLib: any;
    JSZip: any;
  }
}

const LoadingStep = ({ text, active, completed }: { text: string, active: boolean, completed: boolean }) => (
    <div className={`flex items-center space-x-3 transition-all duration-500 ${active || completed ? 'opacity-100 translate-x-0' : 'opacity-30 translate-x-4'}`}>
        <div className={`w-4 h-4 flex items-center justify-center ${completed ? 'text-green-400' : active ? 'text-blue-400' : 'text-zinc-700'}`}>
            {completed ? (
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
            ) : active ? (
                <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-pulse"></div>
            ) : (
                <div className="w-1.5 h-1.5 bg-zinc-700 rounded-full"></div>
            )}
        </div>
        <span className={`font-mono text-xs tracking-wide uppercase ${active ? 'text-zinc-200' : completed ? 'text-zinc-400 line-through' : 'text-zinc-600'}`}>{text}</span>
    </div>
);

const PdfRenderer = ({ dataUrl }: { dataUrl: string }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const renderPdf = async () => {
      if (!window.pdfjsLib) {
        setError("PDF library not initialized");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const loadingTask = window.pdfjsLib.getDocument(dataUrl);
        const pdf = await loadingTask.promise;
        const page = await pdf.getPage(1);
        const canvas = canvasRef.current;
        if (!canvas) return;

        const context = canvas.getContext('2d');
        const viewport = page.getViewport({ scale: 2.0 });

        canvas.height = viewport.height;
        canvas.width = viewport.width;

        const renderContext = {
          canvasContext: context,
          viewport: viewport,
        };

        await page.render(renderContext).promise;
        setLoading(false);
      } catch (err) {
        console.error("Error rendering PDF:", err);
        setError("Could not render PDF preview.");
        setLoading(false);
      }
    };

    renderPdf();
  }, [dataUrl]);

  if (error) {
    return (
        <div className="flex flex-col items-center justify-center h-full text-zinc-500 p-6 text-center">
            <DocumentIcon className="w-12 h-12 mb-3 opacity-50 text-red-400" />
            <p className="text-sm mb-2 text-red-400/80">{error}</p>
        </div>
    );
  }

  return (
    <div className="relative w-full h-full flex items-center justify-center">
        {loading && (
            <div className="absolute inset-0 flex items-center justify-center z-10">
                <div className="w-6 h-6 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin"></div>
            </div>
        )}
        <canvas 
            ref={canvasRef} 
            className={`max-w-full max-h-full object-contain shadow-xl border border-zinc-800/50 rounded transition-opacity duration-500 ${loading ? 'opacity-0' : 'opacity-100'}`}
        />
    </div>
  );
};

// Helper to create fancy pattern text
const generateFancyReadme = (name: string) => {
    const border = "=".repeat(60);
    const pattern = "+-".repeat(30);
    const skull = `
      .ed"""" """$$$$be.
    -"           ^""**$$$e.
  ."                   '$$$c
 /                      "4$$b
d  3                      $$$$
$  *                   .$$$$$$
$  .                 .$$$$$$$$
q   Y     "       .$$$$$$$$$$$
 "   "           .$$$$$$$$$$$"
  ".             z$$$$$$$$$$$
    ".          -^$$$$$$$$$$"
      "^           "$$$$$$$"
`;
    
    return `
${border}
${pattern}
${name.toUpperCase()}
${pattern}
${border}

${skull}

GAME DESCRIPTION / ОПИСАНИЕ ИГРЫ
------------------------------------------------------------
[EN] Experience the digital realm of "${name}". 10 unique levels await.
[ES] Experimenta el reino digital de "${name}". 10 niveles únicos te esperan.
[ZH] 体验 "${name}" 的数字领域。10个独特的关卡等待着您。
[HI] "${name}" के डिजिटल दायरे का अनुभव करें। 10 अद्वितीय स्तरों का इंतजार है।
[RU] Погрузитесь в цифровой мир "${name}". Вас ждут 10 уникальных уровней.

INSTRUCTIONS / ИНСТРУКЦИИ
------------------------------------------------------------
1. Unzip this folder.
2. Open the HTML file in your browser.
3. To install on mobile:
   - Open in Chrome/Safari on your phone.
   - Tap "Add to Home Screen".

GENERATED BY GEMINI AI
${border}
`;
};

export const LivePreview: React.FC<LivePreviewProps> = ({ creation, isLoading, isFocused, onReset, onRefine, dict, currentLang, onLangChange }) => {
    const [loadingStep, setLoadingStep] = useState(0);
    const [showSplitView, setShowSplitView] = useState(false);
    const [refineInput, setRefineInput] = useState('');
    const [isMaximized, setIsMaximized] = useState(false);
    const [isLangMenuOpen, setIsLangMenuOpen] = useState(false);
    const [refineFiles, setRefineFiles] = useState<File[]>([]);
    const fileInputRef = useRef<HTMLInputElement>(null);
    
    // Versioning State
    const [activeVersionIndex, setActiveVersionIndex] = useState<number>(-1); // -1 means Latest (Current), 0 is oldest
    const [isVersionMenuOpen, setIsVersionMenuOpen] = useState(false);

    useEffect(() => {
        if (isLoading) {
            setLoadingStep(0);
            const interval = setInterval(() => {
                setLoadingStep(prev => (prev < 3 ? prev + 1 : prev));
            }, 2000); 
            return () => clearInterval(interval);
        } else {
            setLoadingStep(0);
        }
    }, [isLoading]);

    useEffect(() => {
        if (creation?.originalImage) {
            setShowSplitView(true);
        } else {
            setShowSplitView(false);
        }
        // Reset version view to latest when creation changes
        setActiveVersionIndex(-1);
    }, [creation]);

    // Get current HTML to display based on selected version
    const getCurrentHtml = () => {
        if (!creation) return '';
        if (activeVersionIndex === -1) return creation.html;
        return creation.versions?.[activeVersionIndex]?.html || creation.html;
    };

    const getFileNames = () => {
        if (!creation) return { base: 'app', html: 'app.html', json: 'app.json', version: 'v1' };
        // Create safe filename
        const cleanName = creation.name.replace(/[^a-z0-9]/gi, '_').toLowerCase() || 'game';
        const version = creation.timestamp.getTime();
        const baseName = `${cleanName}_v${version}`;
        return {
            base: baseName,
            html: `${baseName}.html`,
            json: `${baseName}.json`,
            version: `v${version}`
        };
    };

    const handleExportJson = () => {
        if (!creation) return;
        const names = getFileNames();
        const dataStr = JSON.stringify(creation, null, 2);
        const blob = new Blob([dataStr], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = names.json;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    const handleExportHtml = () => {
        if (!creation) return;
        const names = getFileNames();
        const htmlContent = getCurrentHtml();
        const blob = new Blob([htmlContent], { type: "text/html" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = names.html;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    const handleExportZip = async () => {
        if (!creation || !window.JSZip) return;
        
        const names = getFileNames();
        const zip = new window.JSZip();
        
        // Create folder structure: name_version/
        const folder = zip.folder(names.base);
        
        if (folder) {
            folder.file(names.html, getCurrentHtml());
            folder.file(names.json, JSON.stringify(creation, null, 2));
            folder.file("README_FANCY.txt", generateFancyReadme(creation.name));
        }
        
        const content = await zip.generateAsync({ type: "blob" });
        const url = URL.createObjectURL(content);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${names.base}.zip`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    const handleRefineSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (refineInput.trim() || refineFiles.length > 0) {
            // Pass the currently viewed HTML as context
            onRefine(refineInput, refineFiles, getCurrentHtml());
            setRefineInput('');
            setRefineFiles([]);
        }
    };

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            setRefineFiles(prev => [...prev, ...Array.from(e.target.files!)]);
        }
        e.target.value = ''; // Reset
    };

    const removeRefineFile = (index: number) => {
        setRefineFiles(prev => prev.filter((_, i) => i !== index));
    };

    // --- Clipboard Handlers ---

    const handlePaste = (e: React.ClipboardEvent) => {
        // Handle images pasted directly
        if (e.clipboardData.files && e.clipboardData.files.length > 0) {
            e.preventDefault();
            setRefineFiles(prev => [...prev, ...Array.from(e.clipboardData.files)]);
        }
    };

    const handlePasteClick = async () => {
        try {
            // Attempt to read images first
            const items = await navigator.clipboard.read();
            const newFiles: File[] = [];
            
            for (const item of items) {
                // Look for images
                const imageType = item.types.find(type => type.startsWith('image/'));
                if (imageType) {
                    const blob = await item.getType(imageType);
                    const file = new File([blob], `pasted_image_${Date.now()}.${imageType.split('/')[1]}`, { type: imageType });
                    newFiles.push(file);
                }
            }
            
            if (newFiles.length > 0) {
                setRefineFiles(prev => [...prev, ...newFiles]);
            } else {
                 // Try reading text as fallback for refine input
                 try {
                     const text = await navigator.clipboard.readText();
                     if (text) {
                         setRefineInput(prev => prev + (prev ? ' ' : '') + text);
                         return; // Successfully added text
                     }
                 } catch (e) { /* ignore */ }
                 alert("No images found in clipboard. Try using Ctrl+V directly.");
            }
        } catch (err) {
            // Fallback for permissions blocking read()
            console.warn("Clipboard read blocked, trying text or alerting user", err);
            
             // Try reading text as fallback (sometimes readText is allowed even if read is not)
             try {
                 const text = await navigator.clipboard.readText();
                 if (text) {
                     setRefineInput(prev => prev + (prev ? ' ' : '') + text);
                     return; 
                 }
             } catch (textErr) {
                 // Final fallback: guide user to keyboard shortcut
                 alert("Clipboard access is restricted by the browser. Please use the keyboard shortcut Ctrl+V to paste.");
             }
        }
    };

  return (
    <div
      className={`
        fixed z-40 flex flex-col
        rounded-lg overflow-hidden border border-zinc-800 bg-[#0E0E10] shadow-2xl
        transition-all duration-700 cubic-bezier(0.2, 0.8, 0.2, 1)
        ${isFocused
          ? isMaximized 
            ? 'inset-0 rounded-none opacity-100 scale-100'
            : 'inset-2 md:inset-8 opacity-100 scale-100'
          : 'top-1/2 left-1/2 w-[90%] h-[60%] -translate-x-1/2 -translate-y-1/2 opacity-0 scale-95 pointer-events-none'
        }
      `}
    >
      {/* Mac Window Header */}
      <div className="bg-[#121214] px-4 py-3 flex items-center justify-between border-b border-zinc-800 shrink-0">
        {/* Left: Window Controls & Language */}
        <div className="flex items-center space-x-4">
           <div className="flex space-x-2 group/controls items-center">
                <button 
                  onClick={onReset}
                  className="w-3 h-3 rounded-full bg-[#FF5F56] border border-[#E0443E] hover:brightness-90 flex items-center justify-center focus:outline-none"
                  title="Close Preview"
                >
                  <XMarkIcon className="w-2 h-2 text-black opacity-0 group-hover/controls:opacity-50" />
                </button>
                <div className="w-3 h-3 rounded-full bg-[#FFBD2E] border border-[#DEA123]"></div>
                <button 
                  onClick={() => setIsMaximized(!isMaximized)}
                  className="w-3 h-3 rounded-full bg-[#27C93F] border border-[#1AAB29] hover:brightness-110"
                  title="Maximize"
                ></button>

                {/* Language Selector next to controls */}
                <div className="relative ml-1">
                    <button 
                        onClick={() => setIsLangMenuOpen(!isLangMenuOpen)}
                        className="flex items-center space-x-1 text-zinc-500 hover:text-zinc-300 transition-colors px-2 py-0.5 rounded hover:bg-white/5"
                    >
                        <GlobeAltIcon className="w-3.5 h-3.5" />
                        <span className="text-[10px] font-bold uppercase">{currentLang}</span>
                    </button>
                    
                    {isLangMenuOpen && (
                        <div className="absolute left-0 top-full mt-2 w-32 bg-zinc-900 border border-zinc-800 rounded-lg shadow-xl overflow-hidden flex flex-col z-50">
                            {Object.entries(languages).map(([code, name]) => (
                                <button
                                    key={code}
                                    onClick={() => {
                                        onLangChange(code as LanguageCode);
                                        setIsLangMenuOpen(false);
                                    }}
                                    className={`px-4 py-2 text-left text-xs hover:bg-zinc-800 transition-colors ${currentLang === code ? 'text-blue-400 font-bold' : 'text-zinc-400'}`}
                                >
                                    {name}
                                </button>
                            ))}
                        </div>
                    )}
                </div>
           </div>
        </div>
        
        {/* Center: Title & Version Selector */}
        <div className="flex items-center space-x-2 text-zinc-500 absolute left-1/2 -translate-x-1/2">
            <CodeBracketIcon className="w-3 h-3" />
            <div className="flex items-center gap-2">
                 <span className="text-[11px] font-mono uppercase tracking-wider truncate max-w-[150px] sm:max-w-xs">
                    {isLoading ? dict.preview_loading : creation ? creation.name : 'Preview Mode'}
                </span>
                
                {/* Version Selector */}
                {creation && (creation.versions?.length || 0) > 0 && !isLoading && (
                    <div className="relative">
                        <button 
                            onClick={() => setIsVersionMenuOpen(!isVersionMenuOpen)}
                            className="flex items-center gap-1 bg-zinc-800/50 hover:bg-zinc-800 px-1.5 py-0.5 rounded text-[10px] font-mono border border-zinc-700/50"
                        >
                            <span className={activeVersionIndex === -1 ? "text-green-400" : "text-zinc-400"}>
                                {activeVersionIndex === -1 ? `v${(creation.versions?.length || 0) + 1} (Latest)` : `v${activeVersionIndex + 1}`}
                            </span>
                            <ChevronDownIcon className="w-2.5 h-2.5" />
                        </button>
                        
                        {isVersionMenuOpen && (
                            <div className="absolute top-full left-1/2 -translate-x-1/2 mt-1 w-32 bg-zinc-900 border border-zinc-800 rounded-lg shadow-xl overflow-hidden flex flex-col z-50 max-h-40 overflow-y-auto">
                                <button
                                    onClick={() => { setActiveVersionIndex(-1); setIsVersionMenuOpen(false); }}
                                    className={`px-3 py-1.5 text-left text-[10px] font-mono hover:bg-zinc-800 ${activeVersionIndex === -1 ? 'text-green-400 bg-zinc-800/50' : 'text-zinc-400'}`}
                                >
                                    v{(creation.versions?.length || 0) + 1} (Latest)
                                </button>
                                {[...(creation.versions || [])].reverse().map((v, i) => {
                                    const actualIndex = (creation.versions?.length || 0) - 1 - i;
                                    return (
                                        <button
                                            key={v.id}
                                            onClick={() => { setActiveVersionIndex(actualIndex); setIsVersionMenuOpen(false); }}
                                            className={`px-3 py-1.5 text-left text-[10px] font-mono hover:bg-zinc-800 ${activeVersionIndex === actualIndex ? 'text-blue-400 bg-zinc-800/50' : 'text-zinc-500'}`}
                                        >
                                            v{actualIndex + 1} - {v.timestamp.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center justify-end space-x-1 w-auto z-10">
            {!isLoading && creation && (
                <>
                    {creation.originalImage && (
                         <button 
                            onClick={() => setShowSplitView(!showSplitView)}
                            title={showSplitView ? dict.compare_app : dict.compare_original}
                            className={`p-1.5 rounded-md transition-all ${showSplitView ? 'bg-zinc-800 text-zinc-100' : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800'}`}
                        >
                            <ViewColumnsIcon className="w-4 h-4" />
                        </button>
                    )}

                    <button 
                        onClick={handleExportZip}
                        title={dict.export_zip}
                        className="text-zinc-500 hover:text-zinc-300 transition-colors p-1.5 rounded-md hover:bg-zinc-800 flex items-center gap-1"
                    >
                        <ArchiveBoxIcon className="w-4 h-4" />
                        <span className="text-[10px] font-bold">ZIP</span>
                    </button>

                    <button 
                        onClick={handleExportHtml}
                        title="Download HTML"
                        className="text-zinc-500 hover:text-zinc-300 transition-colors p-1.5 rounded-md hover:bg-zinc-800 flex items-center gap-1"
                    >
                        <CodeBracketIcon className="w-4 h-4" />
                        <span className="text-[10px] font-bold">HTML</span>
                    </button>

                    <button 
                        onClick={handleExportJson}
                        title="Export JSON"
                        className="text-zinc-500 hover:text-zinc-300 transition-colors p-1.5 rounded-md hover:bg-zinc-800 flex items-center gap-1"
                    >
                        <ArrowDownTrayIcon className="w-4 h-4" />
                        <span className="text-[10px] font-bold">JSON</span>
                    </button>

                    <button 
                        onClick={onReset}
                        title={dict.new_upload}
                        className="ml-2 flex items-center space-x-1 text-xs font-bold bg-white text-black hover:bg-zinc-200 px-3 py-1.5 rounded-md transition-colors"
                    >
                        <PlusIcon className="w-3 h-3" />
                        <span className="hidden sm:inline">{dict.new_upload}</span>
                    </button>
                </>
            )}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="relative w-full flex-1 bg-[#09090b] flex overflow-hidden">
        {isLoading ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-8 w-full z-20 bg-[#09090b]">
             {/* Technical Loading State */}
             <div className="w-full max-w-md space-y-8">
                <div className="flex flex-col items-center">
                    <div className="w-12 h-12 mb-6 text-blue-500 animate-spin-slow">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                           <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    </div>
                    <h3 className="text-zinc-100 font-mono text-lg tracking-tight">{dict.preview_constructing}</h3>
                    <p className="text-zinc-500 text-sm mt-2">{dict.preview_loading}</p>
                </div>

                {/* Progress Bar */}
                <div className="w-full h-1 bg-zinc-800 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-500 animate-[loading_3s_ease-in-out_infinite] w-1/3"></div>
                </div>

                 {/* Terminal Steps */}
                 <div className="border border-zinc-800 bg-black/50 rounded-lg p-4 space-y-3 font-mono text-sm">
                     <LoadingStep text={dict.preview_analyzing} active={loadingStep === 0} completed={loadingStep > 0} />
                     <LoadingStep text={dict.preview_ui} active={loadingStep === 1} completed={loadingStep > 1} />
                     <LoadingStep text={dict.preview_logic} active={loadingStep === 2} completed={loadingStep > 2} />
                     <LoadingStep text={dict.preview_compiling} active={loadingStep === 3} completed={loadingStep > 3} />
                 </div>
             </div>
          </div>
        ) : creation?.html ? (
          <>
            {/* Split View: Left Panel (Original Image) */}
            {showSplitView && creation.originalImage && (
                <div className="w-full md:w-1/2 h-1/2 md:h-full border-b md:border-b-0 md:border-r border-zinc-800 bg-[#0c0c0e] relative flex flex-col shrink-0">
                    <div className="absolute top-4 left-4 z-10 bg-black/80 backdrop-blur text-zinc-400 text-[10px] font-mono uppercase px-2 py-1 rounded border border-zinc-800">
                        Input Source
                    </div>
                    <div className="w-full h-full p-6 flex items-center justify-center overflow-hidden">
                        {creation.originalImage.startsWith('data:application/pdf') ? (
                            <PdfRenderer dataUrl={creation.originalImage} />
                        ) : (
                            <img 
                                src={creation.originalImage} 
                                alt="Original Input" 
                                className="max-w-full max-h-full object-contain shadow-xl border border-zinc-800/50 rounded"
                            />
                        )}
                    </div>
                </div>
            )}

            {/* App Preview Panel */}
            <div className={`relative h-full flex flex-col transition-all duration-500 ${showSplitView && creation.originalImage ? 'w-full md:w-1/2 h-1/2 md:h-full' : 'w-full'}`}>
                 <div className="flex-1 relative">
                    <iframe
                        title="Gemini Live Preview"
                        srcDoc={getCurrentHtml()}
                        className="w-full h-full bg-white"
                        sandbox="allow-scripts allow-forms allow-popups allow-modals allow-same-origin"
                    />
                 </div>
                 
                 {/* Refinement Input Bar */}
                 <div className="p-3 bg-[#121214] border-t border-zinc-800 shrink-0">
                     {/* Attached files area */}
                     {refineFiles.length > 0 && (
                        <div className="flex gap-2 mb-2 overflow-x-auto pb-1">
                            {refineFiles.map((file, idx) => (
                                <div key={idx} className="flex items-center gap-1.5 bg-zinc-800 border border-zinc-700 rounded-md px-2 py-1 text-xs text-zinc-300">
                                    <span className="truncate max-w-[100px]">{file.name}</span>
                                    <button onClick={() => removeRefineFile(idx)} className="hover:text-red-400">
                                        <XMarkIcon className="w-3 h-3" />
                                    </button>
                                </div>
                            ))}
                        </div>
                     )}

                     <form onSubmit={handleRefineSubmit} className="relative flex items-center gap-2">
                         <div className="relative flex-1">
                             <input 
                                type="text" 
                                value={refineInput}
                                onChange={(e) => setRefineInput(e.target.value)}
                                onPaste={handlePaste}
                                placeholder={dict.refine_placeholder}
                                className="w-full bg-zinc-900 border border-zinc-700 text-zinc-100 rounded-full py-2.5 pl-4 pr-20 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                             />
                             <div className="absolute right-1.5 top-1.5 flex items-center gap-1">
                                 <button
                                    type="button"
                                    onClick={handlePasteClick}
                                    className="p-1.5 rounded-full hover:bg-zinc-800 text-zinc-500 hover:text-zinc-300 transition-colors"
                                    title="Paste from Clipboard"
                                 >
                                    <ClipboardDocumentIcon className="w-4 h-4" />
                                 </button>
                                 <button
                                    type="button"
                                    onClick={() => fileInputRef.current?.click()}
                                    className="p-1.5 rounded-full hover:bg-zinc-800 text-zinc-500 hover:text-zinc-300 transition-colors"
                                    title="Attach file"
                                 >
                                    <PaperClipIcon className="w-4 h-4" />
                                 </button>
                             </div>
                         </div>
                         <button 
                            type="submit"
                            disabled={!refineInput.trim() && refineFiles.length === 0}
                            className="p-2.5 rounded-full bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:bg-zinc-700 text-white transition-colors"
                         >
                             <PaperAirplaneIcon className="w-4 h-4" />
                         </button>
                     </form>
                     <input 
                        type="file" 
                        ref={fileInputRef} 
                        multiple 
                        className="hidden" 
                        onChange={handleFileSelect} 
                     />
                 </div>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
};
