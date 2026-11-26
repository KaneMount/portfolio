import { ArrowUpRight } from "lucide-react";
import type { DeepDive } from "@/data/portfolio";
import { BulletList } from "./ui";
import { MinimapReplicationDiagram } from "./MinimapReplicationDiagram";
import { BackendMigrationDiagram } from "./BackendMigrationDiagram";

function Part({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-2 font-mono text-[11px] uppercase tracking-[0.2em] text-primary">{label}</p>
      {children}
    </div>
  );
}

export function DeepDiveCard({ d }: { d: DeepDive }) {
  return (
    <div className="border border-border bg-card p-5 md:p-7">
      <p className="font-mono text-xs uppercase tracking-[0.12em] text-muted-foreground">{d.label}</p>
      <h4 className="mt-2 text-xl font-bold tracking-tight text-foreground md:text-2xl">{d.title}</h4>
      <div className="mt-6 max-w-[70ch] space-y-6 text-sm leading-relaxed text-body">
        <Part label="Problem"><p>{d.problem}</p></Part>
        <Part label="Decision"><BulletList items={d.decision} /></Part>
        <Part label="Trade-off"><p>{d.tradeoff}</p></Part>
        <Part label="Evidence"><p>{d.evidence}</p></Part>
      </div>
      {d.diagram === "minimap-replication" && <div className="mt-8"><MinimapReplicationDiagram /></div>}
      {d.diagram === "backend-migration" && <div className="mt-8"><BackendMigrationDiagram /></div>}
      {d.link && (
        <a href={d.link.url} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex items-start gap-1.5 text-sm text-primary underline-offset-4 transition-colors hover:text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
          <span>{d.link.label}</span><ArrowUpRight size={14} aria-hidden className="mt-1 shrink-0" />
        </a>
      )}
    </div>
  );
}
