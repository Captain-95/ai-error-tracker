import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ProjectService } from '../.././../core/service/project.service';

@Component({
  selector: 'app-create-project-dialog',
  templateUrl: './create-project-dialog-component.html',
  styleUrls: ['./create-project-dialog-component.scss'],
  standalone: false
})
export class CreateProjectDialogComponent implements OnInit {

  form!: FormGroup;
  loading = false;

  constructor(
    private fb: FormBuilder,
    private projectService: ProjectService,
    private dialogRef: MatDialogRef<CreateProjectDialogComponent>,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      description: [''],
    });
  }

  getError(field: string): string {
    const c = this.form.get(field);
    if (!c?.touched) return '';
    if (c.hasError('required'))   return 'This field is required';
    if (c.hasError('minlength'))  return 'Minimum 2 characters required';
    return '';
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading = true;

    this.projectService.createProject(this.form.value).subscribe({
      next: () => {
        this.snackBar.open('Project created successfully!', 'Close', {
          duration: 3000,
          panelClass: ['snack-success']
        });
        this.dialogRef.close(true);
      },
      error: (err) => {
        this.loading = false;
        const msg = err?.error?.message || 'Failed to create project';
        this.snackBar.open(msg, 'Close', {
          duration: 3000,
          panelClass: ['snack-error']
        });
      }
    });
  }

  onCancel(): void {
    this.dialogRef.close(false);
  }
}