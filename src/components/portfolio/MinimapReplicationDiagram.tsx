import { useEffect, useState } from "react";
import { Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { minimapDiagramContent as copy } from "@/data/portfolio";
import { cn } from "@/lib/utils";

const loop: readonly (readonly [boolean, boolean])[] = [
  [false, false], [true, false], [true, true], [false, true], [false, false],
];
const heading = "font-mono text-[11px] uppercase tracking-normal text-muted-foreground";

function Connector({ open, className }: { open: boolean; className: string }) {
  return (
    <div aria-hidden="true" className={cn("mm-connector", open && "mm-connector-open", className)}>
      {open && <span className="mm-packet" />}
    </div>
  );
}

function PlayerState({ player, open }: { player: 0 | 1; open: boolean }) {
  return (
    <div className={cn("mm-player border border-border bg-background p-3", player === 0 ? "mm-player-a" : "mm-player-b")}>
      <p className="mb-3 font-mono text-xs text-foreground">{copy.playerStates[player]}</p>
      <div className="space-y-2">
        {[copy.structures, copy.minions].map((label) => (
          <div key={label} className={cn("border px-2 py-2 transition-colors", open ? "border-primary text-primary" : "border-border text-muted-foreground")}>
            <p className="font-mono text-[11px]">{label}</p>
            <p className="mt-1 text-[11px] leading-snug">{copy.ownerOnly}</p>
            <p className={cn("mt-1 text-[10px] leading-snug", open && "invisible")} aria-hidden={open}>{copy.notUpdated}</p>
          </div>
        ))}
        <div className="mm-hero border border-primary px-2 py-2 text-primary">
          <p className="font-mono text-[11px]">{copy.heroes}</p>
          <p className="mt-1 text-[11px]">{copy.replicated}</p>
        </div>
      </div>
    </div>
  );
}

function Client({ player, open }: { player: 0 | 1; open: boolean }) {
  return (
    <div className={cn("mm-client border border-border bg-background p-3", player === 0 ? "mm-client-a" : "mm-client-b")}>
      <p className={cn(heading, "mb-3")}>{copy.clients[player]}</p>
      <p className="font-mono text-[11px] leading-relaxed text-body">{copy.copy}</p>
      <p className={cn("mt-3 inline-block border px-2 py-1 font-mono text-[10px]", open ? "border-primary text-primary" : "border-border text-muted-foreground")}>
        {open ? copy.open : copy.closed}
      </p>
      <div className="mt-4 flex justify-center" aria-hidden="true">
        <div className={cn("mm-map", !open && "invisible")}>
          {[0, 1, 2, 3].map((dot) => <span key={dot} className={`mm-unit mm-unit-${dot}`} />)}
        </div>
      </div>
    </div>
  );
}

export function MinimapReplicationDiagram() {
  const [maps, setMaps] = useState<readonly [boolean, boolean]>([false, false]);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncPreference = () => {
      setReducedMotion(preference.matches);
      setPlaying(!preference.matches);
      setStep(preference.matches ? 1 : 0);
      setMaps(preference.matches ? [true, false] : [false, false]);
    };
    syncPreference();
    preference.addEventListener("change", syncPreference);
    return () => preference.removeEventListener("change", syncPreference);
  }, []);

  useEffect(() => {
    if (!playing || reducedMotion) return;
    const timer = window.setInterval(() => {
      setStep((previous) => (previous + 1) % loop.length);
    }, 3000);
    return () => window.clearInterval(timer);
  }, [playing, reducedMotion]);

  useEffect(() => {
    if (playing) setMaps(loop[step] ?? [false, false]);
  }, [step, playing]);

  const toggle = (player: 0 | 1) => {
    setPlaying(false);
    setMaps((previous) => player === 0 ? [!previous[0], previous[1]] : [previous[0], !previous[1]]);
  };
  const togglePlayback = () => {
    if (reducedMotion) return;
    if (!playing) {
      // Resume from the current manual state rather than jumping to a different one.
      setStep(loop.findIndex((state) => state[0] === maps[0] && state[1] === maps[1]));
    }
    setPlaying((previous) => !previous);
  };
  const openCount = Number(maps[0]) + Number(maps[1]);
  const costPercent = openCount === 0 ? 10 : openCount === 1 ? 40 : 70;
  const stateLabel = `${copy.stateClients[0]} ${maps[0] ? copy.open : copy.closed}, ${copy.stateClients[1]} ${maps[1] ? copy.open : copy.closed}`;

  return (
    <figure className="min-w-0" aria-label={stateLabel}>
      <div className="mb-5 max-w-xs border border-border bg-background p-3">
        <p className={cn(heading, "mb-3")}>{copy.cost}</p>
        {[copy.bandwidth, copy.work].map((label) => (
          <div key={label} className="mb-3">
            <p className="mb-1.5 text-xs text-body">{label}</p>
            <div aria-hidden="true" className="h-1.5 bg-border">
              <div className="mm-cost-fill h-full bg-primary" style={{ width: `${costPercent}%` }} />
            </div>
          </div>
        ))}
        <p className="text-[11px] text-muted-foreground">{copy.costNote}</p>
      </div>

      <div className="mm-layout">
        <div className="mm-server">
          <p className={cn(heading, "mm-server-heading")}>{copy.server}</p>
          <div className="mm-game-state border border-border bg-background p-3">
            <p className="font-mono text-xs text-foreground">{copy.gameState}</p>
            <div className="mm-timer mt-2 border border-primary p-2 text-primary">
              <p className="font-mono text-[11px]">{copy.timerTitle}</p>
              <p className="mt-1 text-[11px] leading-snug">{copy.timerLine}</p>
              <p className="mt-1 text-[10px] leading-snug">{copy.timerNote}</p>
            </div>
          </div>
          <Connector open={maps[0]} className="mm-input-a" />
          <PlayerState player={0} open={maps[0]} />
          <Connector open={maps[1]} className="mm-input-b" />
          <PlayerState player={1} open={maps[1]} />
        </div>
        <Connector open={maps[0]} className="mm-output-a" />
        <Client player={0} open={maps[0]} />
        <Connector open={maps[1]} className="mm-output-b" />
        <Client player={1} open={maps[1]} />
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        {([0, 1] as const).map((player) => (
          <Button key={player} variant="ghost" size="sm" onClick={() => toggle(player)} aria-pressed={maps[player]} aria-label={copy.toggles[player]}
            className={cn("h-auto min-h-9 whitespace-normal rounded-none border px-3 py-2 font-mono text-[11px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary", maps[player] ? "border-primary text-primary" : "border-border text-muted-foreground")}>
            {copy.toggles[player]} <span aria-hidden="true">{maps[player] ? copy.on : copy.off}</span>
          </Button>
        ))}
        <Button variant="ghost" size="sm" onClick={togglePlayback} aria-pressed={playing} disabled={reducedMotion}
          className="min-h-9 rounded-none border border-border font-mono text-[11px] text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
          {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}{playing ? copy.pause : copy.play}
        </Button>
      </div>
      <figcaption className="mt-4 text-xs leading-relaxed text-muted-foreground">{copy.caption}</figcaption>
    </figure>
  );
}