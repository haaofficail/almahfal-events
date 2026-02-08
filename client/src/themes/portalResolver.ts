/**
 * Theme Engine - Portal Resolver
 * 
 * تحديد portalId من المسار/الدومين
 */

import { PortalId } from './tokens';

/**
 * تحديد portalId من المسار الحالي
 * 
 * يفحص المسار للعثور على prefix البوابة:
 * - /nasaq/* → 'nasaq'
 * - /vendor/* → 'nasaq' (vendor = نسق)
 * - /souq/* → 'souq'
 * - /mahfal/* أو / → 'mahfal' (default)
 */
export function resolvePortalId(): PortalId {
  const path = window.location.pathname;

  // أدمن: /admin/*
  if (path.startsWith('/admin')) {
    return 'admin';
  }

  // نسق: /nasaq/* أو /vendor/*
  if (path.startsWith('/nasaq') || path.startsWith('/vendor')) {
    return 'nasaq';
  }

  // سوق: /souq/* أو /marketplace/*
  if (path.startsWith('/souq') || path.startsWith('/marketplace')) {
    return 'souq';
  }

  // محفل: default (/, /mahfal/*, أو أي مسار آخر)
  return 'mahfal';
}

/**
 * مراقبة تغييرات المسار وإعادة تطبيق الثيم
 */
export function watchPortalChanges(callback: (portalId: PortalId) => void) {
  let currentPortalId = resolvePortalId();

  // مراقبة تغييرات المسار
  const observer = new MutationObserver(() => {
    const newPortalId = resolvePortalId();
    if (newPortalId !== currentPortalId) {
      currentPortalId = newPortalId;
      callback(newPortalId);
    }
  });

  // مراقبة تغييرات URL
  window.addEventListener('popstate', () => {
    const newPortalId = resolvePortalId();
    if (newPortalId !== currentPortalId) {
      currentPortalId = newPortalId;
      callback(newPortalId);
    }
  });

  // مراقبة pushState/replaceState
  const originalPushState = history.pushState;
  const originalReplaceState = history.replaceState;

  history.pushState = function (...args) {
    originalPushState.apply(this, args);
    const newPortalId = resolvePortalId();
    if (newPortalId !== currentPortalId) {
      currentPortalId = newPortalId;
      callback(newPortalId);
    }
  };

  history.replaceState = function (...args) {
    originalReplaceState.apply(this, args);
    const newPortalId = resolvePortalId();
    if (newPortalId !== currentPortalId) {
      currentPortalId = newPortalId;
      callback(newPortalId);
    }
  };

  return () => {
    observer.disconnect();
    history.pushState = originalPushState;
    history.replaceState = originalReplaceState;
  };
}
