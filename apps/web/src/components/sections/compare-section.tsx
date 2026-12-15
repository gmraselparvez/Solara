import { Check, X } from "lucide-react";
import { SectionShell } from "@salora/ui/components/section-shell";
import { SectionHeader } from "@salora/ui/components/section-header";
import { cn } from "@salora/ui/lib/cn";
import type { SectionProps } from "./types";

/**
 * SALORA vs the alternatives the visitor is really weighing (cooking at home,
 * ordering from apps). "yes" / "no" become a tick / cross; anything else shows
 * as short text. The brand column is tinted and lifted so the eye lands there.
 * Geometry: label column 1.6fr, three value columns 1fr, 64px rows.
 */
export function CompareSection({ data }: SectionProps<"compare">) {
  if (data.rows.length === 0) return null;
  const inverted = data.tone === "brand";
  const columns = [data.brandColumn || "SALORA", data.columnA, data.columnB];

  return (
    <SectionShell tone={data.tone} anchor={data.anchor}>
      <SectionHeader kicker={data.kicker} heading={data.heading} body={data.body} inverted={inverted} align="center" />
      <div className="mx-auto max-w-4xl overflow-hidden rounded-card border border-line bg-white shadow-card">
        <table className="w-full table-fixed border-collapse text-left">
          <colgroup>
            <col className="w-[40%] sm:w-[46%]" />
            <col className="w-[20%] sm:w-[18%]" />
            <col className="w-[20%] sm:w-[18%]" />
            <col className="w-[20%] sm:w-[18%]" />
          </colgroup>
          <thead>
            <tr className="border-b border-line">
              <th scope="col" className="px-4 py-4 text-small font-medium text-ink-muted sm:px-6">
                <span className="sr-only">Compared</span>
              </th>
              {columns.map((col, i) => (
                <th
                  key={i}
                  scope="col"
                  className={cn(
                    "px-2 py-4 text-center text-caption font-semibold sm:text-small",
                    i === 0 ? "bg-brand text-on-brand" : "text-ink",
                  )}
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {data.rows.map((row, i) => (
              <tr key={i} className="h-16">
                <th scope="row" className="px-4 py-3 text-small font-medium text-ink sm:px-6 sm:text-body">
                  {row.label}
                </th>
                <Cell value={row.brand} brand />
                <Cell value={row.a} />
                <Cell value={row.b} />
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {data.footnote ? <p className={cn("mx-auto mt-6 max-w-4xl text-center text-caption", inverted ? "text-on-brand/70" : "text-ink-muted")}>{data.footnote}</p> : null}
    </SectionShell>
  );
}

function Cell({ value, brand = false }: { value: string; brand?: boolean }) {
  const v = value.trim().toLowerCase();
  return (
    <td className={cn("px-2 py-3 text-center", brand && "bg-brand/[0.06]")}>
      {v === "yes" ? (
        <span className={cn("inline-flex size-7 items-center justify-center rounded-full", brand ? "bg-brand text-on-brand" : "bg-brand/10 text-brand")}>
          <Check aria-hidden="true" strokeWidth={2.5} className="size-4" />
          <span className="sr-only">Yes</span>
        </span>
      ) : v === "no" ? (
        <span className="inline-flex size-7 items-center justify-center rounded-full bg-sand text-ink-muted">
          <X aria-hidden="true" strokeWidth={2.5} className="size-4" />
          <span className="sr-only">No</span>
        </span>
      ) : (
        <span className={cn("text-caption sm:text-small", brand ? "font-semibold text-brand" : "text-ink-muted")}>{value || "–"}</span>
      )}
    </td>
  );
}
