import { computed, inject, Injectable, signal } from '@angular/core';
import {
  User,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import { AUTH } from '../../app.config';
import { authState } from 'rxfire/auth';
import { map } from 'rxjs/operators';
import { connect } from 'ngxtension/connect';
import { Credentials } from '../interfaces/credentials';
import { defer, from } from 'rxjs';

export type AuthUser = User | null | undefined;

interface AuthState {
  user: AuthUser;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private auth = inject(AUTH);

  //sources
  private user$ = authState(this.auth);

  //state
  private state = signal<AuthState>({
    user: undefined,
  });

  //selectors
  user = computed(() => this.state().user);

  constructor() {
    const nextState$ = this.user$.pipe(map((user) => ({ user })));
    connect(this.state).with(nextState$); //connect is a utility function that connects a signal to an Observable that returns the subscription
  }

  login(credentials: Credentials) {
    return from(
      defer(() =>
        signInWithEmailAndPassword(
          this.auth,
          credentials.email,
          credentials.password
        )
      )
    );
  }

  logout() {
    signOut(this.auth);
  }

  createAccount(credentials: Credentials) {
    return from(
      defer(() =>
        createUserWithEmailAndPassword(
          this.auth,
          credentials.email,
          credentials.password
        )
      )
    );
  }
}
