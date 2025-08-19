import { computed, inject, Injectable, signal } from '@angular/core';
import {
  addDoc,
  collection,
  Firestore,
  limit,
  orderBy,
  query,
} from 'firebase/firestore';
import { collectionData } from 'rxfire/firestore';
import {
  catchError,
  defer,
  exhaustMap,
  filter,
  ignoreElements,
  map,
  merge,
  Observable,
  of,
  retry,
  Subject,
} from 'rxjs';
import { Message } from '../interfaces/message';
import { connect } from 'ngxtension/connect';
import { FIRESTORE } from '../../app.config';
import { AuthService } from './auth.service';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';

interface MessageState {
  messages: Message[];
  error: string | null;
}

@Injectable({
  providedIn: 'root',
})
export class MessageService {
  private fireStore = inject(FIRESTORE);
  private authService = inject(AuthService);
  private authUser$ = toObservable(this.authService.user);
  //sources
  messages$ = this.getMessages().pipe(
    // restart stream when user reauthenticates
    retry({
      delay: () => this.authUser$.pipe(filter((user) => !!user)),
    }),
  );
  add$ = new Subject<Message['content']>();

  // state
  private state = signal<MessageState>({
    messages: [],
    error: null,
  });

  // selectors
  messages = computed(() => this.state().messages);
  error = computed(() => this.state().error);

  constructor() {
    // reducers
    const nextState$ = merge(
      this.messages$.pipe(map((messages) => ({ messages }))),
      this.add$.pipe(
        exhaustMap((message) => this.addMessage(message)),
        ignoreElements(),
        catchError((error) => of({ error }))
      )
    );

    connect(this.state).with(nextState$);
  }

  private getMessages() {
    const messageCollection = query(
      collection(this.fireStore, 'messages'),
      orderBy('created', 'desc'),
      limit(50)
    );
    return collectionData(messageCollection, { idField: 'id' }).pipe(
      map((messages) => [...messages].reverse())
    ) as Observable<Message[]>;
  }

  private addMessage(message: string) {
    const newMessage: Message = {
      author: this.authService.user()?.email || '',
      content: message,
      created: Date.now().toString(),
    };
    const messageCollection = collection(this.fireStore, 'messages');
    return defer(() => addDoc(messageCollection, newMessage));
    //addoc returns the promise , so we are using defer to convert as observable,
  }
}
