import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import type { PiPLayer } from "@/types";
import { PictureInPicture, Plus, Trash2, Video } from "lucide-react";
import { useRef } from "react";
import type { EditorAction, EditorState } from "./editorReducer";

interface Props {
  state: EditorState;
  dispatch: React.Dispatch<EditorAction>;
}

export function PiPPanel({ state, dispatch }: Props) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const addPiPFromFile = (file: File) => {
    const url = URL.createObjectURL(file);
    const layer: PiPLayer = {
      id: `pip-${Date.now()}`,
      videoUrl: url,
      x: 5,
      y: 5,
      width: 30,
      height: 30,
      opacity: 1,
    };
    dispatch({ type: "ADD_PIP_LAYER", layer });
  };

  const addPiPFromMain = () => {
    const url = state.videoImport.videoUrl ?? "";
    const layer: PiPLayer = {
      id: `pip-${Date.now()}`,
      videoUrl: url,
      x: 5,
      y: 5,
      width: 30,
      height: 30,
      opacity: 1,
    };
    dispatch({ type: "ADD_PIP_LAYER", layer });
  };

  return (
    <div
      className="px-3 py-2 space-y-3 fade-in"
      data-ocid="toolpanel.pip.panel"
    >
      {/* Header */}
      <div className="flex items-center gap-2">
        <PictureInPicture className="w-4 h-4 text-primary" />
        <span className="text-sm font-semibold">Picture-in-Picture</span>
      </div>

      {/* Add buttons */}
      <div className="flex gap-2">
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="flex-1 border-primary/40 text-primary hover:bg-primary/10 text-xs h-8"
          onClick={() => fileInputRef.current?.click()}
          data-ocid="toolpanel.pip.add_button"
        >
          <Plus className="w-3 h-3 mr-1" />
          Add PiP Layer
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="flex-1 border-border/40 text-muted-foreground hover:text-foreground text-xs h-8"
          onClick={addPiPFromMain}
          data-ocid="toolpanel.pip.use_main_button"
        >
          <Video className="w-3 h-3 mr-1" />
          Use Main
        </Button>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="video/mp4,video/webm,video/quicktime"
        className="sr-only"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          addPiPFromFile(file);
          e.target.value = "";
        }}
      />

      {/* Layer list */}
      {state.pipLayers.length === 0 ? (
        <div
          className="flex flex-col items-center gap-2 py-6 text-center"
          data-ocid="toolpanel.pip.empty_state"
        >
          <PictureInPicture className="w-8 h-8 text-muted-foreground/40" />
          <p className="text-xs text-muted-foreground">
            No PiP layers yet. Add a layer to overlay video on your preview.
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {state.pipLayers.map((layer, i) => (
            <PiPLayerCard
              key={layer.id}
              layer={layer}
              index={i}
              dispatch={dispatch}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function PiPLayerCard({
  layer,
  index,
  dispatch,
}: {
  layer: PiPLayer;
  index: number;
  dispatch: React.Dispatch<EditorAction>;
}) {
  const update = (changes: Partial<PiPLayer>) =>
    dispatch({ type: "UPDATE_PIP_LAYER", id: layer.id, changes });

  return (
    <div
      className="p-2.5 rounded-xl bg-muted/30 border border-border/30 space-y-2"
      data-ocid={`toolpanel.pip.item.${index + 1}`}
    >
      {/* Title + remove */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <PictureInPicture className="w-3 h-3 text-primary" />
          <span className="text-xs font-semibold">PiP Layer {index + 1}</span>
        </div>
        <button
          type="button"
          className="p-1 rounded hover:bg-destructive/15 text-muted-foreground hover:text-destructive transition-smooth"
          onClick={() => dispatch({ type: "REMOVE_PIP_LAYER", id: layer.id })}
          data-ocid={`toolpanel.pip.delete_button.${index + 1}`}
          aria-label={`Remove PiP layer ${index + 1}`}
        >
          <Trash2 className="w-3 h-3" />
        </button>
      </div>

      {/* Position grid */}
      <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[10px] text-muted-foreground">
        <div>
          <div className="flex justify-between">
            <span>X</span>
            <span className="text-primary font-bold">
              {Math.round(layer.x)}%
            </span>
          </div>
          <Slider
            min={0}
            max={90}
            step={1}
            value={[layer.x]}
            onValueChange={([v]) => update({ x: v })}
            data-ocid={`toolpanel.pip.x_slider.${index + 1}`}
          />
        </div>
        <div>
          <div className="flex justify-between">
            <span>Y</span>
            <span className="text-primary font-bold">
              {Math.round(layer.y)}%
            </span>
          </div>
          <Slider
            min={0}
            max={90}
            step={1}
            value={[layer.y]}
            onValueChange={([v]) => update({ y: v })}
            data-ocid={`toolpanel.pip.y_slider.${index + 1}`}
          />
        </div>
        <div>
          <div className="flex justify-between">
            <span>W</span>
            <span className="text-primary font-bold">
              {Math.round(layer.width)}%
            </span>
          </div>
          <Slider
            min={5}
            max={90}
            step={1}
            value={[layer.width]}
            onValueChange={([v]) => update({ width: v })}
            data-ocid={`toolpanel.pip.width_slider.${index + 1}`}
          />
        </div>
        <div>
          <div className="flex justify-between">
            <span>H</span>
            <span className="text-primary font-bold">
              {Math.round(layer.height)}%
            </span>
          </div>
          <Slider
            min={5}
            max={90}
            step={1}
            value={[layer.height]}
            onValueChange={([v]) => update({ height: v })}
            data-ocid={`toolpanel.pip.height_slider.${index + 1}`}
          />
        </div>
      </div>

      {/* Opacity */}
      <div>
        <div className="flex justify-between text-[10px] text-muted-foreground mb-0.5">
          <span>Opacity</span>
          <span className="text-primary font-bold">
            {Math.round(layer.opacity * 100)}%
          </span>
        </div>
        <Slider
          min={0}
          max={100}
          step={1}
          value={[Math.round(layer.opacity * 100)]}
          onValueChange={([v]) => update({ opacity: v / 100 })}
          data-ocid={`toolpanel.pip.opacity_slider.${index + 1}`}
        />
      </div>
    </div>
  );
}
