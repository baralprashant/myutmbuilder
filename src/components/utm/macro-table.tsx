import type { Platform } from '@/lib/platforms';

/**
 * Reference table of a platform's macros. Rendered on the per-platform pages
 * as the substance search engines and readers are actually looking for.
 */
export function MacroTable({ platform }: { platform: Platform }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-border">
      <table className="w-full text-sm">
        <caption className="sr-only">
          {platform.name} dynamic URL macros
        </caption>
        <thead className="bg-muted/50">
          <tr>
            <th scope="col" className="px-4 py-2 text-left font-medium">
              {platform.inlineMacros ? 'Macro' : 'Dynamic value'}
            </th>
            <th scope="col" className="px-4 py-2 text-left font-medium">
              Returns
            </th>
          </tr>
        </thead>
        <tbody>
          {platform.macros.map((macro) => (
            <tr key={macro.token} className="border-t border-border">
              <td className="px-4 py-2 font-mono text-xs">{macro.token}</td>
              <td className="px-4 py-2 text-muted-foreground">
                {macro.label}. {macro.description}.
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
