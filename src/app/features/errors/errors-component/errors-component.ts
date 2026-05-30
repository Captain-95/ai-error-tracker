import { Component, OnInit, OnDestroy, ChangeDetectorRef, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialog } from '@angular/material/dialog';
import { Subject } from 'rxjs';
import { takeUntil, switchMap } from 'rxjs/operators';

import {
  ErrorService,
  ErrorEvent,
  PageResponse
} from '../../../core/service/error.service';
import { ProjectService, Project } from '../../../core/service/project.service';
import { PageEvent } from '../../../shared/components/pagination.component/pagination.component';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog';

@Component({
  selector: 'app-errors',
  templateUrl: './errors-component.html',
  styleUrls: ['./errors-component.scss'],
  standalone: false,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ErrorsComponent implements OnInit, OnDestroy {

  private destroy$ = new Subject<void>();
  disabledAiAnalysis = new Set<string>(); // Track which errors have AI analysis in progress

  // State
  projectId = '';
  project: Project | null = null;
  errors: ErrorEvent[] = [];
  loading = true;

  // Pagination
  totalElements = 0;
  pageSize = 10;
  pageIndex = 0;

  // Filters
  sortBy = 'firstSeen';
  direction = 'DESC';
  selectedStatus = '';
  selectedSeverity = '';
  searchTerm = '';

  // Table columns
  displayedColumns = [
    'errorType',
    'severity',
    'status',
    'occurrenceCount',
    'environment',
    'aiAnalyzed',
    'firstSeen',
    'actions'
  ];

  statusOptions = [
    { value: '',             label: 'All Statuses' },
    { value: 'NEW',          label: 'New' },
    { value: 'ACKNOWLEDGED', label: 'Acknowledged' },
    { value: 'IN_PROGRESS',  label: 'In Progress' },
    { value: 'RESOLVED',     label: 'Resolved' },
    { value: 'IGNORED',      label: 'Ignored' },
  ];

  severityOptions = [
    { value: '',         label: 'All Severities' },
    { value: 'LOW',      label: 'Low' },
    { value: 'MEDIUM',   label: 'Medium' },
    { value: 'HIGH',     label: 'High' },
    { value: 'CRITICAL', label: 'Critical' },
  ];

  sortOptions = [
    { value: 'firstSeen',       label: 'First Seen' },
    { value: 'lastSeen',        label: 'Last Seen' },
    { value: 'occurrenceCount', label: 'Occurrences' },
    { value: 'severity',        label: 'Severity' },
  ];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private errorService: ErrorService,
    private projectService: ProjectService,
    private snackBar: MatSnackBar,
    private dialog: MatDialog,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    // Subscribe to route parameter changes to handle project switching
    // Since ErrorsModule is lazy-loaded, projectId is in parent route
    this.route.parent?.paramMap
      .pipe(takeUntil(this.destroy$))
      .subscribe(params => {
        const newProjectId = params.get('projectId') || '';
        
        // Only reload if projectId changed
        if (newProjectId !== this.projectId) {
          this.projectId = newProjectId;
          // Reset pagination and filters when switching projects
          this.pageIndex = 0;
          this.selectedStatus = '';
          this.selectedSeverity = '';
          this.searchTerm = '';
          this.sortBy = 'firstSeen';
          this.direction = 'DESC';
          this.disabledAiAnalysis.clear();
          
          this.loadProject();
          this.loadErrors();
        }
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadProject(): void {
    this.projectService.getProject(this.projectId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: res => {
          this.project = res.data;
          this.cdr.markForCheck();
        },
        error: () => {}
      });
  }

  loadErrors(): void {
    this.loading = true;
    this.cdr.markForCheck();
    this.errorService.getErrors(
      this.projectId,
      this.pageIndex,
      this.pageSize,
      this.sortBy,
      this.direction
    )
    .pipe(takeUntil(this.destroy$))
    .subscribe({
      next: res => {
        this.errors = res.data.content;
        this.totalElements = res.data.totalElements;
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.loading = false;
        this.cdr.markForCheck();
        this.snackBar.open('Failed to load errors', 'Close', {
          duration: 3000,
          panelClass: ['snack-error']
        });
      }
    });
  }

  onPageChange(event: PageEvent): void {
    this.pageIndex = event.pageIndex;
    this.pageSize  = event.pageSize;
    this.loadErrors();
  }

  onSortChange(): void {
    this.pageIndex = 0;
    this.loadErrors();
  }

  onFilterChange(): void {
    this.pageIndex = 0;
    this.loadErrors();
  }

  viewDetail(errorId: string): void {
    this.router.navigate(['/errors', this.projectId, errorId]);
  }

  updateStatus(error: ErrorEvent, status: string): void {
    this.errorService.updateStatus(error.id, status)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: res => {
          const idx = this.errors.findIndex(e => e.id === error.id);
          if (idx !== -1) {
            this.errors[idx] = res.data;
            this.cdr.markForCheck();
          }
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

  retryAi(error: ErrorEvent, event: Event): void {
    event.stopPropagation();
    
    // Mark as disabled immediately
    this.disabledAiAnalysis.add(error.id);
    this.cdr.markForCheck();
    
    this.errorService.retryAiAnalysis(error.id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.snackBar.open(
            'AI analysis queued. Refresh in a few seconds.',
            'Close',
            { duration: 3000, panelClass: ['snack-success'] }
          );
        },
        error: () => {
          // Remove from disabled set on error so user can retry
          this.disabledAiAnalysis.delete(error.id);
          this.cdr.markForCheck();
          this.snackBar.open('Failed to queue AI analysis', 'Close', {
            duration: 3000,
            panelClass: ['snack-error']
          });
        }
      });
  }

  isAiAnalysisDisabled(errorId: string): boolean {
    return this.disabledAiAnalysis.has(errorId);
  }

  refresh(): void {
    this.loadErrors();
  }

  get filteredErrors(): ErrorEvent[] {
    let result = [...this.errors];

    if (this.selectedStatus) {
      result = result.filter(e => e.status === this.selectedStatus);
    }

    if (this.selectedSeverity) {
      result = result.filter(e => e.severity === this.selectedSeverity);
    }

    if (this.searchTerm.trim()) {
      const term = this.searchTerm.toLowerCase();
      result = result.filter(e =>
        e.errorType.toLowerCase().includes(term) ||
        e.message?.toLowerCase().includes(term) ||
        e.className?.toLowerCase().includes(term)
      );
    }

    return result;
  }

  formatCreatedDate(createdAt: any): Date | string {
    if (!createdAt) return 'N/A';
    
    // If it's already a Date object, return it
    if (createdAt instanceof Date) return createdAt;
    
    // If it's an array (Java LocalDateTime format from object)
    if (Array.isArray(createdAt) && createdAt.length >= 3) {
      const [year, month, day] = createdAt;
      return new Date(year, month - 1, day); // month is 1-indexed in array, 0-indexed in Date
    }
    
    // If it's a string, try different formats
    if (typeof createdAt === 'string') {
      // Handle comma-separated Java LocalDateTime format: "2026,5,3,14,50,16,215293000"
      if (createdAt.includes(',') && !createdAt.includes('-')) {
        const parts = createdAt.split(',');
        if (parts.length >= 3) {
          const year = parseInt(parts[0]);
          const month = parseInt(parts[1]);
          const day = parseInt(parts[2]);
          const hour = parts.length > 3 ? parseInt(parts[3]) : 0;
          const minute = parts.length > 4 ? parseInt(parts[4]) : 0;
          const second = parts.length > 5 ? parseInt(parts[5]) : 0;
          return new Date(year, month - 1, day, hour, minute, second);
        }
      }
      // Handle ISO string or other standard date formats
      const parsedDate = new Date(createdAt);
      if (!isNaN(parsedDate.getTime())) {
        return parsedDate;
      }
    }
    
    return 'N/A';
  }


}