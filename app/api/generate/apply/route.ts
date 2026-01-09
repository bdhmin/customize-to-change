import Anthropic from "@anthropic-ai/sdk";

const anthropic = new Anthropic({
  apiKey: process.env.CLAUDE_API_KEY,
});

const APPLY_SPEC_SYSTEM_PROMPT = `You are an expert React developer. Your task is to modify existing React component code based on a customization specification and a new value.

You will receive:
1. The current React component code
2. A customization specification describing what can be changed
3. A new value to apply

Your job is to modify the code to reflect the new value according to the specification.

Rules:
- Output ONLY the modified React component code, no explanations or markdown
- Preserve the overall structure and logic of the component
- Only change what's necessary to apply the new customization value
- Use TypeScript with proper types
- Use Tailwind CSS for styling
- The component should remain a default export named "GeneratedComponent"
- Do not include imports - assume React hooks are in scope
- IMPORTANT: Never use template literals inside JSX attributes. Use string concatenation.
- IMPORTANT: Use hooks directly (useState, useEffect) - NOT React.useState syntax

Examples of value applications:
- For a color_picker spec with value "#3b82f6": Update relevant color classes/styles to use this color
- For a slider spec with value 24: Update the relevant size/spacing to use this value
- For a toggle spec with value true: Enable/show the relevant feature
- For a select spec with value "dark": Apply the dark theme variant`;

// Strip markdown code fences from generated code
function stripCodeFences(code: string): string {
  let stripped = code.replace(/^```(?:tsx?|jsx?|typescript|javascript)?\s*\n?/i, "");
  stripped = stripped.replace(/\n?```\s*$/i, "");
  return stripped;
}

export async function POST(req: Request) {
  try {
    const { currentCode, spec, newValue } = await req.json();

    const userMessage = `Current component code:
\`\`\`tsx
${currentCode}
\`\`\`

Customization specification:
- Name: ${spec.name}
- Description: ${spec.description}
- Type: ${spec.type}
${spec.control ? `- Control type: ${spec.control.type}` : ""}
${spec.transform ? `- Transform: ${spec.transform.from} → ${spec.transform.to}` : ""}

New value to apply: ${JSON.stringify(newValue)}

Please modify the component code to apply this new customization value.`;

    const response = await anthropic.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 8192,
      system: APPLY_SPEC_SYSTEM_PROMPT,
      messages: [{ role: "user", content: userMessage }],
    });

    // Extract the text content
    const textContent = response.content.find(block => block.type === "text");
    if (!textContent || textContent.type !== "text") {
      throw new Error("No text response from Claude");
    }

    const code = stripCodeFences(textContent.text);

    return Response.json({ code });
  } catch (error) {
    console.error("Apply spec error:", error);
    return Response.json(
      { error: "Failed to apply customization" },
      { status: 500 }
    );
  }
}

