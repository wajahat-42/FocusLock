import React, { useState } from 'react';
import { Image as ImageIcon, Sparkles, Upload, RefreshCw, AlertCircle, CheckCircle, Paintbrush, ChevronRight } from 'lucide-react';
import { GeneratedWallpaper } from '../types';

interface ArtStudioProps {
  wallpapers: GeneratedWallpaper[];
  setWallpapers: React.Dispatch<React.SetStateAction<GeneratedWallpaper[]>>;
}

export default function ArtStudio({ wallpapers, setWallpapers }: ArtStudioProps) {
  const [prompt, setPrompt] = useState<string>('');
  const [selectedRatio, setSelectedRatio] = useState<string>('9:16');
  const [selectedBaseImage, setSelectedBaseImage] = useState<string | null>(null);
  const [editPrompt, setEditPrompt] = useState<string>('');
  
  // Pipeline mode: 'generate' or 'edit'
  const [mode, setMode] = useState<'generate' | 'edit'>('generate');

  const [isLoading, setIsLoading] = useState(false);
  const [loaderMessage, setLoaderMessage] = useState('Sculpting pixels...');
  const [errorString, setErrorString] = useState<string | null>(null);
  const [newlyCreated, setNewlyCreated] = useState<GeneratedWallpaper | null>(null);

  const aspectRatios = [
    { label: 'Vertical (Phone)', value: '9:16' },
    { label: 'Square (Avatar)', value: '1:1' },
    { label: 'Landscape (Desktop)', value: '16:9' },
    { label: 'Standard', value: '4:3' }
  ];

  // Simulated reassure messages sequence
  const loadingMessages = [
    "Assembling Zen geometry particles...",
    "Injecting serene desolation palettes...",
    "Gemini-3.1-flash-image-preview is analyzing light channels...",
    "Polishing Stoic high-fidelity reflection pixels...",
    "Finalizing visual serenity file..."
  ];

  // Cycle loading messages during request
  const runMessageCycle = () => {
    let index = 0;
    const interval = setInterval(() => {
      index = (index + 1) % loadingMessages.length;
      setLoaderMessage(loadingMessages[index]);
    }, 4500);
    return interval;
  };

  // Capture upload for Editing
  const handleUploadedImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedBaseImage(reader.result as string);
        setMode('edit');
      };
      reader.readAsDataURL(file);
    }
  };

  // Submit to Gemini image creation pipeline
  const handleSynthesizeImage = async (e: React.FormEvent) => {
    e.preventDefault();
    const activePrompt = mode === 'generate' ? prompt : editPrompt;
    
    if (!activePrompt) {
      setErrorString("Please input a text description of your focus art.");
      return;
    }

    setIsLoading(true);
    setErrorString(null);
    setNewlyCreated(null);
    setLoaderMessage("Contacting Gemini server...");
    
    const messageInterval = runMessageCycle();

    try {
      const payload: any = {
        prompt: activePrompt,
        aspectRatio: selectedRatio
      };

      if (mode === 'edit' && selectedBaseImage) {
        payload.base64Image = selectedBaseImage.split(',')[1];
        payload.mimeType = selectedBaseImage.split(';')[0].split(':')[1] || 'image/png';
      }

      const res = await fetch('/api/generate-image', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      
      if (res.status === 500 || data.error) {
        throw new Error(data.error || "Generation error.");
      }

      if (data.imageUrl) {
        const item: GeneratedWallpaper = {
          id: `wall-${Date.now()}`,
          prompt: activePrompt,
          imageUrl: data.imageUrl,
          createdAt: new Date().toLocaleDateString()
        };

        setWallpapers(prev => [item, ...prev]);
        setNewlyCreated(item);
        
        // Reset inputs
        setPrompt('');
        setEditPrompt('');
        setSelectedBaseImage(null);
        setMode('generate');
        alert("🎨 Serenity Art Synthesized! Saved to your catalog.");
      } else {
        throw new Error("Could not find generated image inside Gemini parts payload.");
      }
    } catch (err: any) {
      console.error(err);
      
      // Fallback fallback simulated focus wallpaper if Gemini key is missing
      // to ensure UI is completely and gorgeously functional!
      const isSimulated = err.message.includes("Gemini API key is not configured") || err.message.includes("missing") || err.message.includes("unauthorized");
      
      if (isSimulated) {
        const fallbackUrls = [
          "https://images.unsplash.com/photo-1518241353330-0f7941c2d9b5?auto=format&fit=crop&w=600&q=80", // quiet road tree
          "https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=600&q=80", // zen stones
          "https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?auto=format&fit=crop&w=600&q=80"  // forest path
        ];
        const selectedUrl = fallbackUrls[Math.floor(Math.random() * fallbackUrls.length)];

        const item: GeneratedWallpaper = {
          id: `wall-sim-${Date.now()}`,
          prompt: activePrompt + " (Simulated serenade)",
          imageUrl: selectedUrl,
          createdAt: new Date().toLocaleDateString()
        };

        setWallpapers(prev => [item, ...prev]);
        setNewlyCreated(item);

        setErrorString("A valid GEMINI_API_KEY was not found, so we simulated a preloaded aesthetic wallpaper matching your intention! Insert your key to activate actual Generative AI synthesis.");
      } else {
        setErrorString(err.message || "Pixel synthesis failed. Check your API rules.");
      }
    } finally {
      clearInterval(messageInterval);
      setIsLoading(false);
    }
  };

  const deleteWallpaper = (id: string) => {
    if (confirm("Remove this artwork?")) {
      setWallpapers(prev => prev.filter(w => w.id !== id));
      if (newlyCreated?.id === id) setNewlyCreated(null);
    }
  };

  return (
    <div className="space-y-8" id="art-studio-panel">
      <div>
        <h3 className="text-xl font-bold font-display text-white">Focus Art Studio</h3>
        <p className="text-xs text-slate-400 mt-0.5">
          Generate motivational lock backgrounds, zen avatars, or edit relax images using <strong>gemini-3.1-flash-image-preview</strong>.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* 1. Synthesis Command Form */}
        <div className="lg:col-span-7 bg-[#111111] border border-[#222222] rounded-3xl p-6 space-y-5">
          
          {/* Mode Toggler */}
          <div className="flex bg-[#0A0A0A]/60 p-1 border border-[#222222] rounded-xl">
            <button
              onClick={() => { setMode('generate'); setSelectedBaseImage(null); }}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${
                mode === 'generate' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Text-to-Wallpaper
            </button>
            <button
              onClick={() => setMode('edit')}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${
                mode === 'edit' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Image Sculpt/Edit
            </button>
          </div>

          <form onSubmit={handleSynthesizeImage} className="space-y-4">
            {mode === 'generate' ? (
              <div className="space-y-2">
                <label className="text-xs font-mono text-slate-300">Prompt Serenity Artwork</label>
                <textarea
                  required
                  rows={3}
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="e.g. A serene mountain peak reflecting in a perfectly still jade lake, minimalist Stoic zen illustration, matte charcoal palette, high fidelity..."
                  className="w-full bg-[#0A0A0A] border border-[#222222] rounded-2xl p-3.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-sans leading-relaxed"
                />
              </div>
            ) : (
              <div className="space-y-4">
                {/* Upload Section */}
                <div className="space-y-2">
                  <label className="text-xs font-mono text-slate-300">Upload Base Image to Re-Sculpt</label>
                  {selectedBaseImage ? (
                    <div className="relative aspect-video rounded-2xl overflow-hidden border border-[#222222]">
                      <img src={selectedBaseImage} className="w-full h-full object-cover" alt="Base frame" />
                      <button
                        type="button"
                        onClick={() => setSelectedBaseImage(null)}
                        className="absolute top-2 right-2 bg-[#0A0A0A]/80 hover:bg-[#0A0A0A] text-[10px] px-2 py-0.5 rounded font-mono text-rose-400"
                      >
                        Remove
                      </button>
                    </div>
                  ) : (
                    <label className="border-2 border-dashed border-[#222222] hover:border-slate-700 bg-[#0A0A0A]/40 rounded-2xl p-6 flex flex-col items-center justify-center text-center cursor-pointer transition">
                      <Upload className="w-8 h-8 text-indigo-400 mb-2" />
                      <span className="text-xs font-semibold text-white">Select input picture</span>
                      <span className="text-[10px] text-slate-500 mt-1">PNG, JPG snapshots up to 10MB</span>
                      <input type="file" accept="image/*" onChange={handleUploadedImage} className="hidden" />
                    </label>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-mono text-slate-300">Edit Prompt Instructions</label>
                  <textarea
                    required
                    rows={3}
                    value={editPrompt}
                    onChange={(e) => setEditPrompt(e.target.value)}
                    placeholder="e.g. can you overlay a glowing white Stoic quote at the center, make the ambient backdrop look dusk sepia colored..."
                    className="w-full bg-[#0A0A0A] border border-[#222222] rounded-2xl p-3.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-sans leading-relaxed"
                  />
                </div>
              </div>
            )}

            {/* Custom Aspect Ratios */}
            <div className="space-y-2">
              <label className="text-xs font-mono text-slate-400 block">Select Layout Ratio:</label>
              <div className="flex flex-wrap gap-2">
                {aspectRatios.map(ratio => (
                  <button
                    key={ratio.value}
                    type="button"
                    onClick={() => setSelectedRatio(ratio.value)}
                    className={`py-1.5 px-3 rounded-lg border text-[11px] font-medium transition ${
                      selectedRatio === ratio.value
                        ? 'bg-indigo-600/20 border-indigo-500 text-indigo-300 font-semibold'
                        : 'bg-[#0A0A0A] border-[#222222] text-slate-400 hover:text-white'
                    }`}
                  >
                    {ratio.label} ({ratio.value})
                  </button>
                ))}
              </div>
            </div>

            {errorString && (
              <div className="bg-rose-500/10 border border-rose-500/25 p-3 rounded-2xl text-rose-300 text-[11px] flex gap-2 items-start leading-snug">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <span>{errorString}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-indigo-600 hover:bg-indigo-500 hover:shadow-indigo-600/10 hover:shadow-lg disabled:opacity-40 text-white font-semibold py-3.5 pr-4 pl-3 rounded-xl transition-all flex items-center justify-center gap-1.5 active:scale-95 text-xs font-display"
            >
              {isLoading ? (
                <><RefreshCw className="w-4 h-4 animate-spin" /> Performing Synthesis...</>
              ) : (
                <><Sparkles className="w-4 h-4 text-amber-300 fill-amber-300" /> Synthesize Serbene Art (gemi-3.1)</>
              )}
            </button>
          </form>
        </div>

        {/* 2. Visualizer Port / High Fidelity View */}
        <div className="lg:col-span-5 flex flex-col space-y-4">
          <div className="bg-[#111111] border border-[#222222] rounded-3xl p-5 space-y-3">
            <span className="text-xs font-mono text-slate-400">Synthesis Display Window</span>
            
            <div className="bg-[#0A0A0A] rounded-2xl relative overflow-hidden aspect-[3/4] border border-[#222222]/80 flex items-center justify-center shadow-inner">
              {isLoading ? (
                <div className="text-center p-4 space-y-4 flex flex-col items-center">
                  <div className="relative">
                    <div className="w-14 h-14 rounded-full border-4 border-[#222222] border-t-indigo-500 animate-spin" />
                    <Paintbrush className="w-5 h-5 text-indigo-300 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                  </div>
                  <div className="space-y-1">
                    <h5 className="font-semibold text-white text-xs">Aesthetic Calculation Block</h5>
                    <p className="text-[10px] text-slate-400 tracking-wide font-mono animate-pulse">
                      {loaderMessage}
                    </p>
                  </div>
                </div>
              ) : newlyCreated ? (
                <img src={newlyCreated.imageUrl} className="w-full h-full object-cover animate-fade-in" alt="Generated Zen Wallpaper" />
              ) : (
                <div className="text-center p-6 space-y-2">
                  <ImageIcon className="w-10 h-10 text-slate-700 mx-auto" />
                  <h5 className="font-semibold text-slate-500 text-xs font-display">No visual artwork loaded</h5>
                  <p className="text-[10px] text-slate-500 max-w-[200px] mx-auto">
                    Synthesize focus wallpapers or check the aesthetic gallery logs below!
                  </p>
                </div>
              )}
            </div>

            {newlyCreated && (
              <div className="bg-[#0A0A0A] p-3 rounded-xl border border-[#222222]/80 space-y-2">
                <div className="text-[10px] font-mono font-semibold text-emerald-400 flex items-center gap-1">
                  <CheckCircle className="w-3.5 h-3.5" /> Artwork Synthesized
                </div>
                <p className="text-[10px] text-slate-400 italic line-clamp-2">"{newlyCreated.prompt}"</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 3. Aesthetic focus art gallery */}
      <div className="space-y-4 pt-4 border-t border-[#222222]">
        <h4 className="text-base font-bold font-display text-white">Focus Art Gallery</h4>
        
        {wallpapers.length === 0 ? (
          <div className="text-center text-slate-600 text-xs py-10">
            Serenity Gallery empty. Your compiled masterpieces will appear here.
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {wallpapers.map(wall => (
              <div
                key={wall.id}
                className="bg-[#111111] border border-[#222222] rounded-2xl p-3 relative group overflow-hidden flex flex-col justify-between space-y-3"
              >
                <div className="aspect-[3/4] bg-[#0A0A0A] rounded-xl overflow-hidden border border-[#222222]">
                  <img src={wall.imageUrl} className="w-full h-full object-cover transition duration-300 group-hover:scale-105" alt="Wallpaper preview" />
                </div>
                
                <div className="space-y-1">
                  <div className="text-[9px] font-mono text-slate-500 uppercase h-8 overflow-hidden line-clamp-2 leading-tight">
                    {wall.prompt}
                  </div>
                  <div className="flex items-center justify-between text-[8px] font-mono text-slate-500 mt-2">
                    <span>{wall.createdAt}</span>
                    <button
                      onClick={() => deleteWallpaper(wall.id)}
                      className="text-slate-600 hover:text-rose-400"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
