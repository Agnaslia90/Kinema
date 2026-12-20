import { useEffect } from 'react';
import { BackHandler } from 'react-native';

/**
 * Android's back button runs `onBack` instead of leaving the screen.
 * Pass nothing to simply block it (like the disabled iOS swipe-back).
 */
export function useHardwareBack(onBack?: () => void) {
  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      onBack?.();
      return true;
    });
    return () => subscription.remove();
  }, [onBack]);
}
