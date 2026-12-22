import React from "react";
import ScrollArea from "@/Components/common/ScrollArea";

export default function FaturaImportPreview({ hasPreview, headers, previewRows, rows }) {
  if (!hasPreview) return null;

  return (
    <div className="rounded-lg border border-line bg-surface-raised shadow-sm">
      <div className="border-b border-line px-3 py-2 text-xs font-medium text-content-secondary">
        Pré-visualização das primeiras {previewRows.length} linhas
      </div>
      <ScrollArea maxHeightClassName="max-h-64">
        <table className="min-w-full text-xs">
          <thead className="bg-surface-sunken">
            <tr>
              {headers.map((header) => (
                <th
                  key={header}
                  className="px-2 py-1 text-left text-xs font-semibold text-content-secondary border-b border-line"
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line bg-surface-raised">
            {previewRows.map((row, idx) => (
              <tr
                key={idx}
                className={idx % 2 === 0 ? "bg-surface-sunken" : ""}
              >
                {headers.map((header) => (
                  <td
                    key={header}
                    className="px-2 py-1 text-xs text-content-primary whitespace-nowrap max-w-xs truncate"
                    title={row[header] != null ? String(row[header]) : ""}
                  >
                    {row[header] != null ? String(row[header]) : ""}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </ScrollArea>
      <div className="flex justify-between bg-surface-sunken px-3 py-2 text-xs text-content-muted">
        <span>Total de linhas detectadas: {rows.length}</span>
        <span>Mostrando as primeiras {previewRows.length} linhas</span>
      </div>
    </div>
  );
}
