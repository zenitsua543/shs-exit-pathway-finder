import { useEffect, useState } from 'react';

export interface CachedModuleLoader<T> {
  getSync: () => T | null;
  load: () => Promise<T>;
}

export function createCachedLoader<T>(
  importer: () => Promise<T>,
): CachedModuleLoader<T> {
  let cached: T | null = null;
  let pending: Promise<T> | null = null;
  return {
    getSync: (): T | null => cached,
    load: (): Promise<T> => {
      if (cached) return Promise.resolve(cached);
      if (!pending) {
        pending = importer()
          .then((mod) => {
            cached = mod;
            return mod;
          })
          .catch((err) => {
            pending = null;
            throw err;
          });
      }
      return pending;
    },
  };
}

export function useAsyncLoader<T>(
  loader: CachedModuleLoader<T>,
  enabled = true,
): T | null {
  const [data, setData] = useState<T | null>(() => loader.getSync());

  useEffect(() => {
    if (!enabled) return;
    const sync = loader.getSync();
    if (sync) {
      setData((prev) => prev ?? sync);
      return;
    }
    let cancelled = false;
    void loader.load().then((mod) => {
      if (!cancelled) {
        setData(mod);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [enabled, loader]);

  return data;
}

export const directoryUtilLoader = createCachedLoader(() =>
  import('./directory'),
);

export const pathwaysExtrasLoader = createCachedLoader(() =>
  import('./pathwaysExtras'),
);

export const tesdaDataLoader = createCachedLoader(() =>
  import('../data/tesda'),
);

export const workBusinessDataLoader = createCachedLoader(() =>
  import('../data/workAndBusiness'),
);

export const institutionsDataLoader = createCachedLoader(() =>
  import('../data/institutions'),
);

export const featuresUtilLoader = createCachedLoader(() =>
  import('./features'),
);

export const pageMetaUtilLoader = createCachedLoader(() =>
  import('./pageMeta'),
);

export const trackSelectionBundleLoader = createCachedLoader(async () => {
  const [tesda, directory] = await Promise.all([
    tesdaDataLoader.load(),
    directoryUtilLoader.load(),
  ]);
  return { tesda, directory };
});

export const clusterDirectoryBundleLoader = createCachedLoader(async () => {
  const [tesda, directory] = await Promise.all([
    tesdaDataLoader.load(),
    directoryUtilLoader.load(),
  ]);
  return { tesda, directory };
});

export const universityDirectoryBundleLoader = createCachedLoader(async () => {
  const [directory, extras] = await Promise.all([
    directoryUtilLoader.load(),
    pathwaysExtrasLoader.load(),
  ]);
  return { directory, extras };
});

export const programDetailBundleLoader = createCachedLoader(async () => {
  const [directory, extras] = await Promise.all([
    directoryUtilLoader.load(),
    pathwaysExtrasLoader.load(),
  ]);
  return { directory, extras };
});

export const tesdaDirectoryBundleLoader = createCachedLoader(async () => {
  const [tesda, directory] = await Promise.all([
    tesdaDataLoader.load(),
    directoryUtilLoader.load(),
  ]);
  return { tesda, directory };
});

export const workBusinessBundleLoader = createCachedLoader(async () => {
  const [workBusiness, directory] = await Promise.all([
    workBusinessDataLoader.load(),
    directoryUtilLoader.load(),
  ]);
  return { workBusiness, directory };
});

export const commuteModalBundleLoader = createCachedLoader(async () => {
  const [institutions, extras] = await Promise.all([
    institutionsDataLoader.load(),
    pathwaysExtrasLoader.load(),
  ]);
  return { institutions, extras };
});

export const quickFinderBundleLoader = createCachedLoader(async () => {
  const [directory, features, pageMeta] = await Promise.all([
    directoryUtilLoader.load(),
    featuresUtilLoader.load(),
    pageMetaUtilLoader.load(),
  ]);
  return { directory, features, pageMeta };
});

export const shortlistModalBundleLoader = createCachedLoader(async () => {
  const [directory, extras, features] = await Promise.all([
    directoryUtilLoader.load(),
    pathwaysExtrasLoader.load(),
    featuresUtilLoader.load(),
  ]);
  return { directory, extras, features };
});

export const admissionModalBundleLoader = createCachedLoader(async () => {
  const [directory, extras, features] = await Promise.all([
    directoryUtilLoader.load(),
    pathwaysExtrasLoader.load(),
    featuresUtilLoader.load(),
  ]);
  return { directory, extras, features };
});
