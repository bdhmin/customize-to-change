'use client';

import { useState } from 'react';
import CodeView from './CodeView';
import PreviewView from './PreviewView';
import CustomizationPanel from './CustomizationPanel';
import { CustomizationSpec } from '@/app/types/customization';

interface CodePreviewPanelProps {
  code: string; // Streaming code for the code view
  previewCode?: string; // Stable code for the preview (keeps previous UI during generation)
  isStreaming: boolean;
  primarySpec?: CustomizationSpec | null;
  alternatives?: CustomizationSpec[];
  isLoadingAlternatives?: boolean;
  onApplyAlternative?: (spec: CustomizationSpec) => void;
  onSpecValueChange?: (spec: CustomizationSpec, value: unknown) => void;
}

type Tab = 'ui' | 'code' | 'customize';

export default function CodePreviewPanel({
  code,
  previewCode,
  isStreaming,
  primarySpec,
  alternatives = [],
  isLoadingAlternatives = false,
  onApplyAlternative,
  onSpecValueChange,
}: CodePreviewPanelProps) {
  const [activeTab, setActiveTab] = useState<Tab>('ui');

  // Show notification dot when there's new customization data
  const hasCustomizationData =
    primarySpec || alternatives.length > 0 || isLoadingAlternatives;

  // Use previewCode for the preview (stable during generation)
  // Don't fall back to streaming code during generation - that causes compile errors
  // Only fall back to code when NOT streaming (i.e., when code is complete)
  const stablePreviewCode = previewCode || (!isStreaming ? code : '');

  return (
    <div
      className="flex h-full flex-col"
      style={{ backgroundColor: 'var(--bg-secondary)' }}
    >
      {/* Tab bar */}
      <div
        className="flex h-[52px] shrink-0 items-center gap-1 px-4"
        style={{ borderBottom: '1px solid var(--border-primary)' }}
      >
        <button
          onClick={() => setActiveTab('ui')}
          className="flex h-9 items-center gap-2 rounded-md px-3 text-sm font-medium transition-colors"
          style={{
            backgroundColor:
              activeTab === 'ui' ? 'var(--bg-elevated)' : 'transparent',
            color:
              activeTab === 'ui' ? 'var(--text-primary)' : 'var(--text-muted)',
          }}
          onMouseEnter={(e) => {
            if (activeTab !== 'ui') {
              e.currentTarget.style.backgroundColor = 'var(--bg-tertiary)';
              e.currentTarget.style.color = 'var(--text-secondary)';
            }
          }}
          onMouseLeave={(e) => {
            if (activeTab !== 'ui') {
              e.currentTarget.style.backgroundColor = 'transparent';
              e.currentTarget.style.color = 'var(--text-muted)';
            }
          }}
        >
          <svg
            className="h-4 w-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z"
            />
          </svg>
          UI
        </button>
        <button
          onClick={() => setActiveTab('code')}
          className="flex h-9 items-center gap-2 rounded-md px-3 text-sm font-medium transition-colors"
          style={{
            backgroundColor:
              activeTab === 'code' ? 'var(--bg-elevated)' : 'transparent',
            color:
              activeTab === 'code'
                ? 'var(--text-primary)'
                : 'var(--text-muted)',
          }}
          onMouseEnter={(e) => {
            if (activeTab !== 'code') {
              e.currentTarget.style.backgroundColor = 'var(--bg-tertiary)';
              e.currentTarget.style.color = 'var(--text-secondary)';
            }
          }}
          onMouseLeave={(e) => {
            if (activeTab !== 'code') {
              e.currentTarget.style.backgroundColor = 'transparent';
              e.currentTarget.style.color = 'var(--text-muted)';
            }
          }}
        >
          <svg
            className="h-4 w-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"
            />
          </svg>
          Code
        </button>
        <button
          onClick={() => setActiveTab('customize')}
          className={`relative flex h-9 items-center gap-2 rounded-md px-3 text-sm font-medium transition-colors ${
            activeTab === 'customize'
              ? 'bg-zinc-800 text-zinc-100'
              : 'text-zinc-500 hover:bg-zinc-800/50 hover:text-zinc-400'
          }`}
        >
          <svg
            className="h-4 w-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"
            />
          </svg>
          Customize
          {/* Notification indicator */}
          {hasCustomizationData && activeTab !== 'customize' && (
            <span className="absolute -right-0.5 -top-0.5 flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
            </span>
          )}
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden">
        {activeTab === 'ui' && (
          <PreviewView code={stablePreviewCode} isStreaming={isStreaming} />
        )}
        {activeTab === 'code' && (
          <CodeView code={code} isStreaming={isStreaming} />
        )}
        {activeTab === 'customize' && (
          <CustomizationPanel
            primarySpec={primarySpec ?? null}
            alternatives={alternatives}
            isLoadingAlternatives={isLoadingAlternatives}
            onApplyAlternative={onApplyAlternative}
            onSpecValueChange={onSpecValueChange}
          />
        )}
      </div>
    </div>
  );
}
