import {Component,Output,EventEmitter,ChangeDetectorRef} from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../core/service/auth.service';
import { Observable } from 'rxjs';
import { NotificationService } from '../../core/service/notification.service';

@Component({
  selector: 'app-topbar',
  templateUrl: './topbar.html',
  styleUrls: ['./topbar.scss'],
  standalone: false,
})
export class TopbarComponent {

  @Output()
  toggleSidenav = new EventEmitter<void>();

  currentUser$!: Observable<any>;

  unreadCount = 0;

  constructor(
    private authService: AuthService,
    private router: Router,
    private notificationService: NotificationService,
    private cdr: ChangeDetectorRef,
  ) {
    this.currentUser$ = this.authService.currentUser$;
  }

  ngOnInit(): void {
    this.loadUnreadCount();
  }

  logout(): void {
    this.authService.logout();
  }

  getPageTitle(): string {

    const url = this.router.url;

    if (url.includes('dashboard')) {
      return 'Dashboard';
    }

    if (url.includes('projects')) {
      return 'Projects';
    }

    if (url.includes('errors')) {
      return 'Error Events';
    }

    return 'AI Error Tracker';
  }

  loadUnreadCount(): void {

    this.notificationService
      .getUnreadCount()
      .subscribe({

        next: (count) => {

          setTimeout(() => {
            this.unreadCount = count;
            this.cdr.detectChanges();
          });

        },

        error: () => {

          setTimeout(() => {
            this.unreadCount = 0;
            this.cdr.detectChanges();
          });

        },

      });

  }

}