import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { doc, setDoc, collection, query, where, getDocs, limit } from 'firebase/firestore';
import { Modal } from '@/shared/ui';
import { AuthStepCredentials } from './AuthStepCredentials';
import { AuthStepOtp } from './AuthStepOtp';
import { AuthStepTwoFactor } from './AuthStepTwoFactor';
import { AuthStepOnboarding, type OnboardingData } from './AuthStepOnboarding';
import { useAuthStore } from '@/stores/auth.store';
import { useUIStore } from '@/stores/ui.store';
import { useActivityStore } from '@/stores/activity.store';
import { ROUTES } from '@/config/routes';
import type { User } from '@/shared/types';
import { generateId } from '@/shared/lib/id';
import { auth, db } from '@/services';
import { firestore, isFirebaseEnabled } from '@/services/firebase/config';

export interface AuthModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export type AuthWizardStep = 'credentials' | 'otp' | '2fa' | 'onboarding';

export const AuthModal: React.FC<AuthModalProps> = ({
  open,
  onOpenChange,
  onSuccess,
}) => {
  const navigate = useNavigate();
  const { user: currentAuthUser, setUser } = useAuthStore();
  const { addToast } = useUIStore();
  const { track, clearActivity, setConsent } = useActivityStore();

  const [step, setStep] = useState<AuthWizardStep>('credentials');
  const [email, setEmail] = useState('');
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [twoFactorMode, setTwoFactorMode] = useState<'setup' | 'challenge'>('setup');
  const [pending2FaUser, setPending2FaUser] = useState<User | null>(null);
  const [firebaseUid, setFirebaseUid] = useState<string | null>(null);

  const handleDemoLogin = (demoUser: User) => {
    setUser(demoUser);
    onOpenChange(false);
    onSuccess?.();
    if (demoUser.role === 'admin') {
      navigate(ROUTES.ADMIN_DASHBOARD);
    } else if (demoUser.sellerProfileId) {
      navigate(ROUTES.SELLER_DASHBOARD);
    } else {
      navigate(ROUTES.USER_HOME);
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      const user = await auth.signInWithGoogle();
      setUser(user);
      setFirebaseUid(user.id);
      setEmail(user.email);

      const isAlreadyOnboarded = Boolean(
        user.onboardingComplete ||
        (user.phone && user.address?.line1)
      );

      if (isAlreadyOnboarded) {
        onOpenChange(false);
        onSuccess?.();
        if (user.role === 'admin') {
          navigate(ROUTES.ADMIN_DASHBOARD);
        } else if (user.sellerProfileId) {
          navigate(ROUTES.SELLER_DASHBOARD);
        } else {
          navigate(ROUTES.USER_HOME);
        }
        return;
      }

      setStep('onboarding');
    } catch (err: unknown) {
      console.warn('Google sign-in error:', err);
      addToast({
        type: 'error',
        message: 'Google Sign-In was cancelled or failed. You can sign in or set a password using email below.',
      });
    }
  };

  const handleEmailSubmitted = async (submittedEmail: string, mode: 'login' | 'signup') => {
    setEmail(submittedEmail);
    if (mode === 'login') {
      let existingUser: User | null = null;
      const allUsers = db.get<User[]>('users') ?? [];
      existingUser = allUsers.find((u) => u.email.toLowerCase() === submittedEmail.toLowerCase()) ?? null;

      if (!existingUser && isFirebaseEnabled) {
        try {
          const q = query(collection(firestore, 'users'), where('email', '==', submittedEmail), limit(1));
          const snap = await getDocs(q);
          if (!snap.empty) {
            existingUser = snap.docs[0]!.data() as User;
          }
        } catch {
          // fallback
        }
      }

      if (existingUser) {
        // If the user has 2FA enabled, challenge for the 6-digit TOTP code
        if (existingUser.twoFactorEnabled) {
          setPending2FaUser(existingUser);
          setTwoFactorMode('challenge');
          setStep('2fa');
          return;
        }

        setUser(existingUser);
        const isAlreadyOnboarded = Boolean(
          existingUser.onboardingComplete ||
          (existingUser.phone && existingUser.address?.line1)
        );

        if (isAlreadyOnboarded) {
          onOpenChange(false);
          onSuccess?.();
          if (existingUser.role === 'admin') {
            navigate(ROUTES.ADMIN_DASHBOARD);
          } else if (existingUser.sellerProfileId) {
            navigate(ROUTES.SELLER_DASHBOARD);
          } else {
            navigate(ROUTES.USER_HOME);
          }
          return;
        }
      }
    }

    setPending2FaUser(null);
    setTwoFactorMode('setup');
    setStep('2fa');
  };

  const handleOtpVerified = () => {
    setTwoFactorMode('setup');
    setStep('2fa');
  };

  const handleTwoFactorLoginComplete = () => {
    if (!pending2FaUser) return;
    setUser(pending2FaUser);
    onOpenChange(false);
    onSuccess?.();
    if (pending2FaUser.role === 'admin') {
      navigate(ROUTES.ADMIN_DASHBOARD);
    } else if (pending2FaUser.sellerProfileId) {
      navigate(ROUTES.SELLER_DASHBOARD);
    } else {
      navigate(ROUTES.USER_HOME);
    }
  };

  const handleTwoFactorComplete = () => {
    setTwoFactorEnabled(true);
    setStep('onboarding');
  };

  const handleTwoFactorSkip = () => {
    setTwoFactorEnabled(false);
    setStep('onboarding');
  };

  const handleOnboardingComplete = async (data: OnboardingData) => {
    const assignedName = data.name.trim() || currentAuthUser?.name || 'Member';
    const primaryCategory = data.categories[0] || 'men';
    const resolvedId = firebaseUid || currentAuthUser?.id || generateId();
    const resolvedEmail = email || currentAuthUser?.email || `${assignedName.toLowerCase().replace(/\s+/g, '')}@example.com`;

    const newUser: User = {
      id: resolvedId,
      name: assignedName,
      email: resolvedEmail,
      phone: data.phone,
      locality: data.locality || 'Basavanagudi',
      address: data.addressLine
        ? {
            line1: data.addressLine,
            locality: data.locality || 'Basavanagudi',
            city: 'Bengaluru',
            pincode: data.pincode || '560004',
            isDefault: true,
          }
        : undefined,
      sizing: {
        topSize: primaryCategory === 'women' ? 'S' : 'M',
        bottomSize: primaryCategory === 'women' ? '28' : '32',
        ethnicSize: primaryCategory === 'women' ? '36' : '40',
        shoeSize: 'UK 9',
      },
      ecoImpact: {
        co2SavedKg: 14.2,
        waterSavedLiters: 5200,
        garmentsRehomed: 1,
      },
      role: currentAuthUser?.role || 'user',
      twoFactorEnabled,
      onboardingComplete: true,
      interests: { occasions: data.occasions, categories: data.categories },
      createdAt: currentAuthUser?.createdAt || new Date().toISOString(),
    };

    const existingUsers = db.get<User[]>('users') ?? [];
    db.set('users', [newUser, ...existingUsers.filter((u) => u.id !== newUser.id)]);

    if (isFirebaseEnabled) {
      try {
        const userRef = doc(firestore, 'users', newUser.id);
        await setDoc(userRef, newUser, { merge: true });
        console.log('User synced to Firestore collection "users":', newUser.id);
      } catch (err) {
        console.warn('Firestore user save notice:', err);
      }
    }

    clearActivity();
    setConsent(true);
    data.occasions.forEach((occ) => track({ type: 'view_occasion', value: occ }));
    data.categories.forEach((cat) => track({ type: 'view_category', value: cat }));

    setUser(newUser);
    onOpenChange(false);
    onSuccess?.();
    navigate(ROUTES.USER_HOME);
  };

  return (
    <Modal
      open={open}
      onOpenChange={(val) => {
        if (!val) {
          setStep('credentials');
        }
        onOpenChange(val);
      }}
      title="Join RE-thread"
      description="Buy, rent and sell pre-loved fashion across Bengaluru."
      className="max-w-md"
      data-testid="auth-modal"
    >
      <div className="pt-2">
        {step === 'credentials' && (
          <AuthStepCredentials
            onGoogleSignIn={handleGoogleSignIn}
            onSubmitEmail={handleEmailSubmitted}
            onDemoLogin={handleDemoLogin}
          />
        )}

        {step === 'otp' && (
          <AuthStepOtp
            email={email}
            onVerifySuccess={handleOtpVerified}
            onBack={() => setStep('credentials')}
          />
        )}

        {step === '2fa' && (
          <AuthStepTwoFactor
            email={pending2FaUser?.email || email}
            mode={twoFactorMode}
            onComplete={twoFactorMode === 'challenge' ? handleTwoFactorLoginComplete : handleTwoFactorComplete}
            onSkip={twoFactorMode === 'setup' ? handleTwoFactorSkip : undefined}
            onBack={() => setStep('credentials')}
          />
        )}

        {step === 'onboarding' && (
          <AuthStepOnboarding
            initialEmail={email}
            initialName={email ? email.split('@')[0] : 'Arya'}
            onComplete={handleOnboardingComplete}
          />
        )}
      </div>
    </Modal>
  );
};

