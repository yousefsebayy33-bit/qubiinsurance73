// gemini-client-shim.ts

export enum Type {
  OBJECT = 'OBJECT',
  ARRAY = 'ARRAY',
  STRING = 'STRING',
  INTEGER = 'INTEGER',
  NUMBER = 'NUMBER',
  BOOLEAN = 'BOOLEAN'
}

export interface FunctionDeclaration {
  name: string;
  description?: string;
  parameters?: any;
}

export class GoogleGenAI {
  apiKey: string;
  constructor(config: { apiKey: string }) {
    this.apiKey = config.apiKey || "";
  }

  models = {
    generateContent: async (args: { model: string; contents: any; config?: any }) => {
      const response = await fetch('/api/gemini/proxy', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: args.model,
          contents: args.contents,
          config: args.config
        })
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({ error: "Unknown API error" }));
        throw new Error(err.error || `Proxy failed with status ${response.status}`);
      }

      const result = await response.json();
      return {
        text: result.text,
        candidates: result.candidates,
        functionCalls: result.functionCalls
      };
    }
  };
}
