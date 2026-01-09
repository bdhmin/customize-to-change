'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import ChatPanel, { Message } from './components/ChatPanel';
import CodePreviewPanel from './components/CodePreviewPanel';
import {
  CustomizationSpec,
  GenerationPhase1Response,
  GenerationPhase2Response,
} from './types/customization';

// Strip markdown code fences from generated code
function stripCodeFences(code: string): string {
  // Remove opening fence: ```tsx, ```typescript, ```jsx, ```javascript, or just ```
  let stripped = code.replace(
    /^```(?:tsx?|jsx?|typescript|javascript)?\s*\n?/i,
    ''
  );
  // Remove closing fence: ```
  stripped = stripped.replace(/\n?```\s*$/i, '');
  return stripped;
}

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [generatedCode, setGeneratedCode] = useState<string>('');
  const [streamingCode, setStreamingCode] = useState<string>(''); // Code being generated
  const [isGenerating, setIsGenerating] = useState(false);
  const [splitPosition, setSplitPosition] = useState(38.2); // golden ratio: ~38.2% : ~61.8%
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Customization state
  const [primarySpec, setPrimarySpec] = useState<CustomizationSpec | null>(
    null
  );
  const [alternatives, setAlternatives] = useState<CustomizationSpec[]>([]);
  const [isLoadingAlternatives, setIsLoadingAlternatives] = useState(false);
  const [isFirstGeneration, setIsFirstGeneration] = useState(true);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging || !containerRef.current) return;

      const container = containerRef.current;
      const rect = container.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const percentage = (x / rect.width) * 100;

      // Clamp between 25% and 75%
      setSplitPosition(Math.min(75, Math.max(25, percentage)));
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = 'col-resize';
      document.body.style.userSelect = 'none';
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
  }, [isDragging]);

  // Phase 2: Fetch alternatives in the background
  const fetchAlternatives = useCallback(
    async (userRequest: string, spec: CustomizationSpec, code: string) => {
      setIsLoadingAlternatives(true);
      try {
        const response = await fetch('/api/generate/reflect', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userRequest,
            primarySpec: spec,
            code,
          }),
        });

        if (response.ok) {
          const data: GenerationPhase2Response = await response.json();
          setAlternatives(data.alternatives || []);
        }
      } catch (error) {
        console.error('Failed to fetch alternatives:', error);
      } finally {
        setIsLoadingAlternatives(false);
      }
    },
    []
  );

  const handleSend = useCallback(
    async (prompt: string) => {
      // Add user message
      const userMessage: Message = {
        id: crypto.randomUUID(),
        role: 'user',
        content: prompt,
      };
      setMessages((prev) => [...prev, userMessage]);
      setIsGenerating(true);
      setStreamingCode(''); // Reset streaming code

      // Clear previous alternatives
      setAlternatives([]);
      setPrimarySpec(null);

      try {
        // Determine if this is a first generation or a modification
        const isModification = !isFirstGeneration && generatedCode;

        if (isModification) {
          // Use the customize endpoint (Phase 1)
          const response = await fetch('/api/generate/customize', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              prompt,
              currentCode: generatedCode,
              history: messages.map((m) => ({
                role: m.role,
                content: m.content,
              })),
            }),
          });

          if (!response.ok) {
            throw new Error('Failed to generate customization');
          }

          const data: GenerationPhase1Response = await response.json();

          // Update state with new code and spec (only after complete)
          const newCode = stripCodeFences(data.code);
          setGeneratedCode(newCode);
          setStreamingCode(newCode);
          setPrimarySpec(data.spec);

          // Add assistant message explaining the customization
          const assistantMessage: Message = {
            id: crypto.randomUUID(),
            role: 'assistant',
            content: `Applied customization: **${data.spec.name}**\n\n${data.spec.description}\n\nTransformation: ${data.spec.transform.from} → ${data.spec.transform.to}`,
          };
          setMessages((prev) => [...prev, assistantMessage]);

          // Fetch alternatives in the background (Phase 2)
          fetchAlternatives(prompt, data.spec, data.code);
        } else {
          // First generation - use the original streaming endpoint
          const response = await fetch('/api/generate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              prompt,
              history: messages.map((m) => ({
                role: m.role,
                content: m.content,
              })),
            }),
          });

          if (!response.ok) {
            throw new Error('Failed to generate');
          }

          const reader = response.body?.getReader();
          const decoder = new TextDecoder();
          let fullCode = '';

          if (reader) {
            while (true) {
              const { done, value } = await reader.read();
              if (done) break;
              const chunk = decoder.decode(value, { stream: true });
              fullCode += chunk;
              // Update streaming code for the code view, but keep generatedCode for preview
              setStreamingCode(stripCodeFences(fullCode));
            }
          }

          // Only update generatedCode (for preview) after streaming is complete
          const finalCode = stripCodeFences(fullCode);
          setGeneratedCode(finalCode);

          // Mark that we now have a generated component
          setIsFirstGeneration(false);

          // Add assistant message
          const assistantMessage: Message = {
            id: crypto.randomUUID(),
            role: 'assistant',
            content:
              'Component generated successfully! Check the Code tab to see the result.',
          };
          setMessages((prev) => [...prev, assistantMessage]);
        }
      } catch (error) {
        console.error('Generation error:', error);
        const errorMessage: Message = {
          id: crypto.randomUUID(),
          role: 'assistant',
          content:
            'Sorry, there was an error generating the component. Please try again.',
        };
        setMessages((prev) => [...prev, errorMessage]);
      } finally {
        setIsGenerating(false);
      }
    },
    [messages, isFirstGeneration, generatedCode, fetchAlternatives]
  );

  // Handle applying an alternative spec
  const handleApplyAlternative = useCallback(
    async (spec: CustomizationSpec) => {
      // For now, we'll add a message indicating the alternative was selected
      // In a full implementation, this would regenerate the code using the alternative spec
      const message: Message = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: `Alternative approach selected: **${spec.name}**\n\n${spec.description}\n\nThis would enable: ${spec.transform.from} → ${spec.transform.to}`,
      };
      setMessages((prev) => [...prev, message]);

      // Move this alternative to be the primary spec
      setPrimarySpec(spec);
      setAlternatives((prev) => prev.filter((s) => s.id !== spec.id));
    },
    []
  );

  // Handle spec value changes (for interactive controls)
  const handleSpecValueChange = useCallback(
    (spec: CustomizationSpec, value: unknown) => {
      // Update the spec with the new value
      setPrimarySpec({
        ...spec,
        currentValue: value,
      });

      // In a full implementation, this would trigger a code regeneration
      // based on the new value
      console.log('Spec value changed:', spec.name, '->', value);
    },
    []
  );

  return (
    <div
      ref={containerRef}
      className="flex h-screen w-screen overflow-hidden"
      style={{ backgroundColor: 'var(--bg-primary)' }}
    >
      {/* Left Panel - Chat */}
      <div className="h-full shrink-0" style={{ width: `${splitPosition}%` }}>
        <ChatPanel
          messages={messages}
          onSend={handleSend}
          isGenerating={isGenerating}
        />
      </div>

      {/* Resizable Divider */}
      <div
        className="group relative h-full w-1 shrink-0 cursor-col-resize transition-colors"
        style={{
          backgroundColor: isDragging
            ? 'var(--divider-hover)'
            : 'var(--divider)',
        }}
        onMouseDown={() => setIsDragging(true)}
        onMouseEnter={(e) => {
          if (!isDragging) {
            e.currentTarget.style.backgroundColor = 'var(--divider-hover)';
          }
        }}
        onMouseLeave={(e) => {
          if (!isDragging) {
            e.currentTarget.style.backgroundColor = 'var(--divider)';
          }
        }}
      >
        <div
          className="absolute inset-y-0 -left-1 -right-1"
          style={{
            backgroundColor: isDragging
              ? 'rgba(16, 185, 129, 0.1)'
              : 'transparent',
          }}
        />
      </div>

      {/* Right Panel - Code/Preview/Customization */}
      <div className="h-full min-w-0 flex-1">
        <CodePreviewPanel
          code={streamingCode}
          previewCode={generatedCode}
          isStreaming={isGenerating}
          primarySpec={primarySpec}
          alternatives={alternatives}
          isLoadingAlternatives={isLoadingAlternatives}
          onApplyAlternative={handleApplyAlternative}
          onSpecValueChange={handleSpecValueChange}
        />
      </div>
    </div>
  );
}
