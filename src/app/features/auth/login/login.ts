import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AuthService } from '../../../core/service/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.html',
  styleUrls: ['./login.scss'],
  standalone: false
})
export class LoginComponent implements OnInit {

  form!: FormGroup;
  loading = false;
  hidePassword = true;

  features = [
  {
    icon: 'auto_fix_high',
    title: 'AI-Powered Analysis',
    desc: 'Automatic root cause analysis and fix suggestions'
  },
  {
    icon: 'speed',
    title: 'Real-time Detection',
    desc: 'Errors captured and processed via Kafka instantly'
  },
  {
    icon: 'insights',
    title: 'Smart Dashboard',
    desc: 'Visual trends, severity breakdown and team metrics'
  },
];

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8)]],
    });
  }

  getError(field: string): string {
    const control = this.form.get(field);
    if (!control?.touched) return '';
    if (control.hasError('required'))  return `${field} is required`;
    if (control.hasError('email'))     return 'Invalid email address';
    if (control.hasError('minlength')) return 'Password must be at least 8 characters';
    return '';
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading = true;

    this.authService.login(this.form.value).subscribe({
      next: () => {
        this.snackBar.open('Welcome back!', 'Close', {
          duration: 3000,
          panelClass: ['snack-success']
        });
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.loading = false;
        const msg = err?.error?.message || 'Invalid email or password';
        this.snackBar.open(msg, 'Close', {
          duration: 4000,
          panelClass: ['snack-error']
        });
      }
    });
  }
}