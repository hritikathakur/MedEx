import { store, generateId } from '../store/memoryStore.js';
import { AppError } from '../utils/apiResponse.js';

export async function listNutritionGuides({ category, search } = {}) {
  const q = search ? search.toLowerCase() : '';
  return store.nutrition
    .filter((g) => (category ? g.category === category : true))
    .filter((g) => {
      if (!q) return true;
      return (
        g.name.toLowerCase().includes(q) ||
        g.summary.toLowerCase().includes(q) ||
        g.keyRoles.some((r) => r.toLowerCase().includes(q))
      );
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}

export async function getNutritionGuideByIdOrSlug(identifier) {
  const lower = identifier.toLowerCase();
  const guide = store.nutrition.find(
    (g) => g._id === identifier || g.slug.toLowerCase() === lower
  );
  if (!guide) {
    throw new AppError('Nutrition guide entry not found', 404);
  }
  return guide;
}

export async function createNutritionGuide(payload) {
  const duplicate = store.nutrition.find(
    (g) =>
      g.slug === payload.slug.toLowerCase() ||
      g.name.toLowerCase() === payload.name.toLowerCase()
  );
  if (duplicate) {
    throw new AppError('Nutrition guide name or slug already exists', 409);
  }

  const timestamp = new Date().toISOString();
  const guide = {
    _id: generateId('nut'),
    name: payload.name,
    slug: payload.slug.toLowerCase(),
    category: payload.category,
    summary: payload.summary,
    keyRoles: payload.keyRoles ?? [],
    dietarySources: payload.dietarySources ?? [],
    deficiencyContext: payload.deficiencyContext ?? '',
    relatedLabMarkers: payload.relatedLabMarkers ?? [],
    clinicalNotes: payload.clinicalNotes ?? '',
    createdAt: timestamp,
    updatedAt: timestamp,
  };
  store.nutrition.push(guide);
  return guide;
}

export async function updateNutritionGuide(id, updates) {
  const guide = store.nutrition.find((g) => g._id === id);
  if (!guide) {
    throw new AppError('Nutrition guide entry not found', 404);
  }
  Object.assign(guide, updates, { updatedAt: new Date().toISOString() });
  return guide;
}

export async function deleteNutritionGuide(id) {
  const index = store.nutrition.findIndex((g) => g._id === id);
  if (index === -1) {
    throw new AppError('Nutrition guide entry not found', 404);
  }
  const [removed] = store.nutrition.splice(index, 1);
  return removed;
}
