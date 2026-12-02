import { PlusIcon } from "@heroicons/react/20/solid";
import { models } from "../data/models";
import Page from "../components/Page";

const availableNames = models.filter((m) => m.active).map((m) => m.name);

const faq = [
    {
        question: "¿Qué modelos puedo comparar?",
        answer: `Ahora mismo están disponibles ${availableNames.join(", ")}. En la sección Modelos verás también los que no están disponibles por ahora.`,
    },
    {
        question: "¿Cómo funciona la comparación?",
        answer: "Escribe una pregunta y se lanza a la vez a todos los modelos que tengas activados. Arriba verás una pestaña por modelo, que se marca con un tick verde en cuanto responde. Se muestra primero la respuesta del más rápido; toca otra pestaña para leer las de ese modelo.",
    },
    {
        question: "¿Cómo se mide la velocidad?",
        answer: "Se cuenta el tiempo desde que envías la pregunta hasta que llega la respuesta completa de cada modelo. Mientras genera, cada modelo muestra el tiempo que lleva; al responder, su tiempo final. Por defecto se abre la respuesta del más rápido.",
    },
    {
        question: "¿Por qué un modelo tarda mucho o no responde?",
        answer: "Los modelos se usan con planes gratuitos y a veces están saturados. Si uno no responde, verás un aviso rojo junto a su nombre; vuelve a intentarlo pasados unos minutos.",
    },
    {
        question: "¿Cuántos mensajes puedo enviar?",
        answer: "Hasta 10 mensajes cada 24 horas. Debajo del campo de texto verás una marca por mensaje y cuántos te quedan; es verde mientras te quede más de la mitad, amarillo a partir de la mitad y rojo cuando quedan menos de 3.",
    },
    {
        question: "¿Puedo fiarme de las respuestas?",
        answer: "Las respuestas las generan modelos de IA y pueden contener errores o datos inventados. Contrasta la información importante y no compartas datos personales.",
    },
    {
        question: "¿Se guardan mis conversaciones?",
        answer: "Solo en tu navegador, durante 24 horas. Puedes borrarlas cuando quieras con el icono de la papelera del redactor. Tus estadísticas se guardan hasta que las borres desde tu perfil.",
    },
];

export default function Help() {
    return (
        <Page title="Ayuda" description="Lo que conviene saber para comparar modelos.">
            <ul className="border-t hairline">
                {faq.map((item) => (
                    <li key={item.question} className="border-b hairline">
                        <details className="group">
                            <summary className="flex items-center justify-between gap-4 py-4 min-h-12 cursor-pointer list-none text-body font-medium hover:text-label-2 transition-colors [&::-webkit-details-marker]:hidden">
                                {item.question}
                                <PlusIcon
                                    className="w-5 h-5 shrink-0 text-label-2 transition-transform duration-200 group-open:rotate-45 motion-reduce:transition-none"
                                    aria-hidden="true"
                                />
                            </summary>
                            <p className="rise pb-5 pr-9 text-body text-label-2">{item.answer}</p>
                        </details>
                    </li>
                ))}
            </ul>
        </Page>
    );
}
