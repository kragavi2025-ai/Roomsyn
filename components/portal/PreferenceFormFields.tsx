"use client";

import { Check } from "lucide-react";

function QuestionBadge({ number }: { number?: number }) {
  if (number === undefined) {
    return null;
  }
  return (
    <span className="inline-flex h-5 min-w-[28px] shrink-0 items-center justify-center rounded-md bg-purple-100 px-1.5 text-[11px] font-bold text-purple-800">
      Q{number}
    </span>
  );
}

interface RadioOptionGroupProps {
  questionNumber?: number;
  name: string;
  label: string;
  description?: string;
  options: readonly string[];
  value: string;
  onChange: (value: string) => void;
}

export function RadioOptionGroup({
  questionNumber,
  name,
  label,
  description,
  options,
  value,
  onChange,
}: RadioOptionGroupProps) {
  return (
    <fieldset className="space-y-2">
      <div className="flex items-start justify-between gap-3">
        <legend className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-900 sm:text-sm">
          <QuestionBadge number={questionNumber} />
          <span>{label}</span>
          <span className="text-[11px] font-normal text-slate-400">
            (Optional)
          </span>
        </legend>
        {value && (
          <button
            type="button"
            onClick={() => onChange("")}
            className="shrink-0 cursor-pointer text-xs font-semibold text-purple-700 hover:text-purple-900"
          >
            Clear
          </button>
        )}
      </div>
      {description && (
        <p className="text-[11px] text-slate-500">{description}</p>
      )}

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {options.map((option) => {
          const checked = value === option;
          return (
            <label
              key={option}
              className={`flex min-h-[38px] cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition-all ${
                checked
                  ? "border-purple-700 bg-purple-50 text-purple-950 ring-1 ring-purple-700/20"
                  : "border-purple-200/80 bg-[#faf8ff] text-slate-700 hover:border-purple-300 hover:bg-purple-50/50"
              }`}
            >
              <input
                type="radio"
                name={name}
                value={option}
                checked={checked}
                onChange={() => onChange(option)}
                className="h-3.5 w-3.5 shrink-0 accent-purple-700"
              />
              <span className="leading-tight">{option}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

interface SelectFieldProps {
  questionNumber?: number;
  id: string;
  label: string;
  value: string;
  options: readonly string[];
  placeholder?: string;
  onChange: (value: string) => void;
}

export function SelectField({
  questionNumber,
  id,
  label,
  value,
  options,
  placeholder = "Select an option (optional)",
  onChange,
}: SelectFieldProps) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-start justify-between gap-3">
        <label
          htmlFor={id}
          className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-900 sm:text-sm"
        >
          <QuestionBadge number={questionNumber} />
          <span>{label}</span>
          <span className="text-[11px] font-normal text-slate-400">
            (Optional)
          </span>
        </label>
        {value && (
          <button
            type="button"
            onClick={() => onChange("")}
            className="shrink-0 cursor-pointer text-xs font-semibold text-purple-700 hover:text-purple-900"
          >
            Clear
          </button>
        )}
      </div>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="min-h-[40px] w-full rounded-lg border border-purple-200/90 bg-[#faf8ff] px-3 py-2 text-xs font-medium text-slate-900 focus:border-purple-600 focus:bg-white focus:outline-none sm:max-w-md"
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </div>
  );
}

interface TimeFieldProps {
  questionNumber?: number;
  id: string;
  label: string;
  hint?: string;
  value: string;
  error?: string;
  onChange: (value: string) => void;
}

export function TimeField({
  questionNumber,
  id,
  label,
  hint,
  value,
  error,
  onChange,
}: TimeFieldProps) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-start justify-between gap-3">
        <label
          htmlFor={id}
          className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-900 sm:text-sm"
        >
          <QuestionBadge number={questionNumber} />
          <span>{label}</span>
          <span className="text-[11px] font-normal text-slate-400">
            (Optional)
          </span>
        </label>
        {value && (
          <button
            type="button"
            onClick={() => onChange("")}
            className="shrink-0 cursor-pointer text-xs font-semibold text-purple-700 hover:text-purple-900"
          >
            Clear
          </button>
        )}
      </div>
      {hint && <p className="text-[11px] text-slate-500">{hint}</p>}
      <input
        id={id}
        type="time"
        value={value}
        aria-invalid={Boolean(error)}
        onChange={(e) => onChange(e.target.value)}
        className={`min-h-[40px] w-full rounded-lg border px-3 py-2 text-xs font-medium text-slate-900 focus:bg-white focus:outline-none sm:max-w-xs ${
          error
            ? "border-red-400 bg-red-50/40 focus:border-red-600"
            : "border-purple-200/90 bg-[#faf8ff] focus:border-purple-600"
        }`}
      />
      {error && (
        <p role="alert" className="text-[11px] font-medium text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}

interface CheckboxGroupProps {
  questionNumber?: number;
  label: string;
  description?: string;
  options: readonly string[];
  selectedValues: string[];
  onToggle: (value: string) => void;
  onClear?: () => void;
}

export function CheckboxGroup({
  questionNumber,
  label,
  description,
  options,
  selectedValues,
  onToggle,
  onClear,
}: CheckboxGroupProps) {
  return (
    <fieldset className="space-y-2">
      <div className="flex items-start justify-between gap-3">
        <legend className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-900 sm:text-sm">
          <QuestionBadge number={questionNumber} />
          <span>{label}</span>
          <span className="text-[11px] font-normal text-slate-400">
            (Multi-select · Optional)
          </span>
        </legend>
        {onClear && selectedValues.length > 0 && (
          <button
            type="button"
            onClick={onClear}
            className="shrink-0 cursor-pointer text-xs font-semibold text-purple-700 hover:text-purple-900"
          >
            Clear
          </button>
        )}
      </div>
      {description && (
        <p className="text-[11px] text-slate-500">{description}</p>
      )}

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {options.map((option) => {
          const checked = selectedValues.includes(option);
          return (
            <label
              key={option}
              className={`flex min-h-[38px] cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition-all focus-within:ring-2 focus-within:ring-purple-600 focus-within:ring-offset-1 ${
                checked
                  ? "border-purple-700 bg-purple-50 text-purple-950"
                  : "border-purple-200/80 bg-[#faf8ff] text-slate-700 hover:border-purple-300 hover:bg-purple-50/50"
              }`}
            >
              <input
                type="checkbox"
                checked={checked}
                onChange={() => onToggle(option)}
                className="sr-only"
              />
              <span
                aria-hidden="true"
                className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded border ${
                  checked
                    ? "border-purple-700 bg-purple-700 text-white"
                    : "border-purple-300 bg-white"
                }`}
              >
                {checked && <Check className="h-2.5 w-2.5" />}
              </span>
              <span className="leading-tight">{option}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
