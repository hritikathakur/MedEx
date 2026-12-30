import { store, generateId } from '../store/memoryStore.js';
import { AppError } from '../utils/apiResponse.js';

export async function listMedicalTerms({ category, search, bodySystem } = {}) {
  const q = search ? search.toLowerCase() : '';
  const sys = bodySystem ? bodySystem.toLowerCase() : '';

  return store.terminology
    .filter((t) => (category ? t.category === category : true))
    .filter((t) => (sys ? t.bodySystem.toLowerCase().includes(sys) : true))
    .filter((t) => {
      if (!q) return true;
      return (
        t.term.toLowerCase().includes(q) ||
        t.shortDefinition.toLowerCase().includes(q) ||
        t.abbreviations.some((a) => a.toLowerCase().includes(q))
      );
    })
    .sort((a, b) => a.term.localeCompare(b.term));
}

export async function getMedicalTermByIdOrSlug(identifier) {
  const lower = identifier.toLowerCase();
  const term = store.terminology.find(
    (t) => t._id === identifier || t.slug.toLowerCase() === lower
  );
  if (!term) {
    throw new AppError('Medical term not found', 404);
  }
  return term;
}

export async function createMedicalTerm(payload) {
  const duplicate = store.terminology.find(
    (t) =>
      t.slug === payload.slug.toLowerCase() ||
      t.term.toLowerCase() === payload.term.toLowerCase()
  );
  if (duplicate) {
    throw new AppError('Medical term or slug already exists', 409);
  }

  const timestamp = new Date().toISOString();
  const term = {
    _id: generateId('term'),
    term: payload.term,
    slug: payload.slug.toLowerCase(),
    category: payload.category,
    shortDefinition: payload.shortDefinition,
    detailedExplanation: payload.detailedExplanation ?? '',
    abbreviations: payload.abbreviations ?? [],
    relatedTerms: payload.relatedTerms ?? [],
    tags: payload.tags ?? [],
    bodySystem: payload.bodySystem ?? '',
    createdAt: timestamp,
    updatedAt: timestamp,
  };
  store.terminology.push(term);
  return term;
}

export async function updateMedicalTerm(id, updates) {
  const term = store.terminology.find((t) => t._id === id);
  if (!term) {
    throw new AppError('Medical term not found', 404);
  }
  Object.assign(term, updates, { updatedAt: new Date().toISOString() });
  return term;
}

export async function deleteMedicalTerm(id) {
  const index = store.terminology.findIndex((t) => t._id === id);
  if (index === -1) {
    throw new AppError('Medical term not found', 404);
  }
  const [removed] = store.terminology.splice(index, 1);
  return removed;
}
