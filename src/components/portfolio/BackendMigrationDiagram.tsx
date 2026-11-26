import { Fragment, useState } from "react";
import { backendDiagramContent as copy } from "@/data/portfolio";
import { cn } from "@/lib/utils";

type Row = (typeof copy.rows)[number];

function Arrow() {
  return (
    <span aria-hidden="true" className="self-center font-mono text-xs text-muted-foreground">
      <span className="md:hidden">↓</span><span className="hidden md:inline">→</span>
    </span>
  );
}

function Boxes({ row, after }: { row: Row; after: boolean }) {
  const accent = after && row.changed;
  const names = after ? row.after : row.before;
  const box = cn("min-w-0 border bg-background px-3 py-2 font-mono text-[11px] [overflow-wrap:anywhere]", accent ? "border-primary text-primary" : "border-border text-muted-foreground");
  return (
    <div key={after ? "after" : "before"} className="bm-fade min-w-0">
      <div className="flex flex-col items-stretch gap-2 md:flex-row md:flex-wrap md:items-center">
        {names.map((name, i) => (
          <Fragment key={name + i}>
            {i > 0 && <Arrow />}
            <div className={box}>
              <p>{name}</p>
              {after && "subRows" in row && name === "Cognito" && (
                <div className="mt-2 space-y-1.5">
                  {row.subRows.map((s) => <p key={s} className="border border-primary px-2 py-1 text-[10px] leading-snug">{s}</p>)}
                </div>
              )}
            </div>
          </Fragment>
        ))}
      </div>
      {after && "note" in row && <p className={cn("mt-1.5 text-[11px]", accent ? "text-primary" : "text-muted-foreground")}>{row.note}</p>}
    </div>
  );
}

export function BackendMigrationDiagram() {
  const [after, setAfter] = useState(true);
  const opt = (value: boolean, label: string) => (
    <button type="button" aria-pressed={after === value} onClick={() => setAfter(value)}
      className={cn("min-h-9 border px-3 py-2 font-mono text-[11px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary", after === value ? "border-primary text-primary" : "border-border text-muted-foreground hover:text-foreground")}>
      {label}
    </button>
  );
  return (
    <figure className="min-w-0">
      <div className="mb-5 flex flex-wrap gap-2">{opt(false, copy.before)}{opt(true, copy.after)}</div>
      <div className="space-y-4">
        {copy.rows.map((row) => (
          <div key={row.label} className="grid min-w-0 gap-2 border-t border-border pt-4 md:grid-cols-[minmax(0,12rem)_minmax(0,1fr)] md:gap-4">
            <p className="font-mono text-[11px] uppercase tracking-normal text-muted-foreground md:pt-2">{row.label}</p>
            <Boxes key={String(after)} row={row} after={after} />
          </div>
        ))}
      </div>
      <p key={String(after)} className="bm-fade mt-5 border-t border-border pt-4 text-sm text-body">{after ? copy.summaryAfter : copy.summaryBefore}</p>
      <figcaption className="mt-4 text-xs leading-relaxed text-muted-foreground">{copy.caption}</figcaption>
    </figure>
  );
}
