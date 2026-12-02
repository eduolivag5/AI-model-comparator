export interface Model {
  id: string;
  name: string;
  company: string;
  icon: string;
  /** Logo de un solo color: se pinta con el color del texto (se adapta al tema) */
  iconMono?: boolean;
  /** Variante del logo para el tema oscuro */
  iconDark?: string;
  color: string; // color de marca (hex)
  function: (message: string) => Promise<string>;
  last_execution_duration: number | null;
  active: boolean;
}

export interface Message {
  sender: "user" | "assistant"; // Indica quién envió el mensaje
  text: string; // El texto del mensaje
  timestamp: string; // La fecha y hora en que se envió el mensaje
  turnId?: number; // Agrupa la pregunta y las respuestas de cada envío
  durationMs?: number; // Tiempo que tardó el modelo en responder
  error?: boolean; // La respuesta es un error del modelo
  detail?: string; // Detalle técnico del error
}
