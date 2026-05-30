import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { AuthService } from '../service/auth.service';
import { Observable, of } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class GuestGuard implements CanActivate {

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  canActivate(): Observable<boolean> {
    const isLoggedIn = this.authService.isLoggedIn();
    console.log('GuestGuard - isLoggedIn:', isLoggedIn);
    
    if (!isLoggedIn) {
      console.log('GuestGuard - Allowing access (not logged in)');
      return of(true);
    }
    
    console.log('GuestGuard - Blocking access, user already logged in');
    this.router.navigate(['/dashboard']);
    return of(false);
  }
}