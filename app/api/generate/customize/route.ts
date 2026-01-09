import Anthropic from "@anthropic-ai/sdk";
import { CustomizationSpec, GenerationPhase1Response } from "@/app/types/customization";

const anthropic = new Anthropic({
  apiKey: process.env.CLAUDE_API_KEY,
});

const PHASE1_SYSTEM_PROMPT = `You are an expert React developer and UI customization architect. Your task is to analyze a UI change request and do two things:

1. FIRST, identify what customization feature would enable this change. Think about what control or configuration would let users make this kind of change themselves.

2. THEN, generate the modified React component code that implements the requested change.

You must respond with a JSON object in this EXACT format:
{
  "spec": {
    "id": "<unique-id>",
    "name": "<descriptive name for the customization feature>",
    "description": "<what this customization allows users to do>",
    "type": "<one of: ui_control, config, transformation_rule>",
    "control": {
      "type": "<one of: slider, toggle, select, color_picker, range, text_input>",
      "props": { <appropriate props for the control type> }
    },
    "transform": {
      "from": "<description of original state>",
      "to": "<description of new state>"
    },
    "currentValue": <the value that produces the requested change>
  },
  "code": "<the complete React component code>"
}

Control props examples:
- slider: { "min": 0, "max": 100, "step": 1, "defaultValue": 50, "unit": "px", "label": "Size" }
- toggle: { "defaultValue": false, "onLabel": "On", "offLabel": "Off" }
- select: { "options": [{"value": "a", "label": "Option A"}], "defaultValue": "a" }
- color_picker: { "defaultValue": "#000000", "presets": ["#000", "#fff", "#f00"] }
- range: { "min": 0, "max": 100, "minValue": 20, "maxValue": 80, "step": 1 }
- text_input: { "defaultValue": "", "placeholder": "Enter text...", "maxLength": 100 }

For "config" type specs, use this structure instead of "control":
"config": {
  "parameters": [
    { "name": "paramName", "type": "string|number|boolean|color|enum", "defaultValue": <value>, "description": "..." }
  ]
}

For "transformation_rule" type specs, use this structure:
"rule": {
  "condition": "<when this rule applies>",
  "action": "<what the rule does>",
  "reversible": true|false
}

Rules for the component code:
- Output ONLY the React component code in the "code" field, no markdown
- Use TypeScript with proper types
- Use Tailwind CSS for all styling
- The component should be a default export named "GeneratedComponent"
- Do not include imports - assume React hooks are in scope
- Use modern React patterns
- IMPORTANT: Never use template literals inside JSX attributes. Use string concatenation.
- IMPORTANT: Use hooks directly (useState, useEffect) - NOT React.useState syntax

Think carefully about what customization feature would be most useful:
- If it's about colors/themes: consider color_picker or select with theme options
- If it's about sizes/spacing: consider slider or range
- If it's about showing/hiding elements: consider toggle
- If it's about layout options: consider select
- If it's about text content: consider text_input
- If it's a complex multi-parameter change: consider config type
- If it's a conditional behavior: consider transformation_rule type`;

// Strip markdown code fences from generated code
function stripCodeFences(code: string): string {
  let stripped = code.replace(/^```(?:tsx?|jsx?|typescript|javascript)?\s*\n?/i, "");
  stripped = stripped.replace(/\n?```\s*$/i, "");
  return stripped;
}

function generateSpecId(): string {
  return `spec-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

export async function POST(req: Request) {
  try {
    const { prompt, currentCode, history } = await req.json();

    // Build the user message that includes context about current state
    let userMessage = prompt;
    if (currentCode) {
      userMessage = `Current component code:\n\`\`\`tsx\n${currentCode}\n\`\`\`\n\nUser request: ${prompt}`;
    }

    const messages: Anthropic.MessageParam[] = [
      ...(history || []),
      { role: "user", content: userMessage },
    ];

    const response = await anthropic.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 8192,
      system: PHASE1_SYSTEM_PROMPT,
      messages,
    });

    // Extract the text content
    const textContent = response.content.find(block => block.type === "text");
    if (!textContent || textContent.type !== "text") {
      throw new Error("No text response from Claude");
    }

    // Parse the JSON response
    let parsedResponse: { spec: Partial<CustomizationSpec>; code: string };
    try {
      // Try to extract JSON from the response (it might be wrapped in markdown)
      let jsonStr = textContent.text;
      
      // Remove markdown code fences if present
      const jsonMatch = jsonStr.match(/```(?:json)?\s*\n?([\s\S]*?)\n?```/);
      if (jsonMatch) {
        jsonStr = jsonMatch[1];
      }
      
      parsedResponse = JSON.parse(jsonStr);
    } catch {
      // If JSON parsing fails, try to create a basic response
      console.error("Failed to parse Claude response as JSON:", textContent.text);
      
      // Fallback: extract code if present and create a generic spec
      const codeMatch = textContent.text.match(/```(?:tsx?|jsx?|typescript|javascript)?\s*\n?([\s\S]*?)\n?```/);
      const code = codeMatch ? codeMatch[1] : textContent.text;
      
      parsedResponse = {
        spec: {
          id: generateSpecId(),
          name: "Custom Change",
          description: "Applied custom modification based on user request",
          type: "transformation_rule",
          rule: {
            condition: "User requested this change",
            action: prompt,
            reversible: true,
          },
          transform: {
            from: "Previous state",
            to: "Modified state based on: " + prompt,
          },
        },
        code: stripCodeFences(code),
      };
    }

    // Ensure the spec has an id
    if (!parsedResponse.spec.id) {
      parsedResponse.spec.id = generateSpecId();
    }

    // Clean up the code
    parsedResponse.code = stripCodeFences(parsedResponse.code);

    const result: GenerationPhase1Response = {
      spec: parsedResponse.spec as CustomizationSpec,
      code: parsedResponse.code,
    };

    return Response.json(result);
  } catch (error) {
    console.error("Phase 1 generation error:", error);
    return Response.json(
      { error: "Failed to generate customization" },
      { status: 500 }
    );
  }
}

