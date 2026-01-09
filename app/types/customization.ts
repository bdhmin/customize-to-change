// Customization specification types for the customize-to-change GenUI system

export type ControlType = "slider" | "toggle" | "select" | "color_picker" | "range" | "text_input";

export type SpecType = "ui_control" | "config" | "transformation_rule";

export interface SliderControlProps {
  min: number;
  max: number;
  step?: number;
  defaultValue: number;
  unit?: string;
  label?: string;
}

export interface ToggleControlProps {
  defaultValue: boolean;
  onLabel?: string;
  offLabel?: string;
}

export interface SelectControlProps {
  options: Array<{ value: string; label: string }>;
  defaultValue: string;
}

export interface ColorPickerControlProps {
  defaultValue: string;
  presets?: string[];
}

export interface RangeControlProps {
  min: number;
  max: number;
  minValue: number;
  maxValue: number;
  step?: number;
  unit?: string;
}

export interface TextInputControlProps {
  defaultValue: string;
  placeholder?: string;
  maxLength?: number;
}

export type ControlProps = 
  | SliderControlProps 
  | ToggleControlProps 
  | SelectControlProps 
  | ColorPickerControlProps 
  | RangeControlProps
  | TextInputControlProps;

export interface ControlDefinition {
  type: ControlType;
  props: ControlProps;
}

export interface ConfigParameter {
  name: string;
  type: "string" | "number" | "boolean" | "color" | "enum";
  defaultValue: unknown;
  description?: string;
  options?: unknown[]; // For enum types
  min?: number;        // For number types
  max?: number;        // For number types
}

export interface ConfigDefinition {
  parameters: ConfigParameter[];
}

export interface TransformationRule {
  condition: string;   // Description of when this rule applies
  action: string;      // Description of what the rule does
  reversible: boolean; // Whether the transformation can be undone
}

export interface TransformDescription {
  from: string;  // Description of the original state
  to: string;    // Description of the target state
}

export interface CustomizationSpec {
  id: string;
  name: string;
  description: string;
  type: SpecType;
  
  // For UI control-based customization
  control?: ControlDefinition;
  
  // For config-based customization
  config?: ConfigDefinition;
  
  // For transformation rule-based customization
  rule?: TransformationRule;
  
  // What transformation this spec enables
  transform: TransformDescription;
  
  // The current value (if applicable)
  currentValue?: unknown;
}

export interface UIState {
  id: string;
  code: string;
  timestamp: number;
  description?: string;
  appliedSpecs: CustomizationSpec[];
}

export interface GenerationPhase1Response {
  spec: CustomizationSpec;
  code: string;
}

export interface GenerationPhase2Response {
  alternatives: CustomizationSpec[];
}

export interface CustomizationHistoryEntry {
  id: string;
  timestamp: number;
  userRequest: string;
  primarySpec: CustomizationSpec;
  alternatives: CustomizationSpec[];
  beforeState: UIState;
  afterState: UIState;
}

// Helper type for the control value based on control type
export type ControlValue<T extends ControlType> = 
  T extends "slider" ? number :
  T extends "toggle" ? boolean :
  T extends "select" ? string :
  T extends "color_picker" ? string :
  T extends "range" ? { min: number; max: number } :
  T extends "text_input" ? string :
  unknown;

