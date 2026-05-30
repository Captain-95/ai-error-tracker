import { Component, OnInit, OnDestroy, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { ErrorService, ErrorEvent } from '../../../core/service/error.service';

@Component({
  selector: 'app-error-detail',
  templateUrl: './error-detail-component.html',
  styleUrls: ['./error-detail-component.scss'],
  standalone: false,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ErrorDetailComponent implements OnInit, OnDestroy {

  private destroy$ = new Subject<void>();

  error: ErrorEvent | null = null;
  loading = true;
  retrying = false;
  projectId = '';
  errorId = '';

  statusOptions = [
    { value: 'NEW',          label: 'New' },
    { value: 'ACKNOWLEDGED', label: 'Acknowledged' },
    { value: 'IN_PROGRESS',  label: 'In Progress' },
    { value: 'RESOLVED',     label: 'Resolved' },
    { value: 'IGNORED',      label: 'Ignored' },
  ];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private errorService: ErrorService,
    private snackBar: MatSnackBar,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    // Since ErrorsModule is lazy-loaded, projectId is in parent route
    this.projectId = this.route.parent?.snapshot.paramMap.get('projectId') || '';
    this.errorId   = this.route.snapshot.paramMap.get('id') || '';
    this.loadError();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadError(): void {
    this.loading = true;
    this.cdr.detectChanges();
    this.errorService.getError(this.errorId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: res => {
          this.error = res.data;
          this.loading = false;
          this.cdr.detectChanges();
        },
        error: () => {
          this.loading = false;
          this.snackBar.open('Failed to load error details', 'Close', {
            duration: 3000,
            panelClass: ['snack-error']
          });
          this.cdr.detectChanges();
        }
      });
  }

  updateStatus(status: string): void {
    if (!this.error) return;
    this.errorService.updateStatus(this.error.id, status)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: res => {
          this.error = res.data;
          this.cdr.markForCheck();
          this.snackBar.open('Status updated', 'Close', {
            duration: 2000,
            panelClass: ['snack-success']
          });
        },
        error: () => {
          this.snackBar.open('Failed to update status', 'Close', {
            duration: 3000,
            panelClass: ['snack-error']
          });
        }
      });
  }

  retryAi(): void {
    if (!this.error) return;
    this.retrying = true;
    this.cdr.detectChanges();
    
    // Safety timeout to reset retrying flag after 15 seconds
    const timeout = setTimeout(() => {
      if (this.retrying) {
        console.warn('AI analysis timeout - resetting overlay');
        this.retrying = false;
        this.cdr.detectChanges();
      }
    }, 15000);
    
    this.errorService.retryAiAnalysis(this.error.id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          clearTimeout(timeout);
          this.retrying = false;
          this.cdr.detectChanges();
          this.snackBar.open(
            'AI analysis queued! Refreshing in 5 seconds...',
            'Close',
            { duration: 5000, panelClass: ['snack-success'] }
          );
          setTimeout(() => this.loadError(), 5000);
        },
        error: () => {
          clearTimeout(timeout);
          this.retrying = false;
          this.cdr.detectChanges();
          this.snackBar.open('Failed to queue AI analysis', 'Close', {
            duration: 3000,
            panelClass: ['snack-error']
          });
        }
      });
  }

  copyToClipboard(text: string): void {
    navigator.clipboard.writeText(text).then(() => {
      this.snackBar.open('Copied to clipboard!', 'Close', {
        duration: 2000,
        panelClass: ['snack-success']
      });
    });
  }

  goBack(): void {
    this.router.navigate(['/errors', this.projectId]);
  }
}