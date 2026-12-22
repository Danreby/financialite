import React, { useRef } from "react";
import { Upload, FileSpreadsheet } from "lucide-react";

export default function FaturaImportFileInput({ isLoading, fileName, onChange }) {
  const inputRef = useRef(null);

  return (
    <div className="space-y-1.5">
      <label className="block text-sm font-medium text-content-secondary">
        Arquivo Excel
      </label>
      <div
        onClick={() => !isLoading && inputRef.current?.click()}
        className={`relative flex flex-col items-center justify-center gap-2.5 rounded-xl border-2 border-dashed p-8 text-center transition-all ${
          isLoading
            ? 'border-line bg-surface-sunken cursor-not-allowed opacity-60'
            : fileName
            ? 'border-theme-accent bg-theme-accent-light dark:bg-[rgba(var(--theme-accent-rgb),0.08)] cursor-pointer'
            : 'border-line bg-surface-sunken hover:border-theme-accent hover:bg-theme-accent-light/40 dark:hover:border-theme-accent cursor-pointer'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".xlsx,.xls,.csv"
          onChange={onChange}
          disabled={isLoading}
          className="hidden"
        />

        {fileName ? (
          <>
            <FileSpreadsheet className="w-9 h-9 text-theme-accent" />
            <div>
              <p className="text-sm font-semibold text-content-primary break-all">{fileName}</p>
              <p className="text-xs text-content-muted mt-0.5">Clique para trocar o arquivo</p>
            </div>
          </>
        ) : (
          <>
            <Upload className="w-9 h-9 text-content-muted" />
            <div>
              <p className="text-sm font-semibold text-content-secondary">
                Clique para selecionar
              </p>
              <p className="text-xs text-content-muted mt-0.5">
                Formatos aceitos: <span className="font-medium">.xlsx, .xls, .csv</span>
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
