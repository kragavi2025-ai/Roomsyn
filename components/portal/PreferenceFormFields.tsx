"use client";

import { Check } from "lucide-react";

interface RadioOptionGroupProps {
  name: string;
  label: string;
  description?: string;
  options: readonly string[];
  value: string;
  onChange: (value: string) => void;
}

export function RadioOptionGroup({
  name,
  label,
  description,
  options,
  value,
  onChange,
}: RadioOptionGroupProps) {
  return (
    <fieldset className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <legend className="text-xs font-semibold text-slate-900">
          {label}{" "}
          <span className="font-normal text-slate-400">(Optional)</span>
        </legend>
        {value && (
          <button
            type="button"
            onClick={() => onChange("")}
            className="text-[11px] font-semibold text-purple-700 hover:text-purple-900"
          >
            Clear
          </button>
        )}
      </div>
      {description && (
        <p className="text-[11px] text-slate-500">{description}</p>
      )}

      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 lg:grid-cols-4">
        {options.map((option) => {
          const checked = value === option;
          return (
            <label
              key={option}
              className={`flex min-h-[36px] cursor-pointer items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition-all ${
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
  id: string;
  label: string;
  value: string;
  options: readonly string[];
  placeholder?: string;
  onChange: (value: string) => void;
}

export function SelectField({
  id,
  label,
  value,
  options,
  placeholder = "Select an option (optional)",
  onChange,
}: SelectFieldProps) {
  return (
    <div>
      <label
        htmlFor={id}
        className="block text-xs font-semibold text-slate-900"
      >
        {label}{" "}
        <span className="font-normal text-slate-400">(Optional)</span>
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1.5 min-h-[38px] w-full rounded-lg border border-purple-200/90 bg-[#faf8ff] px-3 py-1.5 text-xs font-medium text-slate-900 focus:border-purple-600 focus:bg-white focus:outline-none"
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
  id: string;
  label: string;
  hint?: string;
  value: string;
  error?: string;
  onChange: (value: string) => void;
}

export function TimeField({
  id,
  label,
  hint,
  value,
  error,
  onChange,
}: TimeFieldProps) {
  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={id}
          className="block text-xs font-semibold text-slate-900"
        >
          {label}{" "}
          <span className="font-normal text-slate-400">(Optional)</span>
        </label>
        {value && (
          <button
            type="button"
            onClick={() => onChange("")}
            className="text-[11px] font-semibold text-purple-700 hover:text-purple-900"
          >
            Clear
          </button>
        )}
      </div>
      {hint && <p className="mt-0.5 text-[11px] text-slate-500">{hint}</p>}
      <input
        id={id}
        type="time"
        value={value}
        aria-invalid={Boolean(error)}
        onChange={(e) => onChange(e.target.value)}
        className={`mt-1.5 min-h-[38px] w-full rounded-lg border px-3 py-1.5 text-xs font-medium text-slate-900 focus:bg-white focus:outline-none ${
          error
            ? "border-red-400 bg-red-50/40 focus:border-red-600"
            : "border-purple-200/90 bg-[#faf8ff] focus:border-purple-600"
        }`}
      />
      {error && (
        <p role="alert" className="mt-1 text-[11px] font-medium text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}

interface CheckboxGroupProps {
  label: string;
  description?: string;
  options: readonly string[];
  selectedValues: string[];
  onToggle: (value: string) => void;
}

export function CheckboxGroup({
  label,
  description,
  options,
  selectedValues,
  onToggle,
}: CheckboxGroupProps) {
  return (
    <fieldset className="space-y-1.5">
      <legend className="text-xs font-semibold text-slate-900">
        {label}{" "}
        <span className="font-normal text-slate-400">
          (Multi-select · Optional)
        </span>
      </legend>
      {description && (
        <p className="text-[11px] text-slate-500">{description}</p>
      )}

      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 lg:grid-cols-4">
        {options.map((option) => {
          const checked = selectedValues.includes(option);
          return (
            <label
              key={option}
              className={`flex min-h-[36px] cursor-pointer items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition-all focus-within:ring-2 focus-within:ring-purple-600 focus-within:ring-offset-1 ${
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
