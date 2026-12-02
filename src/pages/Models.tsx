import { models } from "../data/models";
import { useModelsStore } from "../store/models";
import { useStatsStore } from "../store/stats";
import Page, { SectionTitle } from "../components/Page";
import { ModelSwitch } from "../components/ModelPicker";
import ModelLogo from "../components/ModelLogo";
import { formatDuration } from "../utils/time";

export default function Models() {
    const available = models.filter((m) => m.active);
    const unavailable = models.filter((m) => !m.active);
    const { selectedModels } = useModelsStore();
    const byModel = useStatsStore((s) => s.byModel);

    const detail = (id: string, company: string) => {
        const s = byModel[id];
        if (!s?.finished) return company;
        return `${company} · media ${formatDuration(s.totalMs / s.finished)} · ${s.wins} ${s.wins === 1 ? "victoria" : "victorias"}`;
    };

    return (
        <Page
            title="Modelos"
            description={`${selectedModels.length} de ${available.length} activados. Los activados responden a cada pregunta.`}
        >
            <section aria-labelledby="grid-title">
                <SectionTitle id="grid-title">Disponibles</SectionTitle>
                <ul className="mt-1 -mx-3 divide-y divide-[rgb(var(--separator)/0.06)]">
                    {available.map((m) => (
                        <ModelSwitch key={m.id} model={m} detail={detail(m.id, m.company)} large />
                    ))}
                </ul>
            </section>

            {unavailable.length > 0 && (
                <section aria-labelledby="pit-title" className="mt-12">
                    <SectionTitle id="pit-title">No disponibles ahora</SectionTitle>
                    <p className="mt-3 text-footnote text-label-2">Su proveedor no ofrece acceso gratuito en este momento.</p>
                    <ul className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-x-6">
                        {unavailable.map((m) => (
                            <li key={m.id} className="flex items-center gap-3 min-h-11 text-footnote text-label-2">
                                <span className="grayscale opacity-60"><ModelLogo model={m} size="sm" /></span>
                                <span className="flex-1 min-w-0 truncate">{m.name}</span>
                                <span className="text-caption">{m.company}</span>
                            </li>
                        ))}
                    </ul>
                </section>
            )}
        </Page>
    );
}
