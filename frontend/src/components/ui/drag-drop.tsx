import { useState } from 'react';
import { FileText, X, Upload } from 'lucide-react';
import { toast } from 'sonner';

interface DragDropZoneProps {
  value: File | string | null;
  onSelect: (file: File | null) => void;
  accept: string;
  maxSizeMB?: number;
  className?: string;
  disabled?: boolean;
}

export function DragDropZone({
  value,
  onSelect,
  maxSizeMB = 5,
  className = '',
  disabled = false,
  accept = 'application/pdf',
}: DragDropZoneProps) {
  const [isDragging, setIsDragging] = useState(false);

  const maxSizeBytes = maxSizeMB * 1024 * 1024;

  const validateAndSelectFile = (file: File | null) => {
    if (!file || disabled) return;

    if (file.size > maxSizeBytes) {
      toast.error(`File is too large. Max size allowed is ${maxSizeMB}MB.`);
      return;
    }

    if (file.type !== accept && !file.name.toLowerCase().endsWith(accept.split('/')[1])) {
      toast.error(`Invalid file type. Please upload a ${accept.split('/')[1]} file.`);
      return;
    }

    onSelect(file);
  };

  const getFileName = (file: File | string | null) => {
    if (!file) return '';
    if (typeof file === 'string') {
      const parts = file.split('/');
      return parts[parts.length - 1] || 'Resume.pdf';
    }
    return file.name;
  };

  return (
    <div className={`space-y-3 ${className}`}>
      <input
        type="file"
        accept={accept}
        className="hidden"
        id="drag-drop-input"
        onChange={(e) => validateAndSelectFile(e.target.files?.[0] || null)}
        disabled={disabled}
      />

      <label
        htmlFor={disabled ? undefined : 'drag-drop-input'}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setIsDragging(true);
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          setIsDragging(false);
        }}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          if (!disabled) validateAndSelectFile(e.dataTransfer.files?.[0] || null);
        }}
        className={`flex flex-col items-center justify-center border-2 border-dashed rounded-xl transition-all min-h-[140px] p-4 text-center ${
          disabled
            ? 'opacity-50 cursor-not-allowed border-border bg-muted/10'
            : isDragging
              ? 'cursor-pointer border-primary bg-primary/5'
              : 'cursor-pointer border-border bg-muted/20 hover:bg-muted/50 hover:border-slate-400'
        }`}
      >
        {value ? (
          <div className="flex flex-col items-center gap-3">
            <div className="relative group size-20 rounded-lg overflow-hidden bg-primary/10 flex items-center justify-center border border-border">
              <FileText className="size-10 text-primary" />
              {!disabled && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    onSelect(null);
                  }}
                  className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white"
                >
                  <X className="size-5" />
                </button>
              )}
            </div>
            <p className="text-sm font-medium text-foreground truncate max-w-[200px]">
              {getFileName(value)}
            </p>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center gap-2">
            <div className="size-10 rounded-full bg-muted flex items-center justify-center border border-border shadow-sm">
              <Upload
                className={`size-5 transition-transform ${
                  isDragging && !disabled ? 'text-primary scale-110' : 'text-muted-foreground'
                }`}
              />
            </div>
            <div className="text-xs space-y-0.5">
              <p className="font-bold text-foreground">
                {disabled ? 'Processing...' : 'Drop PDF here or click to upload'}
              </p>
              <p className="text-muted-foreground">Maximum: {maxSizeMB}MB</p>
            </div>
          </div>
        )}
      </label>
    </div>
  );
}
