import {
  Component,
  OnInit,
  OnDestroy,
  ChangeDetectorRef,
  ChangeDetectionStrategy,
} from '@angular/core';
import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

import { ProjectService, Project } from '../../../core/service/project.service';
import { CreateProjectDialogComponent } from '../create-project-dialog-component/create-project-dialog-component';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog';
import { IntegrationGuideDialogComponent } from '../integration-guide-dialog.component/integration-guide-dialog.component';
import { NotificationRecipientsDialogComponent } from '../../../shared/components/notification-recipients-dialog.component/notification-recipients-dialog.component';

@Component({
  selector: 'app-projects',
  templateUrl: './projects-components.html',
  styleUrls: ['./projects-components.scss'],
  standalone: false,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectsComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  projects: Project[] = [];
  loading = true;
  copiedKey: string | null = null;
  expandedPanelId: string | null = null;

  constructor(
    private projectService: ProjectService,
    private router: Router,
    private dialog: MatDialog,
    private snackBar: MatSnackBar,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.loadProjects();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadProjects(): void {
    this.loading = true;
    this.cdr.detectChanges();
    this.projectService
      .getProjects()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.projects = res.data;
          this.loading = false;
          this.cdr.detectChanges();
        },
        error: () => {
          this.loading = false;
          this.cdr.detectChanges();
          this.snackBar.open('Failed to load projects', 'Close', {
            duration: 3000,
            panelClass: ['snack-error'],
          });
        },
      });
  }

  openCreateDialog(): void {
    const ref = this.dialog.open(CreateProjectDialogComponent, {
      width: '480px',
      disableClose: true,
    });

    ref.afterClosed().subscribe((result) => {
      if (result) this.loadProjects();
    });
  }

  viewErrors(projectId: string): void {
    this.router.navigate(['/errors', projectId]);
  }

  copyKey(key: string): void {
    navigator.clipboard.writeText(key).then(() => {
      this.copiedKey = key;
      this.cdr.markForCheck();
      this.snackBar.open('SDK key copied!', 'Close', {
        duration: 2000,
        panelClass: ['snack-success'],
      });
      setTimeout(() => {
        this.copiedKey = null;
        this.cdr.markForCheck();
      }, 2000);
    });
  }

  regenerateKey(project: Project): void {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      width: '420px',
      data: {
        title: 'Regenerate SDK Key',
        message: `This will invalidate the current SDK key for "${project.name}". Any integrations using the old key will stop working. Are you sure?`,
        confirmLabel: 'Regenerate',
        cancelLabel: 'Cancel',
        type: 'warning',
      },
    });

    ref.afterClosed().subscribe((confirmed) => {
      if (!confirmed) return;

      this.projectService
        .regenerateSdkKey(project.id)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (res) => {
            const idx = this.projects.findIndex((p) => p.id === project.id);
            if (idx !== -1) this.projects[idx] = res.data;
            this.cdr.markForCheck();
            this.snackBar.open('SDK key regenerated', 'Close', {
              duration: 3000,
              panelClass: ['snack-success'],
            });
          },
          error: () => {
            this.snackBar.open('Failed to regenerate key', 'Close', {
              duration: 3000,
              panelClass: ['snack-error'],
            });
          },
        });
    });
  }

  deleteProject(project: Project): void {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      width: '420px',
      data: {
        title: 'Delete Project',
        message: `Are you sure you want to delete "${project.name}"? All error data will be lost.`,
        confirmLabel: 'Delete',
        cancelLabel: 'Cancel',
        type: 'danger',
      },
    });

    ref.afterClosed().subscribe((confirmed) => {
      if (!confirmed) return;

      this.projectService
        .deleteProject(project.id)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => {
            this.projects = this.projects.filter((p) => p.id !== project.id);
            this.cdr.markForCheck();
            this.snackBar.open('Project deleted', 'Close', {
              duration: 3000,
              panelClass: ['snack-success'],
            });
          },
          error: () => {
            this.snackBar.open('Failed to delete project', 'Close', {
              duration: 3000,
              panelClass: ['snack-error'],
            });
          },
        });
    });
  }

  maskKey(key: string): string {
    if (!key) return '';
    return key.substring(0, 8) + '••••••••••••••••••••' + key.slice(-4);
  }

  getHealthColor(project: Project): 'primary' | 'success' | 'warning' | 'danger' | 'info' {
    if (project.unresolvedErrors === 0) return 'success';
    if (project.unresolvedErrors < 5) return 'warning';
    return 'danger';
  }

  getHealthLabel(project: Project): string {
    if (project.unresolvedErrors === 0) return 'Healthy';
    if (project.unresolvedErrors < 5) return 'Warning';
    return 'Critical';
  }

  isExpanded(projectId: string): boolean {
    return this.expandedPanelId === projectId;
  }

  openPanel(projectId: string): void {
    this.expandedPanelId = projectId;
  }

  closePanel(projectId: string): void {
    if (this.expandedPanelId === projectId) {
      this.expandedPanelId = null;
    }
  }

  getSnippet(sdkApiKey: string): string {
    return `POST /api/sdk/errors
    X-API-KEY: ${sdkApiKey}
    Content-Type: application/json

    {
      "errorType": "NullPointerException",
      "message": "Error message here",
      "className": "com.myapp.MyService",
      "methodName": "myMethod",
      "lineNumber": 42,
      "environment": "prod",
      "stackTrace": "full stack trace..."
    }`;
  }

  // Convert Java LocalDateTime array [year, month, day, hour, minute, second, nanos] to Date
  formatCreatedDate(createdAt: any): Date | string {
    if (!createdAt) return 'N/A';

    // If it's already a Date or valid date string, return it
    if (createdAt instanceof Date) return createdAt;
    if (typeof createdAt === 'string') return new Date(createdAt);

    // If it's an array (Java LocalDateTime format)
    if (Array.isArray(createdAt) && createdAt.length >= 3) {
      const [year, month, day] = createdAt;
      return new Date(year, month - 1, day); // month is 1-indexed in array, 0-indexed in Date
    }

    return 'N/A';
  }

  openIntegrationDialog(project: Project): void {
    this.dialog.open(IntegrationGuideDialogComponent, {
      width: '850px',
      maxWidth: '95vw',
      panelClass: 'integration-guide-overlay',
      data: {
        snippet: this.getSnippet(project.sdkApiKey),
      },
    });
  }

  openRecipientsDialog(project: Project): void {
    this.projectService
      .getNotificationRecipients(project.id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          const ref = this.dialog.open(NotificationRecipientsDialogComponent, {
            width: '900px',

            data: {
              recipients: response || [],
              minRecipients: 1,
              maxRecipients: 20,
            },
          });

          ref.afterClosed().subscribe((emails: string[]) => {
            if (!emails) {
              return;
            }

            this.projectService
              .updateNotificationRecipients(project.id, emails)
              .pipe(takeUntil(this.destroy$))
              .subscribe({
                next: () => {
                  project.recipients = [...emails];

                  this.cdr.markForCheck();

                  this.snackBar.open('Notification recipients updated', 'Close', {
                    duration: 3000,
                    panelClass: ['snack-success'],
                  });
                },

                error: () => {
                  this.snackBar.open('Failed to update recipients', 'Close', {
                    duration: 3000,
                    panelClass: ['snack-error'],
                  });
                },
              });
          });
        },

        error: () => {
          this.snackBar.open('Failed to load recipients', 'Close', {
            duration: 3000,
            panelClass: ['snack-error'],
          });
        },
      });
  }
}
