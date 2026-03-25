import { useState, useRef, useEffect } from "react";

interface EditableBlockProps {
  label: string;
  initialValue: string;
  onSave: (value: string) => void;
  multiline?: boolean;
}

export function EditableBlock({
  label,
  initialValue,
  onSave,
  multiline = true,
}: EditableBlockProps) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(initialValue);
  const inputRef = useRef<HTMLTextAreaElement | HTMLInputElement>(null);

  useEffect(() => {
    setValue(initialValue);
  }, [initialValue]);

  useEffect(() => {
    if (editing && inputRef.current) {
      inputRef.current.focus();
    }
  }, [editing]);

  const handleSave = () => {
    setEditing(false);
    if (value !== initialValue) {
      onSave(value);
    }
  };

  if (editing) {
    const sharedClass =
      "w-full p-2 rounded-md border border-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-400 text-sm";

    return (
      <div>
        <label className="text-xs font-medium text-gray-500 mb-1 block">
          {label}
        </label>
        {multiline ? (
          <textarea
            ref={inputRef as React.RefObject<HTMLTextAreaElement>}
            className={`${sharedClass} min-h-[80px]`}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onBlur={handleSave}
          />
        ) : (
          <input
            ref={inputRef as React.RefObject<HTMLInputElement>}
            className={sharedClass}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onBlur={handleSave}
            onKeyDown={(e) => e.key === "Enter" && handleSave()}
          />
        )}
      </div>
    );
  }

  return (
    <div
      className="group cursor-pointer p-2 -m-2 rounded-md hover:bg-gray-50 transition-colors"
      onClick={() => setEditing(true)}
    >
      <label className="text-xs font-medium text-gray-400 mb-1 block pointer-events-none">
        {label}
      </label>
      <p className="text-sm text-gray-800 whitespace-pre-wrap">
        {value || <span className="text-gray-400 italic">Click to edit...</span>}
      </p>
    </div>
  );
}
