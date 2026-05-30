import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { PageEvent } from '@angular/material/paginator';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog';
import { NotificationService } from '../../../core/service/notification.service';

interface NotificationItem {
  id: string;

  projectId: string;

  errorEventId: string;

  projectName: string;

  sentAt: Date;

  recipients: string[];

  errorType: string;

  className: string;

  methodName: string;

  message: string;

  bookmarked: boolean;

  read: boolean;

  expanded?: boolean;

  selected?: boolean;
}

@Component({
  selector: 'app-notifications',

  templateUrl: './notifications-component.html',

  styleUrls: ['./notifications-component.scss'],

  standalone: false,
})
export class NotificationsComponent implements OnInit {
  selectedSection: 'recent' | 'old' = 'recent';

  bookmarkFilter = 'all';

  readFilter = 'all';

  pageSize = 10;

  pageIndex = 0;

  selectAll = false;

  loading = false;

  notifications: NotificationItem[] = [];

  constructor(
    private router: Router,
    private dialog: MatDialog,
    private notificationService: NotificationService,
    private cdr: ChangeDetectorRef,
    private snackBar: MatSnackBar,
  ) {}

  ngOnInit(): void {
    this.loadNotifications();
  }

  loadNotifications(): void {
    this.loading = true;

    // Determine bookmark filter for API
    let bookmarked: boolean | undefined = undefined;
    if (this.bookmarkFilter === 'bookmarked') {
      bookmarked = true;
    } else if (this.bookmarkFilter === 'unbookmarked') {
      bookmarked = false;
    }

    this.notificationService.getNotifications(bookmarked).subscribe({
      next: (data: any[]) => {
        this.notifications = data.map((n) => ({
          id: n.id,
          projectId: n.projectId,
          errorEventId: n.errorEventId,
          projectName: n.projectName,
          sentAt: new Date(n.sentAt),
          recipients: n.recipients || [],
          errorType: n.errorType,
          className: n.className,
          methodName: n.methodName,
          message: n.message,
          bookmarked: n.bookmarked,
          read: n.read,
          expanded: false,
          selected: false,
        }));

        this.loading = false;

        setTimeout(() => {
          this.cdr.detectChanges();
        });
      },
      error: () => {
        this.loading = false;
      },
    });
  }

  get filteredNotifications(): NotificationItem[] {
    const now = new Date();

    return this.notifications.filter((notification) => {
      const diff = (now.getTime() - notification.sentAt.getTime()) / (1000 * 60 * 60 * 24);

      const isRecent = diff <= 7;

      if (this.selectedSection === 'recent' && !isRecent) {
        return false;
      }

      if (this.selectedSection === 'old' && isRecent) {
        return false;
      }

      if (this.bookmarkFilter === 'bookmarked' && !notification.bookmarked) {
        return false;
      }

      if (this.bookmarkFilter === 'unbookmarked' && notification.bookmarked) {
        return false;
      }

      if (this.readFilter === 'read' && !notification.read) {
        return false;
      }

      if (this.readFilter === 'unread' && notification.read) {
        return false;
      }

      return true;
    });
  }

  get paginatedNotifications(): NotificationItem[] {
    const start = this.pageIndex * this.pageSize;

    return this.filteredNotifications.slice(
      start,

      start + this.pageSize,
    );
  }

  toggle(n: NotificationItem) {
    n.expanded = !n.expanded;
    if (n.expanded && !n.read) {
      this.notificationService.markRead(n.id).subscribe({
        next: () => {
          n.read = true;
        },
        error: () => {
          // Optionally handle error
        },
      });
    }
  }

  toggleBookmark(n: NotificationItem) {
    this.notificationService.toggleBookmark(n.id).subscribe({
      next: () => {
        n.bookmarked = !n.bookmarked;
        this.snackBar.open(
          n.bookmarked ? 'Bookmarked successfully' : 'Removed from bookmarks',
          'Close',
          { duration: 2500, panelClass: ['snack-success'] }
        );
      },
      error: () => {
        this.snackBar.open('Failed to update bookmark', 'Close', { duration: 2500, panelClass: ['snack-error'] });
      },
    });
  }

  viewDetails(n: NotificationItem) {
    this.router.navigate(['/errors', n.projectId, n.errorEventId]);
  }

  onPageChange(e: PageEvent) {
    this.pageIndex = e.pageIndex;

    this.pageSize = e.pageSize;
  }

  toggleSelectAll(checked: boolean) {
    this.paginatedNotifications.forEach((x) => (x.selected = checked));
  }

  deleteSelected(): void {
    const selected = this.notifications.filter((n) => n.selected);
    if (!selected.length) {
      return;
    }
    const ref = this.dialog.open(
      ConfirmDialogComponent,
      {
        width: '420px',
        data: {
          title: 'Delete Notifications',
          message: `Delete ${selected.length} notification(s)?`,
          confirmLabel: 'Delete',
          cancelLabel: 'Cancel',
          type: 'danger',
        },
      },
    );
    ref.afterClosed().subscribe((confirmed) => {
      if (!confirmed) {
        return;
      }
      if (selected.length === this.notifications.length) {
        // Delete all
        this.notificationService.deleteAll().subscribe({
          next: () => {
            this.loadNotifications();
            this.selectAll = false;
            this.snackBar.open('All notifications deleted successfully', 'Close', { duration: 2500, panelClass: ['snack-success'] });
          },
          error: () => {
            this.snackBar.open('Failed to delete notifications', 'Close', { duration: 2500, panelClass: ['snack-error'] });
          }
        });
      } else {
        // Delete individually
        let completed = 0;
        let failed = false;
        selected.forEach((n) => {
          this.notificationService.delete(n.id).subscribe({
            next: () => {
              completed++;
              if (completed === selected.length && !failed) {
                this.loadNotifications();
                this.selectAll = false;
                this.snackBar.open('Selected notifications deleted successfully', 'Close', { duration: 2500, panelClass: ['snack-success'] });
              }
            },
            error: () => {
              failed = true;
              this.snackBar.open('Failed to delete some notifications', 'Close', { duration: 2500, panelClass: ['snack-error'] });
            }
          });
        });
      }
    });
  }

  onTabChange(i: number) {
    this.selectedSection = i === 0 ? 'recent' : 'old';
    this.loadNotifications();
  }
  // Optionally, reload notifications when bookmark filter changes
  // Add this to your template: (selectionChange)="onBookmarkFilterChange()" for the mat-select
  onBookmarkFilterChange() {
    this.loadNotifications();
  }
}
