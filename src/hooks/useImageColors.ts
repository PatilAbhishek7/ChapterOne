import { useState, useEffect } from 'react';
import { Colors } from '../theme';

interface ImageColorsResult {
  dominant: string;
  vibrant: string;
  darkVibrant: string;
  darkMuted: string;
  average: string;
}

const defaultColors: ImageColorsResult = {
  dominant: Colors.amber,
  vibrant: Colors.amber,
  darkVibrant: Colors.amberDark,
  darkMuted: Colors.surface,
  average: Colors.surfaceLight,
};

let getColorsModule: any = null;
try {
  const mod = require('react-native-image-colors');
  getColorsModule = mod.getColors || mod.default?.getColors;
} catch {
  // Module not available
}

export const useImageColors = (imageUrl: string | null | undefined) => {
  const [colors, setColors] = useState<ImageColorsResult>(defaultColors);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!imageUrl || !getColorsModule) {
      setColors(defaultColors);
      return;
    }

    let cancelled = false;

    const extractColors = async () => {
      try {
        setLoading(true);
        const result = await getColorsModule(imageUrl, {
          fallback: Colors.amber,
          cache: true,
          key: imageUrl,
        });

        if (cancelled) return;

        if (result.platform === 'android') {
          setColors({
            dominant: result.dominant || Colors.amber,
            vibrant: result.vibrant || Colors.amber,
            darkVibrant: result.darkVibrant || Colors.amberDark,
            darkMuted: result.darkMuted || Colors.surface,
            average: result.average || Colors.surfaceLight,
          });
        } else {
          // iOS or other platforms
          setColors({
            dominant: (result as any).primary || Colors.amber,
            vibrant: (result as any).secondary || Colors.amber,
            darkVibrant: (result as any).detail || Colors.amberDark,
            darkMuted: (result as any).background || Colors.surface,
            average: (result as any).primary || Colors.surfaceLight,
          });
        }
      } catch (error) {
        if (!cancelled) {
          setColors(defaultColors);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    extractColors();

    return () => {
      cancelled = true;
    };
  }, [imageUrl]);

  return { colors, loading };
};
