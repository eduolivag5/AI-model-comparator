// src/config/api.ts
const BASE_URL = import.meta.env.VITE_API_BASE_URL; // p.ej. http://localhost:8080/api/v1

// ID del modelo en el front -> endpoint del controlador en Spring Boot
const endpointMap: Record<string, string> = {
    "gpt-4": "openai",
    "gemini": "gemini",
    "gemma-4": "gemma4",
    "llama-groq": "groq",
    "mistral-ai": "mistral",
    "deepseek": "deepseek",
    "grok": "grok",
    "claude-sonnet": "claude",
    "qwen-hf": "qwen",
};

/** Error de un modelo con un texto pensado para mostrarse en la interfaz. */
export class ModelError extends Error {
    constructor(public userMessage: string, public detail?: string) {
        super(userMessage);
    }
}

export const getAIResponse = async (modelId: string, message: string): Promise<string> => {
    const modelEndpoint = endpointMap[modelId] || modelId;

    let response: Response;
    try {
        response = await fetch(`${BASE_URL}/${modelEndpoint}/generate`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ message }),
        });
    } catch (error) {
        console.error(`Error en ${modelId}:`, error);
        throw new ModelError("No se ha podido conectar con el servidor. Comprueba tu conexión y vuelve a intentarlo.");
    }

    if (!response.ok) {
        // Spring Boot devuelve {"status":..., "message": "..."}; guardamos el motivo como detalle
        const raw = await response.text();
        let detail = raw;
        try {
            detail = JSON.parse(raw).message || raw;
        } catch {
            // la respuesta no era JSON
        }
        console.error(`Error en ${modelId} (HTTP ${response.status}):`, detail);
        const userMessage = response.status >= 500
            ? "El modelo no está disponible ahora mismo. Vuelve a intentarlo en unos minutos."
            : "El servidor ha rechazado la petición. Prueba con otro mensaje.";
        throw new ModelError(userMessage, `HTTP ${response.status} · ${detail}`);
    }

    return await response.text();
};
