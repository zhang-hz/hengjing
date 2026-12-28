import { ASSESSMENT_BY_ID } from '../data/assessments';
import type { ScaleId } from '../types';

export type AppRoute =
  | { name: 'home' }
  | { name: 'test'; id: ScaleId }
  | { name: 'result'; id: string }
  | { name: 'reports' }
  | { name: 'method' }
  | { name: 'npdTools' }
  | { name: 'notFound' };

export function parseRoute(hash: string): AppRoute {
  const clean = hash.replace(/^#/, '') || '/';
  const [path, query = ''] = clean.split('?');
  const parts = path.split('/').filter(Boolean);

  if (parts.length === 0) return { name: 'home' };
  if (parts[0] === 'reports' && parts.length === 1) return { name: 'reports' };
  if (parts[0] === 'method' && parts.length === 1) return { name: 'method' };
  if (parts[0] === 'npd-tools' && parts.length === 1) return { name: 'npdTools' };
  if (parts[0] === 'test' && parts.length === 2) {
    if (parts[1] in ASSESSMENT_BY_ID) return { name: 'test', id: parts[1] as ScaleId };
    return { name: 'notFound' };
  }
  if (parts[0] === 'result' && parts.length === 2) {
    return { name: 'result', id: decodeURIComponent(parts[1]) };
  }

  void query;
  return { name: 'notFound' };
}

export function navigate(path: string) {
  const target = path.startsWith('/') ? path : `/${path}`;
  const nextHash = `#${target}`;
  if (window.location.hash === nextHash) {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }
  window.location.hash = target;
}
