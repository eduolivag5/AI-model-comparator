// src/data/models.ts
import { getAIResponse } from "../config/api";
import { Model } from "../types";

// `color`: color de marca de cada modelo, usado en su carril, su tarjeta y el fondo.
export const models: Model[] = [
    {
        id: "gemma-4",
        name: "Gemma 4 31B",
        company: "Google",
        icon: "gemma-mark.svg",
        color: "#3B82F6",
        function: (msg: string) => getAIResponse("gemma-4", msg),
        active: true,
        last_execution_duration: null
    },
    {
        id: "gpt-4",
        name: "GPT-OSS 120B",
        company: "OpenAI",
        icon: "chatgpt-mark.svg",
        iconMono: true,
        color: "#10A37F",
        function: (msg: string) => getAIResponse("gpt-4", msg),
        active: true,
        last_execution_duration: null
    },
    {
        id: "gemini",
        name: "Gemini 2.5 Flash",
        company: "Google",
        icon: "google-gemini-icon.svg",
        color: "#8B5CF6",
        function: (msg: string) => getAIResponse("gemini", msg),
        active: true,
        last_execution_duration: null
    },
    {
        id: "llama-groq",
        name: "Llama",
        company: "Meta",
        icon: "meta-icon.svg",
        color: "#0668E1",
        function: (msg: string) => getAIResponse("llama-groq", msg),
        active: false,
        last_execution_duration: null
    },
    {
        id: "mistral-ai",
        name: "Mistral Small",
        company: "Mistral AI",
        icon: "mistral-ai-icon.svg",
        iconDark: "mistral-ai-icon-dark.svg",
        color: "#FA520F",
        function: (msg: string) => getAIResponse("mistral-ai", msg),
        active: false,
        last_execution_duration: null
    },
    {
        id: "deepseek",
        name: "DeepSeek",
        company: "DeepSeek",
        icon: "deepseek-mark.svg",
        color: "#4D6BFE",
        function: (msg: string) => getAIResponse("deepseek", msg),
        active: false,
        last_execution_duration: null
    },
    {
        id: "grok",
        name: "Grok",
        company: "xAI",
        icon: "grok-mark.svg",
        iconMono: true,
        color: "#71717A",
        function: (msg: string) => getAIResponse("grok", msg),
        active: false,
        last_execution_duration: null
    },
    {
        id: "claude-sonnet",
        name: "Claude 3.5",
        company: "Anthropic",
        icon: "claude-icon.svg",
        color: "#D97757",
        function: (msg: string) => getAIResponse("claude-sonnet", msg),
        active: false,
        last_execution_duration: null
    },
    {
        id: "qwen-hf",
        name: "Qwen 3",
        company: "Alibaba",
        icon: "qwen-icon.svg",
        color: "#615CED",
        function: (msg: string) => getAIResponse("qwen-hf", msg),
        active: false,
        last_execution_duration: null
    }
];
