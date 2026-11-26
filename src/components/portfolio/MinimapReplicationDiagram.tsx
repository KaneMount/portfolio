import { cn } from "@/lib/utils";

const head = "mb-3 font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground";
const box = "border border-border bg-background p-3";
const boxTitle = "font-mono text-xs text-foreground";
const boxText = "mt-1 text-xs leading-snug text-body";

function Arrow() {
  return (
    <div aria-hidden className="flex items-center justify-center py-2 md:px-2 md:py-0">
      <span className="font-mono text-primary rotate-90 md:rotate-0">→</span>
    </div>
  );
}

const chips: [string, string][] = [
  ["Timer", "about 2 updates per second"],
  ["Visibility", "enemies only when seen"],
  ["Quantize", "2D map position only"],
  ["Delta", "changed entries only"],
];

export function MinimapReplicationDiagram() {
  return (
    <figure className="min-w-0">
      <div className="flex flex-col md:flex-row md:items-center">
        <div className="min-w-0 md:flex-1">
          <p className={head}>Server</p>
          <div className="space-y-2">
            <div className={box}><p className={boxTitle}>GameState</p><p className={boxText}>structures · minions · jungle camps</p></div>
            <div className={box}><p className={boxTitle}>PlayerStates</p><p className={boxText}>heroes (players + AI)</p></div>
          </div>
        </div>
        <Arrow />
        <div className="min-w-0 md:flex-1">
          <p className={head}>Minimap data</p>
          <div className={box}>
            <p className={cn(boxTitle, "break-words")}>FFastArraySerializer array</p>
            <ul className="mt-2 space-y-1.5">
              {chips.map(([t, d]) => (
                <li key={t} className="border border-border/70 px-2 py-1 text-xs">
                  <span className="font-mono text-primary">{t}</span>
                  <span className="text-muted-foreground"> – </span>
                  <span className="text-body">{d}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="min-w-0 md:flex-1 md:pl-0">
          <div className="flex flex-col md:flex-row md:items-stretch">
            <div className="min-w-0 flex-1">
              <p className={cn(head, "mt-2 md:mt-0")}>Clients</p>
              <div className="space-y-3">
                <div className="flex flex-col md:flex-row md:items-center">
                  <div aria-hidden className="mm-line relative mx-auto h-8 w-px bg-primary md:mx-0 md:h-px md:w-10 md:shrink-0">
                    <span className="mm-dot absolute h-1.5 w-1.5 bg-primary" />
                  </div>
                  <div className={cn(box, "min-w-0 flex-1 border-primary")}>
                    <p className="font-mono text-xs text-primary">Client A · minimap open</p>
                    <p className={boxText}>receives updates, interpolates positions</p>
                  </div>
                </div>
                <div className="flex flex-col md:flex-row md:items-center">
                  <div aria-hidden className="mx-auto h-8 w-0 border-l border-dashed border-muted-foreground md:mx-0 md:h-0 md:w-10 md:shrink-0 md:border-l-0 md:border-t" />
                  <div className={cn(box, "min-w-0 flex-1 opacity-70")}>
                    <p className="font-mono text-xs text-muted-foreground">Client B · minimap closed</p>
                    <p className="mt-1 text-xs text-muted-foreground">nothing sent</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <figcaption className="mt-4 text-xs text-muted-foreground">
        Minimap replication: server state is filtered, quantized and delta-compressed into one array, sent only to players with the minimap open.
      </figcaption>
    </figure>
  );
}
