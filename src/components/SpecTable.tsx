import type { LaptopSpecItem } from '@/src/types';

interface SpecTableProps {
  rows: LaptopSpecItem[];
  caption?: string;
}

export function SpecTable({ rows, caption }: SpecTableProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-surface">
      <table className="w-full text-right border-collapse">
        {caption && <caption className="sr-only">{caption}</caption>}
        <tbody className="divide-y divide-line">
          {rows.map((row) => (
            <tr
              key={row.label}
              className="transition-colors hover:bg-surface-muted/60"
            >
              <th
                scope="row"
                className="w-2/5 sm:w-1/3 px-5 py-3.5 text-sm font-medium text-ink-muted align-top"
              >
                {row.label}
              </th>
              <td className="px-5 py-3.5 text-sm font-medium text-ink tabular-nums align-top">
                {row.value}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
