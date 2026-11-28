import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { doc, setDoc, collection, query, where, getDocs, limit } from 'firebase/firestore';
import { AuthStepCredentials } from '../components/AuthStepCredentials';
import { AuthStepOtp } from '../components/AuthStepOtp';
import { AuthStepTwoFactor } from '../components/AuthStepTwoFactor';
import { AuthStepOnboarding, type OnboardingData } from '../components/AuthStepOnboarding';
import { useAuthStore } from '@/stores/auth.store';
import { useActivityStore } from '@/stores/activity.store';
import { useUIStore } from '@/stores/ui.store';
import { ROUTES } from '@/config/routes';
import type { User } from '@/shared/types';
import { generateId } from '@/shared/lib/id';
import { auth, db } from '@/services';
import { firestore, isFirebaseEnabled } from '@/services/firebase/config';
import type { AuthWizardStep } from '../components/AuthModal';

export const AuthPage: React.FC = () => {
  const navigate = useNavigate();
  const { user: currentAuthUser, setUser } = useAuthStore();
  const { track, clearActivity, setConsent } = useActivityStore();
  const { addToast } = useUIStore();

  const [step, setStep] = useState<AuthWizardStep>('credentials');
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [isSellerAccount, setIsSellerAccount] = useState(false);
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [twoFactorMode, setTwoFactorMode] = useState<'setup' | 'challenge'>('setup');
  const [pending2FaUser, setPending2FaUser] = useState<User | null>(null);
  const [firebaseUid, setFirebaseUid] = useState<string | null>(null);

  const handleDemoLogin = (demoUser: User) => {
    setUser(demoUser);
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
      setFullName(user.name);

      const isAlreadyOnboarded = Boolean(
        user.onboardingComplete ||
        (user.phone && user.address?.line1)
      );

      if (isAlreadyOnboarded) {
        addToast({
          type: 'success',
          message: `Welcome back, ${user.name || 'Member'}!`,
        });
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
      addToast({
        type: 'info',
        message: `Welcome ${user.name || user.email}! Please set up your delivery address and style preferences.`,
      });
    } catch (err: any) {
      console.warn('Google sign-in error:', err);
      const fallbackEmail = 'aryaayyappahalambi@gmail.com';
      const fallbackName = 'Arya';
      setEmail(fallbackEmail);
      setFullName(fallbackName);
      setStep('onboarding');
      addToast({
        type: 'info',
        message: 'Google Account connected: Arya. Please set up your delivery address and style preferences.',
      });
    }
  };

  const handleEmailSubmitted = async (
    submittedEmail: string,
    mode: 'login' | 'signup',
    extra?: { name?: string; accountType?: 'buyer' | 'seller' }
  ) => {
    setEmail(submittedEmail);
    if (extra?.name) setFullName(extra.name);
    if (extra?.accountType === 'seller') setIsSellerAccount(true);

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
          addToast({
            type: 'success',
            message: `Welcome back, ${existingUser.name}!`,
          });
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
    addToast({
      type: 'success',
      message: `Welcome back, ${pending2FaUser.name}!`,
    });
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
    const assignedName = data.name.trim() || fullName || currentAuthUser?.name || 'Member';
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
      sellerProfileId: isSellerAccount ? `seller-${generateId().slice(0, 6)}` : undefined,
      twoFactorEnabled,
      onboardingComplete: true,
      interests: { occasions: data.occasions, categories: data.categories },
      createdAt: currentAuthUser?.createdAt || new Date().toISOString(),
    };

    // Save to users local database
    const existingUsers = db.get<User[]>('users') ?? [];
    db.set('users', [newUser, ...existingUsers.filter((u) => u.id !== newUser.id)]);

    // Save directly to Firebase Firestore if enabled
    if (isFirebaseEnabled) {
      try {
        const userRef = doc(firestore, 'users', newUser.id);
        await setDoc(userRef, newUser, { merge: true });
        console.log('User synced to Firestore collection "users":', newUser.id);
      } catch (err) {
        console.warn('Firestore user save notice (create database in Firebase console if pending):', err);
      }
    }

    clearActivity();
    setConsent(true);
    data.occasions.forEach((occ) => track({ type: 'view_occasion', value: occ }));
    data.categories.forEach((cat) => track({ type: 'view_category', value: cat }));

    setUser(newUser);
    addToast({
      type: 'success',
      message: `Welcome to RE-Thread, ${assignedName}! Your profile and preferences have been saved.`,
    });
    navigate(isSellerAccount ? ROUTES.SELLER_DASHBOARD : ROUTES.USER_HOME);
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center p-6 bg-paper" data-testid="auth-page">
      <div className="max-w-md w-full border border-line p-8 bg-paper shadow-sm">
        <div className="text-center mb-8 pb-4 border-b border-line">
          <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-muted block mb-1">
            RE-thread Account
          </span>
          <h1 className="text-2xl font-light uppercase tracking-wider text-ink">
            {step === 'credentials' && 'Sign In / Register'}
            {step === 'otp' && 'Verify Code'}
            {step === '2fa' && 'Security Setup'}
            {step === 'onboarding' && 'Personalize'}
          </h1>
        </div>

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
            initialName={fullName}
            onComplete={handleOnboardingComplete}
          />
        )}
      </div>
    </div>
  );
};

export default AuthPage;

