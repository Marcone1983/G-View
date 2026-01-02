"use client";

import { useState } from "react";
import Link from "next/link";

// Icons
const BackIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
  </svg>
);

const PlusIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
  </svg>
);

const PlayIcon = () => (
  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
    <path d="M8 5v14l11-7z" />
  </svg>
);

const PauseIcon = () => (
  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
    <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
  </svg>
);

const ImageIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
  </svg>
);

const TextIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16m-7 6h7" />
  </svg>
);

const MusicIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
  </svg>
);

const ShapeIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
  </svg>
);

const DownloadIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
  </svg>
);

// Types
interface Scene {
  id: string;
  duration: number;
  background: string;
  elements: SceneElement[];
}

interface SceneElement {
  id: string;
  type: "text" | "image" | "shape";
  content: string;
  x: number;
  y: number;
  width: number;
  height: number;
  style: Record<string, string | number>;
}

// Templates
const templates = [
  { id: "blank", name: "Blank", preview: "⬜", description: "Start from scratch" },
  { id: "intro", name: "Intro", preview: "🎬", description: "Animated intro sequence" },
  { id: "story", name: "Story", preview: "📖", description: "Narrative storytelling" },
  { id: "promo", name: "Promo", preview: "📢", description: "Promotional video" },
  { id: "tutorial", name: "Tutorial", preview: "📚", description: "Educational content" },
  { id: "music", name: "Music Video", preview: "🎵", description: "Music visualization" },
];

// Background options
const backgrounds = [
  { id: "gradient1", name: "Purple Gradient", value: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)" },
  { id: "gradient2", name: "Ocean", value: "linear-gradient(135deg, #0093E9 0%, #80D0C7 100%)" },
  { id: "gradient3", name: "Sunset", value: "linear-gradient(135deg, #FA8BFF 0%, #2BD2FF 52%, #2BFF88 90%)" },
  { id: "gradient4", name: "Dark", value: "linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)" },
  { id: "solid1", name: "Black", value: "#000000" },
  { id: "solid2", name: "White", value: "#ffffff" },
];

export default function StudioPage() {
  const [projectName, setProjectName] = useState("Untitled Project");
  const [scenes, setScenes] = useState<Scene[]>([
    {
      id: "1",
      duration: 5,
      background: backgrounds[0].value,
      elements: [
        {
          id: "text1",
          type: "text",
          content: "Your Title Here",
          x: 50,
          y: 40,
          width: 80,
          height: 20,
          style: { fontSize: 48, fontWeight: "bold", color: "#ffffff", textAlign: "center" },
        },
      ],
    },
  ]);
  const [selectedScene, setSelectedScene] = useState(0);
  const [selectedElement, setSelectedElement] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [showTemplates, setShowTemplates] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  // Get current scene
  const currentScene = scenes[selectedScene];

  // Add new scene
  const addScene = () => {
    const newScene: Scene = {
      id: Date.now().toString(),
      duration: 5,
      background: backgrounds[0].value,
      elements: [],
    };
    setScenes([...scenes, newScene]);
    setSelectedScene(scenes.length);
  };

  // Add element to scene
  const addElement = (type: "text" | "image" | "shape") => {
    const newElement: SceneElement = {
      id: Date.now().toString(),
      type,
      content: type === "text" ? "New Text" : type === "shape" ? "rectangle" : "",
      x: 10,
      y: 10,
      width: type === "text" ? 50 : 30,
      height: type === "text" ? 10 : 30,
      style: type === "text" 
        ? { fontSize: 24, fontWeight: "normal", color: "#ffffff" }
        : { backgroundColor: "#8B5CF6", borderRadius: 8 },
    };

    const updatedScenes = [...scenes];
    updatedScenes[selectedScene].elements.push(newElement);
    setScenes(updatedScenes);
    setSelectedElement(newElement.id);
  };

  // Update element
  const updateElement = (elementId: string, updates: Partial<SceneElement>) => {
    const updatedScenes = [...scenes];
    const elementIndex = updatedScenes[selectedScene].elements.findIndex(e => e.id === elementId);
    if (elementIndex !== -1) {
      updatedScenes[selectedScene].elements[elementIndex] = {
        ...updatedScenes[selectedScene].elements[elementIndex],
        ...updates,
      };
      setScenes(updatedScenes);
    }
  };

  // Update scene background
  const updateBackground = (background: string) => {
    const updatedScenes = [...scenes];
    updatedScenes[selectedScene].background = background;
    setScenes(updatedScenes);
  };

  // Delete element
  const deleteElement = (elementId: string) => {
    const updatedScenes = [...scenes];
    updatedScenes[selectedScene].elements = updatedScenes[selectedScene].elements.filter(
      e => e.id !== elementId
    );
    setScenes(updatedScenes);
    setSelectedElement(null);
  };

  // Export video (placeholder)
  const exportVideo = async () => {
    setIsExporting(true);
    // In a real implementation, this would call the Remotion renderer
    await new Promise(resolve => setTimeout(resolve, 3000));
    setIsExporting(false);
    alert("Video exported successfully! (Demo)");
  };

  // Get selected element
  const getSelectedElement = () => {
    if (!selectedElement) return null;
    return currentScene.elements.find(e => e.id === selectedElement);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="h-14 bg-surface border-b border-border flex items-center justify-between px-4">
        <div className="flex items-center gap-4">
          <Link href="/" className="text-muted hover:text-foreground transition-colors">
            <BackIcon />
          </Link>
          <input
            type="text"
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
            className="bg-transparent text-foreground font-semibold focus:outline-none focus:ring-2 focus:ring-primary/50 rounded px-2 py-1"
          />
        </div>
        
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowTemplates(true)}
            className="px-4 py-2 text-muted hover:text-foreground transition-colors"
          >
            Templates
          </button>
          <button
            onClick={exportVideo}
            disabled={isExporting}
            className="flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary/90 text-white rounded-lg font-medium transition-colors disabled:opacity-50"
          >
            {isExporting ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent" />
                Exporting...
              </>
            ) : (
              <>
                <DownloadIcon />
                Export
              </>
            )}
          </button>
        </div>
      </header>

      <div className="flex-1 flex">
        {/* Left Sidebar - Tools */}
        <aside className="w-16 bg-surface border-r border-border flex flex-col items-center py-4 gap-2">
          <button
            onClick={() => addElement("text")}
            className="p-3 text-muted hover:text-foreground hover:bg-background rounded-lg transition-colors"
            title="Add Text"
          >
            <TextIcon />
          </button>
          <button
            onClick={() => addElement("image")}
            className="p-3 text-muted hover:text-foreground hover:bg-background rounded-lg transition-colors"
            title="Add Image"
          >
            <ImageIcon />
          </button>
          <button
            onClick={() => addElement("shape")}
            className="p-3 text-muted hover:text-foreground hover:bg-background rounded-lg transition-colors"
            title="Add Shape"
          >
            <ShapeIcon />
          </button>
          <button
            className="p-3 text-muted hover:text-foreground hover:bg-background rounded-lg transition-colors"
            title="Add Music"
          >
            <MusicIcon />
          </button>
        </aside>

        {/* Main Canvas Area */}
        <main className="flex-1 flex flex-col">
          {/* Canvas */}
          <div className="flex-1 flex items-center justify-center p-8 bg-black/20">
            <div 
              className="relative w-full max-w-4xl aspect-video rounded-lg overflow-hidden shadow-2xl"
              style={{ background: currentScene.background }}
            >
              {/* Render elements */}
              {currentScene.elements.map(element => (
                <div
                  key={element.id}
                  onClick={() => setSelectedElement(element.id)}
                  className={`absolute cursor-pointer transition-all ${
                    selectedElement === element.id ? "ring-2 ring-primary ring-offset-2" : ""
                  }`}
                  style={{
                    left: `${element.x}%`,
                    top: `${element.y}%`,
                    width: `${element.width}%`,
                    height: element.type === "text" ? "auto" : `${element.height}%`,
                  }}
                >
                  {element.type === "text" && (
                    <p
                      style={{
                        fontSize: element.style.fontSize as number,
                        fontWeight: element.style.fontWeight as string,
                        color: element.style.color as string,
                        textAlign: element.style.textAlign as "left" | "center" | "right",
                      }}
                    >
                      {element.content}
                    </p>
                  )}
                  {element.type === "shape" && (
                    <div
                      className="w-full h-full"
                      style={{
                        backgroundColor: element.style.backgroundColor as string,
                        borderRadius: element.style.borderRadius as number,
                      }}
                    />
                  )}
                  {element.type === "image" && element.content && (
                    <img 
                      src={element.content} 
                      alt="" 
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>
              ))}

              {/* Empty state */}
              {currentScene.elements.length === 0 && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <p className="text-white/50">Click the tools on the left to add elements</p>
                </div>
              )}
            </div>
          </div>

          {/* Timeline */}
          <div className="h-32 bg-surface border-t border-border p-4">
            <div className="flex items-center gap-4 mb-4">
              <button
                onClick={() => setIsPlaying(!isPlaying)}
                className="p-2 bg-primary text-white rounded-full"
              >
                {isPlaying ? <PauseIcon /> : <PlayIcon />}
              </button>
              <span className="text-sm text-muted">
                {currentTime.toFixed(1)}s / {scenes.reduce((acc, s) => acc + s.duration, 0)}s
              </span>
            </div>
            
            {/* Scene thumbnails */}
            <div className="flex gap-2 overflow-x-auto pb-2">
              {scenes.map((scene, index) => (
                <button
                  key={scene.id}
                  onClick={() => setSelectedScene(index)}
                  className={`flex-shrink-0 w-24 h-14 rounded-lg overflow-hidden border-2 transition-all ${
                    selectedScene === index ? "border-primary" : "border-transparent"
                  }`}
                  style={{ background: scene.background }}
                >
                  <div className="w-full h-full flex items-center justify-center text-white/70 text-xs">
                    Scene {index + 1}
                  </div>
                </button>
              ))}
              <button
                onClick={addScene}
                className="flex-shrink-0 w-24 h-14 rounded-lg border-2 border-dashed border-border flex items-center justify-center text-muted hover:text-foreground hover:border-primary transition-colors"
              >
                <PlusIcon />
              </button>
            </div>
          </div>
        </main>

        {/* Right Sidebar - Properties */}
        <aside className="w-72 bg-surface border-l border-border p-4 overflow-y-auto">
          {selectedElement ? (
            // Element properties
            <div>
              <h3 className="font-semibold text-foreground mb-4">Element Properties</h3>
              
              {getSelectedElement()?.type === "text" && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm text-muted mb-1">Text Content</label>
                    <textarea
                      value={getSelectedElement()?.content || ""}
                      onChange={(e) => updateElement(selectedElement, { content: e.target.value })}
                      className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                      rows={3}
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-muted mb-1">Font Size</label>
                    <input
                      type="number"
                      value={getSelectedElement()?.style.fontSize || 24}
                      onChange={(e) => updateElement(selectedElement, { 
                        style: { ...getSelectedElement()?.style, fontSize: parseInt(e.target.value) }
                      })}
                      className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-muted mb-1">Color</label>
                    <input
                      type="color"
                      value={getSelectedElement()?.style.color as string || "#ffffff"}
                      onChange={(e) => updateElement(selectedElement, { 
                        style: { ...getSelectedElement()?.style, color: e.target.value }
                      })}
                      className="w-full h-10 rounded-lg cursor-pointer"
                    />
                  </div>
                </div>
              )}

              {getSelectedElement()?.type === "shape" && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm text-muted mb-1">Background Color</label>
                    <input
                      type="color"
                      value={getSelectedElement()?.style.backgroundColor as string || "#8B5CF6"}
                      onChange={(e) => updateElement(selectedElement, { 
                        style: { ...getSelectedElement()?.style, backgroundColor: e.target.value }
                      })}
                      className="w-full h-10 rounded-lg cursor-pointer"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-muted mb-1">Border Radius</label>
                    <input
                      type="range"
                      min="0"
                      max="50"
                      value={getSelectedElement()?.style.borderRadius as number || 0}
                      onChange={(e) => updateElement(selectedElement, { 
                        style: { ...getSelectedElement()?.style, borderRadius: parseInt(e.target.value) }
                      })}
                      className="w-full"
                    />
                  </div>
                </div>
              )}

              <button
                onClick={() => deleteElement(selectedElement)}
                className="w-full mt-6 px-4 py-2 bg-error/10 text-error rounded-lg hover:bg-error/20 transition-colors"
              >
                Delete Element
              </button>
            </div>
          ) : (
            // Scene properties
            <div>
              <h3 className="font-semibold text-foreground mb-4">Scene Properties</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-muted mb-1">Duration (seconds)</label>
                  <input
                    type="number"
                    min="1"
                    max="60"
                    value={currentScene.duration}
                    onChange={(e) => {
                      const updatedScenes = [...scenes];
                      updatedScenes[selectedScene].duration = parseInt(e.target.value);
                      setScenes(updatedScenes);
                    }}
                    className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                  />
                </div>

                <div>
                  <label className="block text-sm text-muted mb-2">Background</label>
                  <div className="grid grid-cols-3 gap-2">
                    {backgrounds.map(bg => (
                      <button
                        key={bg.id}
                        onClick={() => updateBackground(bg.value)}
                        className={`aspect-square rounded-lg border-2 transition-all ${
                          currentScene.background === bg.value 
                            ? "border-primary" 
                            : "border-transparent"
                        }`}
                        style={{ background: bg.value }}
                        title={bg.name}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </aside>
      </div>

      {/* Templates Modal */}
      {showTemplates && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-surface rounded-2xl p-6 max-w-2xl w-full mx-4 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-foreground">Choose a Template</h2>
              <button
                onClick={() => setShowTemplates(false)}
                className="text-muted hover:text-foreground"
              >
                ✕
              </button>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {templates.map(template => (
                <button
                  key={template.id}
                  onClick={() => {
                    // Apply template (placeholder)
                    setShowTemplates(false);
                  }}
                  className="p-4 bg-background rounded-xl border border-border hover:border-primary transition-colors text-left"
                >
                  <div className="text-4xl mb-2">{template.preview}</div>
                  <h3 className="font-semibold text-foreground">{template.name}</h3>
                  <p className="text-sm text-muted">{template.description}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
