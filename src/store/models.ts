import { create } from 'zustand';
import { Model } from "../types";
import { models } from '../data/models';

interface ModelState {
  selectedModels: Model[];
  setSelectedModels: (models: Model[]) => void;
  /** Añade o quita un modelo de la carrera, manteniendo el orden del catálogo. */
  toggleModel: (id: string) => void;
}

const LOCAL_STORAGE_KEY = "selectedModels";

export const useModelsStore = create<ModelState>((set, get) => {
  const storedModelIds = localStorage.getItem(LOCAL_STORAGE_KEY);
  // Primera visita: todos los modelos disponibles seleccionados
  const initialModels = storedModelIds
    ? getModelsByIds(JSON.parse(storedModelIds))
    : models.filter((model) => model.active);

  const save = (next: Model[]) => {
    set({ selectedModels: next });
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(next.map((model) => model.id)));
  };

  return {
    selectedModels: initialModels,
    setSelectedModels: save,
    toggleModel: (id) => {
      const ids = new Set(get().selectedModels.map((m) => m.id));
      if (ids.has(id)) ids.delete(id);
      else ids.add(id);
      save(getModelsByIds([...ids]));
    },
  };
});

/** Solo devuelve modelos activos: uno guardado que ya no funciona no debe seguir seleccionado. */
function getModelsByIds(ids: Model['id'][]): Model[] {
  return models.filter((model) => model.active && ids.includes(model.id));
}
