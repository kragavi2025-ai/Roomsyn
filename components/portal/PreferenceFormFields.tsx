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
    <fieldset className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <legend className="text-sm font-semibold text-slate-900">
          {label}{" "}
          <span className="text-xs font-normal text-slate-400">(Optional)</span>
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
      {description && <p className="text-xs text-slate-500">{description}</p>}

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {options.map((option) => {
          const checked = value === option;
          return (
            <label
              key={option}
              className={`flex min-h-[44px] cursor-pointer items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs font-medium transition-all ${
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
                className="h-4 w-4 shrink-0 accent-purple-700"
              />
              <span className="leading-snug">{option}</span>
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
        className="block text-sm font-semibold text-slate-900"
      >
        {label}{" "}
        <span className="text-xs font-normal text-slate-400">(Optional)</span>
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-2 min-h-[44px] w-full rounded-xl border border-purple-200/90 bg-[#faf8ff] px-3.5 py-2.5 text-sm text-slate-900 focus:border-purple-600 focus:bg-white focus:outline-none"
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
  onChange: (value: string) => void;
}

export function TimeField({
  id,
  label,
  hint,
  value,
  onChange,
}: TimeFieldProps) {
  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={id}
          className="block text-sm font-semibold text-slate-900"
        >
          {label}{" "}
          <span className="text-xs font-normal text-slate-400">(Optional)</span>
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
      {hint && <p className="mt-0.5 text-xs text-slate-500">{hint}</p>}
      <input
        id={id}
        type="time"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-2 min-h-[44px] w-full rounded-xl border border-purple-200/90 bg-[#faf8ff] px-3.5 py-2 text-sm text-slate-900 focus:border-purple-600 focus:bg-white focus:outline-none"
      />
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
    <fieldset className="space-y-2.5">
      <legend className="text-sm font-semibold text-slate-900">
        {label}{" "}
        <span className="text-xs font-normal text-slate-400">
          (Select all that apply · Optional)
        </span>
      </legend>
      {description && <p className="text-xs text-slate-500">{description}</p>}

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {options.map((option) => {
          const checked = selectedValues.includes(option);
          return (
            <label
              key={option}
              className={`flex min-h-[44px] cursor-pointer items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs font-medium transition-all ${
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
                className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                  checked
                    ? "border-purple-700 bg-purple-700 text-white"
                    : "border-purple-300 bg-white"
                }`}
              >
                {checked && <Check className="h-3 w-3" />}
              </span>
              <span>{option}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
