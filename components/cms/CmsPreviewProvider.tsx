'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import {
  parseCmsDocumentsFromFiles,
  type CmsLoadResult,
} from '@/lib/cms-client-resolver';
import {
  countDirtyDrafts,
  loadCmsDraftState,
  mergeBaselineWithDrafts,
  readPreviewFlagFromLocalStorage,
  saveCmsDraftState,
  syncPreviewFlagToLocalStorage,
} from '@/lib/cms-draft-store';
import type { ParsedCmsDocument } from '@/lib/cms-schema';

export interface CmsPreviewContextValue {
  active: boolean;
  dirtyCount: number;
  documents: ParsedCmsDocument[] | null;
  mergedFiles: Record<string, string> | null;
  exitPreview: () => Promise<void>;
  refreshPreview: () => Promise<void>;
}

const DEFAULT_CONTEXT: CmsPreviewContextValue = {
  active: false,
  dirtyCount: 0,
  documents: null,
  mergedFiles: null,
  exitPreview: async () => {},
  refreshPreview: async () => {},
};

const CmsPreviewContext =
  createContext<CmsPreviewContextValue>(DEFAULT_CONTEXT);

export function useCmsPreview(): CmsPreviewContextValue {
  return useContext(CmsPreviewContext);
}

interface SnapshotPayload {
  ok: boolean;
  files?: Record<string, string>;
}

export default function CmsPreviewProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [state, setState] = useState<{
    active: boolean;
    dirtyCount: number;
    documents: ParsedCmsDocument[] | null;
    mergedFiles: Record<string, string> | null;
  }>({
    active: false,
    dirtyCount: 0,
    documents: null,
    mergedFiles: null,
  });

  const syncPreviewFromStorage = useCallback(async () => {
    await Promise.resolve();

    if (!readPreviewFlagFromLocalStorage()) {
      setState({
        active: false,
        dirtyCount: 0,
        documents: null,
        mergedFiles: null,
      });
      return;
    }

    try {
      const [draftState, snapshotRes] = await Promise.all([
        loadCmsDraftState(),
        fetch('/api/cms/snapshot', { cache: 'no-store' }),
      ]);

      if (!draftState.previewEnabled || !snapshotRes.ok) {
        syncPreviewFlagToLocalStorage(false);
        setState({
          active: false,
          dirtyCount: 0,
          documents: null,
          mergedFiles: null,
        });
        return;
      }

      const payload = (await snapshotRes.json()) as SnapshotPayload;
      if (!payload.ok || !payload.files) {
        return;
      }

      const mergedFiles = mergeBaselineWithDrafts(
        payload.files,
        draftState.drafts
      );
      const parsed: CmsLoadResult = parseCmsDocumentsFromFiles(mergedFiles);
      const stats = countDirtyDrafts(payload.files, draftState.drafts);

      setState({
        active: true,
        dirtyCount: stats.total,
        documents: parsed.documents,
        mergedFiles,
      });
    } catch {
      // Fail silently on network/storage restriction; preserve SSR baseline
    }
  }, []);

  const exitPreview = useCallback(async () => {
    try {
      const current = await loadCmsDraftState();
      await saveCmsDraftState({
        ...current,
        previewEnabled: false,
      });
    } catch {
      syncPreviewFlagToLocalStorage(false);
    }
    setState({
      active: false,
      dirtyCount: 0,
      documents: null,
      mergedFiles: null,
    });
  }, []);

  useEffect(() => {
    const handleChange = () => {
      void syncPreviewFromStorage();
    };

    const timerId = window.setTimeout(handleChange, 0);
    window.addEventListener('lelong-cms-preview-change', handleChange);
    window.addEventListener('storage', handleChange);

    return () => {
      window.clearTimeout(timerId);
      window.removeEventListener('lelong-cms-preview-change', handleChange);
      window.removeEventListener('storage', handleChange);
    };
  }, [syncPreviewFromStorage]);

  return (
    <CmsPreviewContext.Provider
      value={{
        ...state,
        exitPreview,
        refreshPreview: syncPreviewFromStorage,
      }}
    >
      {children}
    </CmsPreviewContext.Provider>
  );
}
