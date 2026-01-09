"use client";

import { useState, useEffect } from "react";
import {
  CustomizationSpec,
  ControlType,
  SliderControlProps,
  ToggleControlProps,
  SelectControlProps,
  ColorPickerControlProps,
  RangeControlProps,
  TextInputControlProps,
} from "@/app/types/customization";

interface CustomizationControlProps {
  spec: CustomizationSpec;
  onChange?: (value: unknown) => void;
}

export default function CustomizationControl({
  spec,
  onChange,
}: CustomizationControlProps) {
  if (!spec.control) {
    return null;
  }

  const { type, props } = spec.control;

  switch (type) {
    case "slider":
      return (
        <SliderControl
          props={props as SliderControlProps}
          currentValue={spec.currentValue as number | undefined}
          onChange={onChange}
        />
      );
    case "toggle":
      return (
        <ToggleControl
          props={props as ToggleControlProps}
          currentValue={spec.currentValue as boolean | undefined}
          onChange={onChange}
        />
      );
    case "select":
      return (
        <SelectControl
          props={props as SelectControlProps}
          currentValue={spec.currentValue as string | undefined}
          onChange={onChange}
        />
      );
    case "color_picker":
      return (
        <ColorPickerControl
          props={props as ColorPickerControlProps}
          currentValue={spec.currentValue as string | undefined}
          onChange={onChange}
        />
      );
    case "range":
      return (
        <RangeControl
          props={props as RangeControlProps}
          currentValue={spec.currentValue as { min: number; max: number } | undefined}
          onChange={onChange}
        />
      );
    case "text_input":
      return (
        <TextInputControl
          props={props as TextInputControlProps}
          currentValue={spec.currentValue as string | undefined}
          onChange={onChange}
        />
      );
    default:
      return (
        <div className="text-xs text-zinc-500">
          Unknown control type: {type as ControlType}
        </div>
      );
  }
}

// Slider Control
function SliderControl({
  props,
  currentValue,
  onChange,
}: {
  props: SliderControlProps;
  currentValue?: number;
  onChange?: (value: number) => void;
}) {
  const [value, setValue] = useState(currentValue ?? props.defaultValue);

  useEffect(() => {
    if (currentValue !== undefined) {
      setValue(currentValue);
    }
  }, [currentValue]);

  const handleChange = (newValue: number) => {
    setValue(newValue);
    onChange?.(newValue);
  };

  const percentage = ((value - props.min) / (props.max - props.min)) * 100;

  return (
    <div className="space-y-2">
      {props.label && (
        <div className="flex items-center justify-between">
          <span className="text-xs text-zinc-400">{props.label}</span>
          <span className="rounded bg-zinc-800 px-2 py-0.5 text-xs font-mono text-zinc-300">
            {value}{props.unit || ""}
          </span>
        </div>
      )}
      <div className="relative">
        <input
          type="range"
          min={props.min}
          max={props.max}
          step={props.step || 1}
          value={value}
          onChange={(e) => handleChange(Number(e.target.value))}
          className="h-2 w-full cursor-pointer appearance-none rounded-full bg-zinc-800"
          style={{
            background: `linear-gradient(to right, #10b981 0%, #10b981 ${percentage}%, #27272a ${percentage}%, #27272a 100%)`,
          }}
        />
      </div>
      <div className="flex justify-between text-[10px] text-zinc-600">
        <span>{props.min}{props.unit || ""}</span>
        <span>{props.max}{props.unit || ""}</span>
      </div>
    </div>
  );
}

// Toggle Control
function ToggleControl({
  props,
  currentValue,
  onChange,
}: {
  props: ToggleControlProps;
  currentValue?: boolean;
  onChange?: (value: boolean) => void;
}) {
  const [value, setValue] = useState(currentValue ?? props.defaultValue);

  useEffect(() => {
    if (currentValue !== undefined) {
      setValue(currentValue);
    }
  }, [currentValue]);

  const handleChange = () => {
    const newValue = !value;
    setValue(newValue);
    onChange?.(newValue);
  };

  return (
    <div className="flex items-center justify-between">
      <span className="text-xs text-zinc-400">
        {value ? (props.onLabel || "On") : (props.offLabel || "Off")}
      </span>
      <button
        onClick={handleChange}
        className={`relative h-6 w-11 rounded-full transition-colors ${
          value ? "bg-emerald-600" : "bg-zinc-700"
        }`}
      >
        <span
          className={`absolute top-1 h-4 w-4 rounded-full bg-white transition-transform ${
            value ? "left-6" : "left-1"
          }`}
        />
      </button>
    </div>
  );
}

// Select Control
function SelectControl({
  props,
  currentValue,
  onChange,
}: {
  props: SelectControlProps;
  currentValue?: string;
  onChange?: (value: string) => void;
}) {
  const [value, setValue] = useState(currentValue ?? props.defaultValue);

  useEffect(() => {
    if (currentValue !== undefined) {
      setValue(currentValue);
    }
  }, [currentValue]);

  const handleChange = (newValue: string) => {
    setValue(newValue);
    onChange?.(newValue);
  };

  return (
    <div className="space-y-2">
      <select
        value={value}
        onChange={(e) => handleChange(e.target.value)}
        className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-200 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
      >
        {props.options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

// Color Picker Control
function ColorPickerControl({
  props,
  currentValue,
  onChange,
}: {
  props: ColorPickerControlProps;
  currentValue?: string;
  onChange?: (value: string) => void;
}) {
  const [value, setValue] = useState(currentValue ?? props.defaultValue);

  useEffect(() => {
    if (currentValue !== undefined) {
      setValue(currentValue);
    }
  }, [currentValue]);

  const handleChange = (newValue: string) => {
    setValue(newValue);
    onChange?.(newValue);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <div className="relative">
          <input
            type="color"
            value={value}
            onChange={(e) => handleChange(e.target.value)}
            className="h-10 w-10 cursor-pointer overflow-hidden rounded-lg border-2 border-zinc-700 bg-transparent"
          />
        </div>
        <input
          type="text"
          value={value}
          onChange={(e) => handleChange(e.target.value)}
          className="flex-1 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 font-mono text-sm text-zinc-200 uppercase focus:border-emerald-500 focus:outline-none"
        />
      </div>
      {props.presets && props.presets.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {props.presets.map((preset, idx) => (
            <button
              key={idx}
              onClick={() => handleChange(preset)}
              className={`h-6 w-6 rounded-md border-2 transition-transform hover:scale-110 ${
                value === preset ? "border-emerald-500" : "border-zinc-700"
              }`}
              style={{ backgroundColor: preset }}
              title={preset}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// Range Control (min-max)
function RangeControl({
  props,
  currentValue,
  onChange,
}: {
  props: RangeControlProps;
  currentValue?: { min: number; max: number };
  onChange?: (value: { min: number; max: number }) => void;
}) {
  const [value, setValue] = useState(
    currentValue ?? { min: props.minValue, max: props.maxValue }
  );

  useEffect(() => {
    if (currentValue !== undefined) {
      setValue(currentValue);
    }
  }, [currentValue]);

  const handleMinChange = (newMin: number) => {
    const newValue = { min: Math.min(newMin, value.max), max: value.max };
    setValue(newValue);
    onChange?.(newValue);
  };

  const handleMaxChange = (newMax: number) => {
    const newValue = { min: value.min, max: Math.max(newMax, value.min) };
    setValue(newValue);
    onChange?.(newValue);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-4">
        <div className="flex-1">
          <label className="mb-1 block text-[10px] uppercase tracking-wider text-zinc-500">
            Min
          </label>
          <input
            type="number"
            min={props.min}
            max={props.max}
            step={props.step || 1}
            value={value.min}
            onChange={(e) => handleMinChange(Number(e.target.value))}
            className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-200 focus:border-emerald-500 focus:outline-none"
          />
        </div>
        <div className="pt-4 text-zinc-600">—</div>
        <div className="flex-1">
          <label className="mb-1 block text-[10px] uppercase tracking-wider text-zinc-500">
            Max
          </label>
          <input
            type="number"
            min={props.min}
            max={props.max}
            step={props.step || 1}
            value={value.max}
            onChange={(e) => handleMaxChange(Number(e.target.value))}
            className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-200 focus:border-emerald-500 focus:outline-none"
          />
        </div>
      </div>
      <div className="text-center text-xs text-zinc-500">
        Range: {props.min}{props.unit || ""} — {props.max}{props.unit || ""}
      </div>
    </div>
  );
}

// Text Input Control
function TextInputControl({
  props,
  currentValue,
  onChange,
}: {
  props: TextInputControlProps;
  currentValue?: string;
  onChange?: (value: string) => void;
}) {
  const [value, setValue] = useState(currentValue ?? props.defaultValue);

  useEffect(() => {
    if (currentValue !== undefined) {
      setValue(currentValue);
    }
  }, [currentValue]);

  const handleChange = (newValue: string) => {
    if (props.maxLength && newValue.length > props.maxLength) {
      return;
    }
    setValue(newValue);
    onChange?.(newValue);
  };

  return (
    <div className="space-y-1">
      <input
        type="text"
        value={value}
        onChange={(e) => handleChange(e.target.value)}
        placeholder={props.placeholder}
        maxLength={props.maxLength}
        className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-200 placeholder-zinc-600 focus:border-emerald-500 focus:outline-none"
      />
      {props.maxLength && (
        <div className="text-right text-[10px] text-zinc-600">
          {value.length}/{props.maxLength}
        </div>
      )}
    </div>
  );
}

