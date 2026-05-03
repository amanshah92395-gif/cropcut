import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import type { ChromaKeySettings } from "@/types";
import { Scissors } from "lucide-react";
import { useState } from "react";
import type { EditorAction, EditorState } from "./editorReducer";

const PRESET_COLORS = [
  { hex: "#00FF00", label: "Green" },
  { hex: "#0000FF", label: "Blue" },
  { hex: "#FFFFFF", label: "White" },
  { hex: "#000000", label: "Black" },
  { hex: "#FF0000", label: "Red" },
  { hex: "#00FFFF", label: "Cyan" },
];

interface Props {
  state: EditorState;
  dispatch: React.Dispatch<EditorAction>;
}

function dispatchChroma(
  dispatch: React.Dispatch<EditorAction>,
  current: ChromaKeySettings,
  patch: Partial<ChromaKeySettings>,
) {
  dispatch({ type: "SET_CHROMA_KEY", payload: { ...current, ...patch } });
}

export function ChromaKeyPanel({ state, dispatch }: Props) {
  const chroma = state.chromaKeySettings;
  const [previewActive, setPreviewActive] = useState(false);

  const set = (patch: Partial<ChromaKeySettings>) =>
    dispatchChroma(dispatch, chroma, patch);

  // Normalize stored tolerance/edgeSoftness (may be 0–1 or 0–100)
  // We treat display values as 0–100 integers and store the same
  const toleranceDisplay =
    chroma.tolerance > 1
      ? chroma.tolerance
      : Math.round(chroma.tolerance * 100);
  const softnessDisplay =
    chroma.edgeSoftness > 1
      ? chroma.edgeSoftness
      : Math.round(chroma.edgeSoftness * 100);

  return (
    <div
      className="px-3 py-2 space-y-4 fade-in"
      data-ocid="toolpanel.chroma.panel"
    >
      {/* Header with enable toggle */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Scissors className="w-4 h-4 text-primary" />
          <span className="text-sm font-semibold text-foreground">
            Green Screen
          </span>
        </div>
        <Switch
          checked={chroma.enabled}
          onCheckedChange={(checked) => set({ enabled: checked })}
          data-ocid="toolpanel.chroma.enable_toggle"
          aria-label="Enable chroma key"
        />
      </div>

      <p className="text-[10px] text-muted-foreground -mt-2">
        Chroma Key (Green Screen)
      </p>

      {/* Color picker section — only when enabled */}
      {chroma.enabled && (
        <>
          {/* Key color picker */}
          <div className="space-y-2">
            <span className="text-xs text-muted-foreground font-medium">
              Key Color
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                className="w-9 h-9 rounded-lg border-2 border-border hover:border-primary/60 transition-smooth flex-shrink-0 cursor-pointer relative overflow-hidden"
                style={{ backgroundColor: chroma.keyColor }}
                onClick={() =>
                  document.getElementById("chroma-color-picker")?.click()
                }
                data-ocid="toolpanel.chroma.color_swatch"
                aria-label="Open color picker"
              />
              <input
                id="chroma-color-picker"
                type="color"
                value={chroma.keyColor}
                onChange={(e) => set({ keyColor: e.target.value })}
                className="sr-only"
                data-ocid="toolpanel.chroma.color_input"
              />
              <span className="text-xs font-mono text-muted-foreground uppercase">
                {chroma.keyColor}
              </span>
            </div>

            {/* Preset color swatches */}
            <div className="flex gap-1.5 flex-wrap">
              {PRESET_COLORS.map((preset) => (
                <button
                  key={preset.hex}
                  type="button"
                  className={`w-7 h-7 rounded-full border-2 transition-smooth ${
                    chroma.keyColor.toUpperCase() === preset.hex
                      ? "border-foreground scale-110 ring-1 ring-primary/60"
                      : "border-border/60 hover:border-foreground/50 hover:scale-105"
                  }`}
                  style={{ backgroundColor: preset.hex }}
                  onClick={() => set({ keyColor: preset.hex })}
                  data-ocid={`toolpanel.chroma.preset_${preset.label.toLowerCase()}`}
                  aria-label={`Set key color to ${preset.label}`}
                />
              ))}
            </div>
          </div>

          {/* Tolerance slider */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">Tolerance</span>
              <span className="text-xs font-bold text-primary">
                {toleranceDisplay}%
              </span>
            </div>
            <Slider
              min={0}
              max={100}
              step={1}
              value={[toleranceDisplay]}
              onValueChange={([v]) => set({ tolerance: v })}
              data-ocid="toolpanel.chroma.tolerance_slider"
            />
            <div className="flex justify-between text-[9px] text-muted-foreground">
              <span>0%</span>
              <span>100%</span>
            </div>
          </div>

          {/* Edge Softness slider */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">
                Edge Softness
              </span>
              <span className="text-xs font-bold text-primary">
                {softnessDisplay}%
              </span>
            </div>
            <Slider
              min={0}
              max={100}
              step={1}
              value={[softnessDisplay]}
              onValueChange={([v]) => set({ edgeSoftness: v })}
              data-ocid="toolpanel.chroma.softness_slider"
            />
            <div className="flex justify-between text-[9px] text-muted-foreground">
              <span>Crisp</span>
              <span>Soft</span>
            </div>
          </div>

          {/* Preview toggle */}
          <Button
            type="button"
            size="sm"
            variant={previewActive ? "default" : "outline"}
            className="w-full"
            onClick={() => setPreviewActive((v) => !v)}
            data-ocid="toolpanel.chroma.preview_toggle"
          >
            <Scissors className="w-3 h-3 mr-1.5" />
            {previewActive ? "Hide Chroma Preview" : "Show Chroma Preview"}
          </Button>

          {previewActive && (
            <div
              className="rounded-lg border border-primary/30 bg-primary/5 px-3 py-2.5 space-y-1"
              data-ocid="toolpanel.chroma.preview_state"
            >
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-primary animate-pulse flex-shrink-0" />
                <span className="text-xs font-medium text-primary">
                  Chroma key preview active
                </span>
              </div>
              <p className="text-[10px] text-muted-foreground break-all">
                <span
                  className="inline-block w-3 h-3 rounded-full mr-1 align-middle border border-border/40"
                  style={{ backgroundColor: chroma.keyColor }}
                />
                <span className="font-mono">{chroma.keyColor}</span> removed
              </p>
            </div>
          )}
        </>
      )}

      {/* Disabled state hint */}
      {!chroma.enabled && (
        <div
          className="text-center py-3"
          data-ocid="toolpanel.chroma.disabled_state"
        >
          <Scissors className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" />
          <p className="text-xs text-muted-foreground">
            Enable the toggle above to configure chroma key removal.
          </p>
        </div>
      )}
    </div>
  );
}
