import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-notification-recipients-dialog',
  templateUrl: './notification-recipients-dialog.component.html',
  styleUrls: ['./notification-recipients-dialog.component.scss'],
  standalone: false
})
export class NotificationRecipientsDialogComponent {

  email = '';

  recipients: string[] = [];

  readonly minRecipients: number;
  readonly maxRecipients: number;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private dialogRef: MatDialogRef<NotificationRecipientsDialogComponent>,
    private snackBar: MatSnackBar,
  ) {

    this.recipients = [...(data.recipients || [])];

    this.minRecipients = data.minRecipients ?? 0;
    this.maxRecipients = data.maxRecipients ?? 10;
  }

  addRecipient(): void {

    const value = this.email.trim().toLowerCase();

    if (!value) return;

    if (!this.isValidEmail(value)) {
      this.showError('Please enter a valid email address');
      return;
    }

    if (this.recipients.includes(value)) {
      this.showError('Email already added');
      return;
    }

    if (this.recipients.length >= this.maxRecipients) {
      this.showError(`Maximum ${this.maxRecipients} recipients allowed`);
      return;
    }

    this.recipients.unshift(value);

    this.email = '';
  }

  removeRecipient(email: string): void {
    this.recipients = this.recipients.filter(r => r !== email);
  }

  submit(): void {

    if (this.recipients.length < this.minRecipients) {
      this.showError(
        `Minimum ${this.minRecipients} recipient(s) required`
      );
      return;
    }

    this.dialogRef.close(this.recipients);
  }

  close(): void {
    this.dialogRef.close();
  }

  onEnter(event: Event): void {
    event.preventDefault();
    this.addRecipient();
  }

  private isValidEmail(email: string): boolean {

    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  private showError(message: string): void {

    this.snackBar.open(message, 'Close', {
      duration: 2500,
      panelClass: ['snack-error'],
    });
  }
}