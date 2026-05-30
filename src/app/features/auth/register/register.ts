import { Component, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  AbstractControl,
  ValidationErrors
} from '@angular/forms';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AuthService } from '../../../core/service/auth.service';

@Component({
  selector: 'app-register',
  templateUrl: './register.html',
  styleUrls: ['./register.scss'],
  standalone: false
})
export class RegisterComponent implements OnInit {

  form!: FormGroup;
  loading = false;
  hidePassword = true;
  hideConfirm = true;

  steps = [
  {
    title: 'Create your account',
    desc: 'Sign up free, no credit card required'
  },
  {
    title: 'Create a project',
    desc: 'Get your SDK key in seconds'
  },
  {
    title: 'Add SDK to your app',
    desc: 'One line of code to start tracking'
  },
  {
    title: 'AI analyzes errors',
    desc: 'Get instant fix suggestions automatically'
  },
];

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group(
      {
        name: ['', [Validators.required, Validators.minLength(2)]],
        email: ['', [Validators.required, Validators.email]],
        password: ['', [Validators.required, Validators.minLength(8)]],
        confirmPassword: ['', Validators.required],
      },
      { validators: this.passwordMatchValidator }
    );
  }

  passwordMatchValidator(group: AbstractControl): ValidationErrors | null {
    const pass    = group.get('password')?.value;
    const confirm = group.get('confirmPassword')?.value;
    return pass === confirm ? null : { passwordMismatch: true };
  }

  getError(field: string): string {
    const control = this.form.get(field);
    if (!control?.touched) return '';
    if (control.hasError('required'))   return `This field is required`;
    if (control.hasError('email'))      return 'Invalid email address';
    if (control.hasError('minlength')) {
      const min = control.errors?.['minlength']?.requiredLength;
      return `Minimum ${min} characters required`;
    }
    return '';
  }

  getConfirmError(): string {
    if (!this.form.get('confirmPassword')?.touched) return '';
    if (this.form.hasError('passwordMismatch')) return 'Passwords do not match';
    return '';
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading = true;
    const { name, email, password } = this.form.value;

    this.authService.register({ name, email, password }).subscribe({
      next: () => {
        this.snackBar.open('Account created! Welcome 🎉', 'Close', {
          duration: 3000,
          panelClass: ['snack-success']
        });
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.loading = false;
        const msg = err?.error?.message || 'Registration failed. Try again.';
        this.snackBar.open(msg, 'Close', {
          duration: 4000,
          panelClass: ['snack-error']
        });
      }
    });
  }
}