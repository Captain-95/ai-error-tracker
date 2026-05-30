import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-integration-guide-dialog',
  templateUrl: './integration-guide-dialog.component.html',
  styleUrls: ['./integration-guide-dialog.component.scss'],
  standalone: false
})
export class IntegrationGuideDialogComponent {

  copied = false;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private dialogRef: MatDialogRef<IntegrationGuideDialogComponent>,
    private snackBar: MatSnackBar,
  ) {}

  close(): void {
    this.dialogRef.close();
  }

  copySnippet(): void {
    navigator.clipboard.writeText(this.data.snippet).then(() => {
      this.copied = true;

      this.snackBar.open('Integration snippet copied!', 'Close', {
        duration: 2500,
        panelClass: ['snack-success'],
      });

      setTimeout(() => {
        this.copied = false;
      }, 2000);
    });
  }
}