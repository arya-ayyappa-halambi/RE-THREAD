import { useEffect } from 'react';
import { RouterProvider } from 'react-router-dom';
import { router } from './router';
import { RootErrorBoundary } from '@/shared/ui/RootErrorBoundary';
import { PhoneFrame } from '@/demo/PhoneFrame';
import { isFirebaseEnabled } from '@/services/firebase/config';
import { seedFirestoreIfEmpty } from '@/services/firebase/seedFirestore';

export function App() {
  useEffect(() => {
    if (isFirebaseEnabled) {
      seedFirestoreIfEmpty().catch(() => {});
    }
  }, []);

  return (
    <RootErrorBoundary>
      <PhoneFrame>
        <RouterProvider router={router} />
      </PhoneFrame>
    </RootErrorBoundary>
  );
}
