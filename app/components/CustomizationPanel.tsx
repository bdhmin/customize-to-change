"use client";

import { useState } from "react";
import { CustomizationSpec } from "@/app/types/customization";
import CustomizationControl from "./CustomizationControl";

interface CustomizationPanelProps {
  primarySpec: CustomizationSpec | null;
  alternatives: CustomizationSpec[];
  isLoadingAlternatives: boolean;
  onApplyAlternative?: (spec: CustomizationSpec) => void;
  onSpecValueChange?: (spec: CustomizationSpec, value: unknown) => void;
}

export default function CustomizationPanel({
  primarySpec,
  alternatives,
  isLoadingAlternatives,
  onApplyAlternative,
  onSpecValueChange,
}: CustomizationPanelProps) {
  const [expandedAlternatives, setExpandedAlternatives] = useState(false);

  if (!primarySpec && alternatives.length === 0 && !isLoadingAlternatives) {
    return (
      <div className="flex h-full flex-col items-center justify-center bg-[#0d0d0d] p-6 text-center">
        <div className="mb-4 rounded-full bg-zinc-800 p-4">
          <svg
            className="h-8 w-8 text-zinc-500"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"
            />
          </svg>
        </div>
        <h3 className="mb-1 text-base font-medium text-zinc-300">
          No customizations yet
        </h3>
        <p className="max-w-xs text-sm text-zinc-500">
          Request a change to see the customization features that enable it
        </p>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col overflow-hidden bg-[#0d0d0d]">
      {/* Primary Spec Section */}
      {primarySpec && (
        <div className="border-b border-zinc-800 p-4">
          <div className="mb-3 flex items-start gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500/20">
              <SpecTypeIcon type={primarySpec.type} className="h-4 w-4 text-emerald-400" />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="text-sm font-medium text-zinc-200">{primarySpec.name}</h3>
              <p className="mt-0.5 text-xs text-zinc-500">{primarySpec.description}</p>
            </div>
          </div>

          {/* Transform info */}
          <div className="mb-4 rounded-lg bg-zinc-900/50 p-3">
            <div className="flex items-center gap-2 text-xs">
              <span className="rounded bg-zinc-800 px-2 py-1 text-zinc-400">
                {primarySpec.transform.from}
              </span>
              <svg className="h-4 w-4 text-zinc-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
              <span className="rounded bg-emerald-900/30 px-2 py-1 text-emerald-400">
                {primarySpec.transform.to}
              </span>
            </div>
          </div>

          {/* Interactive Control */}
          {primarySpec.control && (
            <div className="rounded-lg border border-zinc-800 bg-zinc-900/30 p-4">
              <CustomizationControl
                spec={primarySpec}
                onChange={(value) => onSpecValueChange?.(primarySpec, value)}
              />
            </div>
          )}

          {/* Config Parameters */}
          {primarySpec.config && (
            <div className="space-y-3">
              <h4 className="text-xs font-medium uppercase tracking-wider text-zinc-500">
                Configuration
              </h4>
              {primarySpec.config.parameters.map((param, idx) => (
                <div key={idx} className="rounded-lg border border-zinc-800 bg-zinc-900/30 p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-zinc-300">{param.name}</span>
                    <span className="rounded bg-zinc-800 px-2 py-0.5 text-xs text-zinc-400">
                      {String(param.defaultValue)}
                    </span>
                  </div>
                  {param.description && (
                    <p className="mt-1 text-xs text-zinc-500">{param.description}</p>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Transformation Rule */}
          {primarySpec.rule && (
            <div className="rounded-lg border border-zinc-800 bg-zinc-900/30 p-3">
              <div className="space-y-2 text-xs">
                <div>
                  <span className="text-zinc-500">When: </span>
                  <span className="text-zinc-300">{primarySpec.rule.condition}</span>
                </div>
                <div>
                  <span className="text-zinc-500">Then: </span>
                  <span className="text-zinc-300">{primarySpec.rule.action}</span>
                </div>
                <div className="flex items-center gap-1">
                  <span className={primarySpec.rule.reversible ? "text-emerald-400" : "text-amber-400"}>
                    {primarySpec.rule.reversible ? "✓ Reversible" : "⚠ One-way"}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Alternatives Section */}
      <div className="flex-1 overflow-y-auto p-4">
        <button
          onClick={() => setExpandedAlternatives(!expandedAlternatives)}
          className="mb-3 flex w-full items-center justify-between rounded-lg bg-zinc-900/50 px-3 py-2 text-left transition-colors hover:bg-zinc-900"
        >
          <span className="flex items-center gap-2 text-sm text-zinc-400">
            <svg
              className={`h-4 w-4 transition-transform ${expandedAlternatives ? "rotate-90" : ""}`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
            Alternative Approaches
          </span>
          {isLoadingAlternatives ? (
            <span className="flex items-center gap-1.5 text-xs text-zinc-500">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-zinc-500" />
              Thinking...
            </span>
          ) : (
            <span className="rounded-full bg-zinc-800 px-2 py-0.5 text-xs text-zinc-500">
              {alternatives.length}
            </span>
          )}
        </button>

        {expandedAlternatives && (
          <div className="space-y-3">
            {isLoadingAlternatives && alternatives.length === 0 && (
              <div className="flex items-center justify-center py-8">
                <div className="flex items-center gap-2 text-sm text-zinc-500">
                  <svg className="h-5 w-5 animate-spin" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Reflecting on alternatives...
                </div>
              </div>
            )}

            {alternatives.map((alt) => (
              <div
                key={alt.id}
                className="group rounded-lg border border-zinc-800 bg-zinc-900/30 p-3 transition-colors hover:border-zinc-700"
              >
                <div className="flex items-start gap-3">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-zinc-800">
                    <SpecTypeIcon type={alt.type} className="h-3.5 w-3.5 text-zinc-400" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h4 className="text-sm font-medium text-zinc-300">{alt.name}</h4>
                    <p className="mt-0.5 text-xs text-zinc-500 line-clamp-2">{alt.description}</p>
                    
                    <div className="mt-2 flex items-center gap-2">
                      <span className="rounded bg-zinc-800 px-1.5 py-0.5 text-[10px] uppercase tracking-wider text-zinc-500">
                        {alt.type.replace("_", " ")}
                      </span>
                      {onApplyAlternative && (
                        <button
                          onClick={() => onApplyAlternative(alt)}
                          className="rounded bg-emerald-600/20 px-2 py-0.5 text-[10px] font-medium text-emerald-400 opacity-0 transition-opacity group-hover:opacity-100 hover:bg-emerald-600/30"
                        >
                          Try this approach
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function SpecTypeIcon({ type, className }: { type: string; className?: string }) {
  switch (type) {
    case "ui_control":
      return (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
        </svg>
      );
    case "config":
      return (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      );
    case "transformation_rule":
      return (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
        </svg>
      );
    default:
      return (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      );
  }
}

