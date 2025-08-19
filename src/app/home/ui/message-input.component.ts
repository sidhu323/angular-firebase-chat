import { Component, output } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

@Component({
  selector: 'app-message-input',
  template: `
    <div style="display: flex">
      <input
        type="text"
        [formControl]="messageControl"
        placeholder="type a message..."
      />

      <button
        mat-button
        (click)="send.emit(messageControl.value); messageControl.reset()"
      >
        send
      </button>
    </div>
  `,
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
  ],
  styles: [
    `
      :host {
        width: 100%;
        position: relative;
      }

      input {
        width: 100%;
        background: var(--white);
        border: none;
        font-size: 1.2em;
        padding: 2rem 1rem;
      }

      button {
        height: 100% !important;
        position: absolute;
        right: 0;
        bottom: 0;

        mat-icon {
          margin-right: 0;
        }
      }
    `,
  ],
})
export class MessageInputComponent {
  send = output<string>();
  messageControl = new FormControl();
}
