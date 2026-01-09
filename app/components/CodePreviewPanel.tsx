'use client';

import { useState } from 'react';
import CodeView from './CodeView';
import PreviewView from './PreviewView';
import CustomizationPanel from './CustomizationPanel';
import { CustomizationSpec } from '@/app/types/customization';

// Code version for history display
interface CodeVersion {
  id: string;
  code: string;
  timestamp: number;
  description: string;
  spec?: CustomizationSpec | null;
}

interface CodePreviewPanelProps {
  code: string; // Streaming code for the code view
  previewCode?: string; // Stable code for the preview (keeps previous UI during generation)
  isStreaming: boolean;
  primarySpec?: CustomizationSpec | null;
  alternatives?: CustomizationSpec[];
  isLoadingAlternatives?: boolean;
  onApplyAlternative?: (spec: CustomizationSpec) => void;
  onSpecValueChange?: (spec: CustomizationSpec, value: unknown) => void;
  codeHistory?: CodeVersion[];
  historyIndex?: number;
  onUndo?: () => void;
  onRedo?: () => void;
  onRestoreVersion?: (index: number) => void;
}

type Tab = 'ui' | 'code' | 'customize' | 'history';

export default function CodePreviewPanel({
  code,
  previewCode,
  isStreaming,
  primarySpec,
  alternatives = [],
  isLoadingAlternatives = false,
  onApplyAlternative,
  onSpecValueChange,
  codeHistory = [],
  historyIndex = -1,
  onUndo,
  onRedo,
  onRestoreVersion,
}: CodePreviewPanelProps) {
  const [activeTab, setActiveTab] = useState<Tab>('ui');

  const canUndo = historyIndex > 0;
  const canRedo = historyIndex < codeHistory.length - 1;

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

        <button
          onClick={() => setActiveTab('history')}
          className={`relative flex h-9 items-center gap-2 rounded-md px-3 text-sm font-medium transition-colors ${
            activeTab === 'history'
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
              d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          History
          {codeHistory.length > 0 && (
            <span className="rounded-full bg-zinc-700 px-1.5 py-0.5 text-[10px] text-zinc-300">
              {codeHistory.length}
            </span>
          )}
        </button>

        {/* Spacer */}
        <div className="flex-1" />

        {/* Undo/Redo buttons */}
        {codeHistory.length > 0 && (
          <div className="flex items-center gap-1">
            <button
              onClick={onUndo}
              disabled={!canUndo || isStreaming}
              className="flex h-8 w-8 items-center justify-center rounded-md text-zinc-500 transition-colors hover:bg-zinc-800 hover:text-zinc-300 disabled:cursor-not-allowed disabled:opacity-40"
              title="Undo (previous version)"
            >
              <svg
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6"
                />
              </svg>
            </button>
            <button
              onClick={onRedo}
              disabled={!canRedo || isStreaming}
              className="flex h-8 w-8 items-center justify-center rounded-md text-zinc-500 transition-colors hover:bg-zinc-800 hover:text-zinc-300 disabled:cursor-not-allowed disabled:opacity-40"
              title="Redo (next version)"
            >
              <svg
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 10h-10a8 8 0 00-8 8v2M21 10l-6 6m6-6l-6-6"
                />
              </svg>
            </button>
          </div>
        )}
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
        {activeTab === 'history' && (
          <HistoryPanel
            codeHistory={codeHistory}
            historyIndex={historyIndex}
            onRestoreVersion={onRestoreVersion}
            isStreaming={isStreaming}
          />
        )}
      </div>
    </div>
  );
}

// History Panel Component
function HistoryPanel({
  codeHistory,
  historyIndex,
  onRestoreVersion,
  isStreaming,
}: {
  codeHistory: CodeVersion[];
  historyIndex: number;
  onRestoreVersion?: (index: number) => void;
  isStreaming: boolean;
}) {
  if (codeHistory.length === 0) {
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
              d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </div>
        <h3 className="mb-1 text-base font-medium text-zinc-300">
          No history yet
        </h3>
        <p className="max-w-xs text-sm text-zinc-500">
          Code versions will be saved here as you make changes
        </p>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto bg-[#0d0d0d] p-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-medium text-zinc-300">Version History</h3>
        <span className="text-xs text-zinc-500">
          {codeHistory.length} version{codeHistory.length !== 1 ? 's' : ''}
        </span>
      </div>
      <div className="space-y-2">
        {codeHistory.map((version, index) => {
          const isCurrent = index === historyIndex;
          const date = new Date(version.timestamp);
          const timeStr = date.toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          });

          return (
            <div
              key={version.id}
              className={`group rounded-lg border p-3 transition-colors ${
                isCurrent
                  ? 'border-emerald-500/50 bg-emerald-900/20'
                  : 'border-zinc-800 bg-zinc-900/30 hover:border-zinc-700'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-zinc-800 px-1.5 py-0.5 text-[10px] font-medium text-zinc-400">
                      v{index + 1}
                    </span>
                    {isCurrent && (
                      <span className="rounded bg-emerald-600/30 px-1.5 py-0.5 text-[10px] font-medium text-emerald-400">
                        Current
                      </span>
                    )}
                    <span className="text-[10px] text-zinc-500">{timeStr}</span>
                  </div>
                  <p className="mt-1 truncate text-sm text-zinc-300">
                    {version.description}
                  </p>
                  {version.spec && (
                    <p className="mt-0.5 truncate text-xs text-zinc-500">
                      Spec: {version.spec.name}
                    </p>
                  )}
                </div>
                {!isCurrent && (
                  <button
                    onClick={() => onRestoreVersion?.(index)}
                    disabled={isStreaming}
                    className="shrink-0 rounded bg-zinc-800 px-2 py-1 text-xs font-medium text-zinc-400 opacity-0 transition-opacity group-hover:opacity-100 hover:bg-zinc-700 hover:text-zinc-200 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Restore
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
