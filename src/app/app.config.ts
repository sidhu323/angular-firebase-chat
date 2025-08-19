import {
  ApplicationConfig,
  InjectionToken,
  provideZoneChangeDetection,
} from '@angular/core';
import { provideRouter } from '@angular/router';

import { routes } from './app.routes';
import { initializeApp } from 'firebase/app';
import { environment } from '../environments/environment';
import { getAuth, connectAuthEmulator } from 'firebase/auth';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';

import {
  Firestore,
  initializeFirestore,
  connectFirestoreEmulator,
  getFirestore,
} from 'firebase/firestore';

const app = initializeApp(environment.firebase);

export const AUTH = new InjectionToken('Firebase auth', {
  providedIn: 'root',
  factory: () => {
    const auth = getAuth();
    if (environment.useEmulators) {
      connectAuthEmulator(auth, 'http://localhost:9099', {
        disableWarnings: true,
      });
    }
    return auth;
  },
});

// export const FIRESTORE = new InjectionToken('Firebase firestore', {
//   providedIn: 'root',
//   factory: () => {
//     let firestore: Firestore;
//     if (environment.useEmulators) {
//       firestore = initializeFirestore(app, {});
//       connectFirestoreEmulator(firestore, 'localhost', 8080);
//     } else {
//       firestore = getFirestore();
//     }
//     return firestore;
//   },
// });

export const FIRESTORE = new InjectionToken('Firebase firestore', {
  providedIn: 'root',
  factory: () => {
    // 1. Get the default Firestore instance for your initialized app
    const firestore = getFirestore(app);

    // 2. Conditionally connect it to the emulator
    if (environment.useEmulators) {
      connectFirestoreEmulator(firestore, 'localhost', 8080);
    }

    return firestore;
  },
});

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideAnimationsAsync(),
  ],
};
