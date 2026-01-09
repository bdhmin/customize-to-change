import Anthropic from "@anthropic-ai/sdk";
import { CustomizationSpec, GenerationPhase2Response } from "@/app/types/customization";

const anthropic = new Anthropic({
  apiKey: process.env.CLAUDE_API_KEY,
});

const PHASE2_SYSTEM_PROMPT = `You are an expert UI customization architect. Your task is to reflect on a UI change that was just made and propose ALTERNATIVE customization approaches that could achieve a similar result.

You will be given:
1. The original user request
2. The customization spec that was used to make the change
3. The resulting code

Your job is to think creatively about OTHER ways this customization could have been achieved. Consider:
- Different levels of granularity (more specific vs more general controls)
- Different interaction patterns (slider vs select vs toggle vs color picker)
- Different abstraction levels (low-level CSS values vs high-level themes)
- Complementary customizations that work well together
- More powerful or flexible approaches

Respond with a JSON object in this EXACT format:
{
  "alternatives": [
    {
      "id": "<unique-id>",
      "name": "<descriptive name>",
      "description": "<what this approach offers>",
      "type": "<ui_control | config | transformation_rule>",
      "control": { ... } or "config": { ... } or "rule": { ... },
      "transform": {
        "from": "<what this can change from>",
        "to": "<what this can change to>"
      }
    }
  ]
}

Generate 2-4 alternative approaches. Each should be meaningfully different from the primary spec and from each other.

Control/config/rule definitions:
- For ui_control type, include "control": { "type": "<slider|toggle|select|color_picker|range|text_input>", "props": {...} }
- For config type, include "config": { "parameters": [{ "name": "...", "type": "...", "defaultValue": ..., "description": "..." }] }
- For transformation_rule type, include "rule": { "condition": "...", "action": "...", "reversible": true|false }

Examples of alternative approaches for a "blue theme" request:
1. Instead of a theme selector, offer a color picker for full control
2. Instead of changing one color, offer a config with primary, secondary, accent colors
3. Instead of manual color selection, offer a "mood" selector (professional, playful, calm)
4. Instead of UI-based theming, offer CSS variable customization

Be creative and think about what would make the UI truly malleable for the end user.`;

function generateSpecId(): string {
  return `spec-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

export async function POST(req: Request) {
  try {
    const { userRequest, primarySpec, code } = await req.json();

    const userMessage = `Original user request: "${userRequest}"

Primary customization spec that was used:
${JSON.stringify(primarySpec, null, 2)}

Resulting component code:
\`\`\`tsx
${code}
\`\`\`

Please propose alternative customization approaches that could achieve similar or related results.`;

    const response = await anthropic.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 4096,
      system: PHASE2_SYSTEM_PROMPT,
      messages: [{ role: "user", content: userMessage }],
    });

    // Extract the text content
    const textContent = response.content.find(block => block.type === "text");
    if (!textContent || textContent.type !== "text") {
      throw new Error("No text response from Claude");
    }

    // Parse the JSON response
    let parsedResponse: { alternatives: Partial<CustomizationSpec>[] };
    try {
      let jsonStr = textContent.text;
      
      // Remove markdown code fences if present
      const jsonMatch = jsonStr.match(/```(?:json)?\s*\n?([\s\S]*?)\n?```/);
      if (jsonMatch) {
        jsonStr = jsonMatch[1];
      }
      
      parsedResponse = JSON.parse(jsonStr);
    } catch {
      console.error("Failed to parse Phase 2 response as JSON:", textContent.text);
      
      // Fallback: return some generic alternatives
      parsedResponse = {
        alternatives: [
          {
            id: generateSpecId(),
            name: "Fine-grained Control",
            description: "More granular control over individual aspects of this customization",
            type: "config",
            config: {
              parameters: [
                {
                  name: "intensity",
                  type: "number",
                  defaultValue: 50,
                  description: "Control the intensity of the change",
                },
              ],
            },
            transform: {
              from: "Default state",
              to: "Customized state with adjustable intensity",
            },
          },
          {
            id: generateSpecId(),
            name: "Preset Options",
            description: "Choose from curated presets for this customization",
            type: "ui_control",
            control: {
              type: "select",
              props: {
                options: [
                  { value: "minimal", label: "Minimal" },
                  { value: "moderate", label: "Moderate" },
                  { value: "maximum", label: "Maximum" },
                ],
                defaultValue: "moderate",
              },
            },
            transform: {
              from: "Default appearance",
              to: "Preset-based appearance",
            },
          },
        ],
      };
    }

    // Ensure all specs have IDs
    const alternatives: CustomizationSpec[] = parsedResponse.alternatives.map((spec) => ({
      ...spec,
      id: spec.id || generateSpecId(),
      name: spec.name || "Alternative Customization",
      description: spec.description || "An alternative approach to this customization",
      type: spec.type || "ui_control",
      transform: spec.transform || { from: "Original", to: "Modified" },
    })) as CustomizationSpec[];

    const result: GenerationPhase2Response = {
      alternatives,
    };

    return Response.json(result);
  } catch (error) {
    console.error("Phase 2 reflection error:", error);
    return Response.json(
      { error: "Failed to generate alternatives" },
      { status: 500 }
    );
  }
}

