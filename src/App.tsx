import React, { useEffect, useMemo, useState } from 'react';
import {
  LayoutGrid,
  Palette,
  Type,
  Sparkles,
  BookOpen,
  Code2,
} from 'lucide-react';
import type {
  AiProviderConfig,
  BrandDNA,
  BrandDNAAxes,
  CompiledMark,
  DNAAxisKey,
} from './engine/types';
import { extractBrandDNA } from './engine/dna/embeddings';
import { clampAxes, describeBrandPosture } from './engine/dna/axes';
import { extractBrandDNAWithLLM } from './engine/dna/aiBridge';
import { preloadBrandFonts } from './engine/geometry/fontEngine';
import {
  breedMarks,
  evolveFromMark,
  generateStudioDirections,
  type EvolutionIntent,
} from './engine/optics/evolution';
import { compileBrandPackage } from './engine/compilePackage';
import { buildBrandPackageZip } from './engine/systems/exporter';
import { Header, BRAND_PRESETS, type BrandPreset } from './components/Header';
import { IntakePanel } from './components/IntakePanel';
import { DirectionExplorer } from './components/DirectionExplorer';
import { ContextBento } from './components/ContextBento';
import { MarkInspector } from './components/MarkInspector';
import {
  AssetsMotionView,
  ColorSystemView,
  TypographyView,
} from './components/BrandSystemViews';
import {
  CodeExportView,
  LivingGuidelinesView,
} from './components/GuidelinesAndExportViews';
import { AiSettingsModal } from './components/AiSettingsModal';

type WorkspaceTab = 'overview' | 'color' | 'typography' | 'assets' | 'guidelines' | 'export';

const AI_STORAGE_KEY = 'canon_ai_provider_v1';

function loadAiConfig(): AiProviderConfig {
  try {
    const raw = localStorage.getItem(AI_STORAGE_KEY);
    if (raw) return JSON.parse(raw) as AiProviderConfig;
  } catch {
    // ignore storage failures
  }
  return { provider: 'none', apiKey: '', model: '' };
}

function decodeSharedState(): { dna: BrandDNA; selectedIndex: number } | null {
  try {
    const hash = window.location.hash;
    if (!hash.startsWith('#dna=')) return null;
    const json = decodeURIComponent(atob(hash.slice(5)));
    const parsed = JSON.parse(json) as {
      name: string;
      tagline?: string;
      brief?: string;
      referenceIds?: string[];
      hueOverride?: number | null;
      axes?: Partial<BrandDNAAxes>;
      selectedIndex?: number;
    };
    const base = extractBrandDNA({
      name: parsed.name || 'Kestrel',
      tagline: parsed.tagline,
      brief: parsed.brief ?? '',
      referenceIds: parsed.referenceIds ?? [],
      hueOverride: parsed.hueOverride ?? null,
    });
    return {
      dna: parsed.axes ? { ...base, axes: clampAxes(parsed.axes, base.axes) } : base,
      selectedIndex: typeof parsed.selectedIndex === 'number' ? parsed.selectedIndex : 0,
    };
  } catch {
    return null;
  }
}

export function App() {
  const initialShared = useMemo(() => decodeSharedState(), []);
  const initialPreset = BRAND_PRESETS[0];
  const [dna, setDna] = useState<BrandDNA>(() =>
    initialShared
      ? initialShared.dna
      : extractBrandDNA({
          name: initialPreset.name,
          tagline: initialPreset.tagline,
          brief: initialPreset.brief,
          referenceIds: initialPreset.referenceIds,
        })
  );

  const [fontsLoadedCount, setFontsLoadedCount] = useState(0);
  const [passIteration, setPassIteration] = useState(0);
  const [evolvedPool, setEvolvedPool] = useState<CompiledMark[] | null>(null);
  const [selectedIndex, setSelectedIndex] = useState(initialShared?.selectedIndex ?? 0);
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('overview');

  const [aiConfig, setAiConfig] = useState<AiProviderConfig>(loadAiConfig);
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [llmLoading, setLlmLoading] = useState(false);
  const [llmError, setLlmError] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    let active = true;
    preloadBrandFonts().then((count) => {
      if (active) setFontsLoadedCount(count);
    });
    return () => {
      active = false;
    };
  }, []);

  const handleSaveAiConfig = (cfg: AiProviderConfig) => {
    setAiConfig(cfg);
    try {
      localStorage.setItem(AI_STORAGE_KEY, JSON.stringify(cfg));
    } catch {
      // ignore
    }
  };

  // Base 6 studio directions (recompiles deterministically at 60fps whenever DNA or fonts update)
  const baseDirections = useMemo(
    () => generateStudioDirections(dna, passIteration),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [dna, passIteration, fontsLoadedCount]
  );

  const directions = evolvedPool ?? baseDirections;
  const activeMark = directions[Math.min(selectedIndex, directions.length - 1)] ?? directions[0];

  const brandPackage = useMemo(
    () => compileBrandPackage(dna, activeMark),
    [dna, activeMark]
  );

  // Handlers
  const applyPreset = (preset: BrandPreset) => {
    setDna(
      extractBrandDNA({
        name: preset.name,
        tagline: preset.tagline,
        brief: preset.brief,
        referenceIds: preset.referenceIds,
      })
    );
    setEvolvedPool(null);
    setPassIteration(0);
    setSelectedIndex(0);
  };

  const handleChangeName = (name: string) => {
    setDna((prev) => ({ ...prev, name }));
    setEvolvedPool(null);
  };

  const handleChangeTagline = (tagline: string) => {
    setDna((prev) => ({ ...prev, tagline }));
  };

  const handleChangeBrief = (brief: string) => {
    setDna((prev) => ({ ...prev, brief }));
  };

  const handleReprojectFromBrief = () => {
    setDna((prev) =>
      extractBrandDNA({
        name: prev.name,
        tagline: prev.tagline,
        brief: prev.brief,
        referenceIds: prev.referenceIds,
        hueOverride: prev.hueOverride,
      })
    );
    setEvolvedPool(null);
  };

  const handleToggleReference = (refId: string) => {
    setDna((prev) => {
      const exists = prev.referenceIds.includes(refId);
      const nextRefs = exists
        ? prev.referenceIds.filter((id) => id !== refId)
        : [...prev.referenceIds, refId].slice(-3);
      return extractBrandDNA({
        name: prev.name,
        tagline: prev.tagline,
        brief: prev.brief,
        referenceIds: nextRefs,
        hueOverride: prev.hueOverride,
      });
    });
    setEvolvedPool(null);
  };

  const handleChangeAxis = (key: DNAAxisKey, value: number) => {
    setDna((prev) => {
      const axes = clampAxes({ ...prev.axes, [key]: value });
      return {
        ...prev,
        axes,
        source: 'manual',
        rationale: `${describeBrandPosture(axes)} — manually fine-tuned.`,
      };
    });
    setEvolvedPool(null);
  };

  const handleChangeHueOverride = (hue: number | null) => {
    setDna((prev) => ({ ...prev, hueOverride: hue }));
  };

  const handleApplyMoodboard = (
    axesPatch: Partial<BrandDNAAxes>,
    primaryHue: number,
    summary: string
  ) => {
    setDna((prev) => ({
      ...prev,
      axes: clampAxes({ ...prev.axes, ...axesPatch }),
      hueOverride: primaryHue,
      source: 'moodboard',
      rationale: `Moodboard-calibrated identity (${summary}).`,
    }));
    setEvolvedPool(null);
  };

  const handleRunLiveLLM = async () => {
    setLlmLoading(true);
    setLlmError(null);
    try {
      const res = await extractBrandDNAWithLLM(aiConfig, dna.name, dna.brief);
      setDna((prev) => ({
        ...prev,
        axes: res.axes,
        metaphors: res.metaphors,
        derivedHue: res.hue,
        hueOverride: null,
        tagline: res.tagline || prev.tagline,
        rationale: res.rationale,
        source: 'llm-live',
      }));
      setEvolvedPool(null);
    } catch (err) {
      setLlmError(err instanceof Error ? err.message : 'Live LLM extraction failed');
    } finally {
      setLlmLoading(false);
    }
  };

  const handleEvolve = (intent: EvolutionIntent) => {
    const next = evolveFromMark(dna, activeMark, intent);
    setEvolvedPool(next);
    setSelectedIndex(0);
  };

  const handleBreed = (a: CompiledMark, b: CompiledMark) => {
    const next = breedMarks(dna, a, b);
    setEvolvedPool(next);
    setSelectedIndex(0);
  };

  const handleCopyShareLink = () => {
    const payload = {
      name: dna.name,
      tagline: dna.tagline,
      brief: dna.brief,
      referenceIds: dna.referenceIds,
      hueOverride: dna.hueOverride,
      axes: dna.axes,
      selectedIndex,
    };
    const encoded = btoa(encodeURIComponent(JSON.stringify(payload)));
    const url = `${window.location.origin}${window.location.pathname}#dna=${encoded}`;
    window.history.replaceState(null, '', `#dna=${encoded}`);
    navigator.clipboard?.writeText(url);
  };

  const handleExportZip = async () => {
    setExporting(true);
    try {
      const { blob, filename } = await buildBrandPackageZip(brandPackage);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setExporting(false);
    }
  };

  const tabs: { id: WorkspaceTab; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Mark Lab & Context', icon: <LayoutGrid className="h-3.5 w-3.5" /> },
    { id: 'color', label: 'Color & APCA', icon: <Palette className="h-3.5 w-3.5" /> },
    { id: 'typography', label: 'Typography & Lockups', icon: <Type className="h-3.5 w-3.5" /> },
    { id: 'assets', label: 'Assets & Motion', icon: <Sparkles className="h-3.5 w-3.5" /> },
    { id: 'guidelines', label: 'Living Guidelines', icon: <BookOpen className="h-3.5 w-3.5" /> },
    { id: 'export', label: 'Code & Export', icon: <Code2 className="h-3.5 w-3.5" /> },
  ];

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100">
      <Header
        brandName={dna.name}
        accentHex={brandPackage.color.dark.accent.hex}
        aiConfig={aiConfig}
        exporting={exporting}
        onSelectPreset={applyPreset}
        onOpenAiModal={() => setAiModalOpen(true)}
        onCopyShareLink={handleCopyShareLink}
        onExportZip={handleExportZip}
      />

      <div className="mx-auto flex max-w-[1600px] flex-col lg:flex-row">
        <IntakePanel
          dna={dna}
          accentHex={brandPackage.color.dark.accent.hex}
          aiConfig={aiConfig}
          llmLoading={llmLoading}
          llmError={llmError}
          onChangeName={handleChangeName}
          onChangeTagline={handleChangeTagline}
          onChangeBrief={handleChangeBrief}
          onToggleReference={handleToggleReference}
          onChangeAxis={handleChangeAxis}
          onChangeHueOverride={handleChangeHueOverride}
          onApplyMoodboard={handleApplyMoodboard}
          onRunLiveLLM={handleRunLiveLLM}
          onReprojectFromBrief={handleReprojectFromBrief}
        />

        <main className="min-w-0 flex-1 bg-studio-grid p-4 lg:p-6 space-y-6">
          {/* Top Direction Explorer (Always Visible for Instant Steering) */}
          <DirectionExplorer
            directions={directions}
            selectedId={activeMark.genome.id}
            color={brandPackage.color}
            isEvolved={evolvedPool !== null}
            generation={activeMark.genome.generation}
            onSelect={(m) => {
              const idx = directions.findIndex((d) => d.genome.id === m.genome.id);
              if (idx >= 0) setSelectedIndex(idx);
            }}
            onEvolve={handleEvolve}
            onBreed={handleBreed}
            onNextPass={() => {
              setEvolvedPool(null);
              setPassIteration((p) => p + 1);
            }}
            onResetTerritories={() => {
              setEvolvedPool(null);
              setSelectedIndex(0);
            }}
          />

          {/* Studio View Switcher */}
          <div className="flex flex-wrap items-center gap-1 border-b border-white/[0.08] pb-2">
            {tabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs transition ${
                    active
                      ? 'bg-zinc-100 text-zinc-950 font-medium'
                      : 'text-zinc-400 hover:bg-white/[0.05] hover:text-zinc-100'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Active Workspace Content */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <MarkInspector pkg={brandPackage} />
              <ContextBento pkg={brandPackage} />
            </div>
          )}

          {activeTab === 'color' && <ColorSystemView pkg={brandPackage} />}
          {activeTab === 'typography' && <TypographyView pkg={brandPackage} />}
          {activeTab === 'assets' && <AssetsMotionView pkg={brandPackage} />}
          {activeTab === 'guidelines' && <LivingGuidelinesView pkg={brandPackage} />}
          {activeTab === 'export' && (
            <CodeExportView
              pkg={brandPackage}
              exporting={exporting}
              onExportZip={handleExportZip}
            />
          )}
        </main>
      </div>

      <AiSettingsModal
        open={aiModalOpen}
        config={aiConfig}
        dna={dna}
        onChange={handleSaveAiConfig}
        onClose={() => setAiModalOpen(false)}
      />
    </div>
  );
}

export default App;
