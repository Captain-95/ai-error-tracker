import {
  Component,
  OnInit,
  OnDestroy,
  ChangeDetectorRef,
  ChangeDetectionStrategy,
} from '@angular/core';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Subject, forkJoin } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

import { ProjectService, Project } from '../../../core/service/project.service';
import { DashboardService, DashboardStats } from '../../../core/service/dashboard.service';

import {
  ApexChart,
  ApexNonAxisChartSeries,
  ApexAxisChartSeries,
  ApexXAxis,
  ApexYAxis,
  ApexDataLabels,
  ApexLegend,
  ApexPlotOptions,
  ApexTooltip,
  ApexStroke,
  ApexFill,
  ApexGrid,
} from 'ng-apexcharts';

export type DonutChartOptions = {
  series: ApexNonAxisChartSeries;
  chart: ApexChart;
  labels: string[];
  colors: string[];
  legend: ApexLegend;
  dataLabels: ApexDataLabels;
  plotOptions: ApexPlotOptions;
  tooltip: ApexTooltip;
};

export type LineChartOptions = {
  series: ApexAxisChartSeries;
  chart: ApexChart;
  xaxis: ApexXAxis;
  yaxis: ApexYAxis;
  stroke: ApexStroke;
  fill: ApexFill;
  dataLabels: ApexDataLabels;
  grid: ApexGrid;
  colors: string[];
  tooltip: ApexTooltip;
};

export type BarChartOptions = {
  series: ApexAxisChartSeries;
  chart: ApexChart;
  xaxis: ApexXAxis;
  yaxis: ApexYAxis;
  colors: string[];
  plotOptions: ApexPlotOptions;
  dataLabels: ApexDataLabels;
  grid: ApexGrid;
  tooltip: ApexTooltip;
};

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard-component.html',
  styleUrls: ['./dashboard-component.scss'],
  standalone: false,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  // State
  projects: Project[] = [];
  selectedProject: Project | null = null;
  stats: DashboardStats | null = null;
  loading = true;
  statsLoading = false;

  // Charts
  donutChartOptions!: Partial<DonutChartOptions>;
  lineChartOptions!: Partial<LineChartOptions>;
  barChartOptions!: Partial<BarChartOptions>;

  displayedColumns = [
    'errorType',
    'severity',
    'status',
    'occurrenceCount',
    'aiAnalyzed',
    'lastSeen',
  ];

  constructor(
    private projectService: ProjectService,
    private dashboardService: DashboardService,
    private router: Router,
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
          if (this.projects.length > 0) {
            this.selectProject(this.projects[0]);
          }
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

  selectProject(project: Project): void {
    this.selectedProject = project;
    this.loadStats(project.id);
  }

  loadStats(projectId: string): void {
    this.statsLoading = true;
    this.dashboardService
      .getStats(projectId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.stats = res.data;
          this.statsLoading = false;
          this.buildCharts();
          this.cdr.detectChanges();
        },
        error: () => {
          this.statsLoading = false;
          this.cdr.detectChanges();
          this.snackBar.open('Failed to load stats', 'Close', {
            duration: 3000,
            panelClass: ['snack-error'],
          });
        },
      });
  }

  buildCharts(): void {
    if (!this.stats) return;
    this.buildDonutChart();
    this.buildLineChart();
    this.buildBarChart();
    this.cdr.markForCheck();
  }

  buildDonutChart(): void {
    const statusData = this.stats!.errorsByStatus;
    const labels = Object.keys(statusData);
    const series = Object.values(statusData) as number[];
    const colors = ['#6366f1', '#3b82f6', '#f59e0b', '#10b981', '#6b7280'];

    this.donutChartOptions = {
      series,
      chart: {
        type: 'donut',
        height: 280,
        background: 'transparent',
        foreColor: '#94a3b8',
      },
      labels,
      colors,
      legend: {
        position: 'bottom',
        labels: { colors: '#94a3b8' },
      },
      dataLabels: { enabled: false },
      plotOptions: {
        pie: {
          donut: {
            size: '70%',
            labels: {
              show: true,
              total: {
                show: true,
                label: 'Total',
                color: '#f1f5f9',
                formatter: () => String(this.stats!.totalErrors),
              },
            },
          },
        },
      },
      tooltip: {
        theme: 'dark',
      },
    };
  }

  buildLineChart(): void {
    const trend = this.stats!.errorTrend;
    const dates = trend.map((t) => t.date);
    const counts = trend.map((t) => t.count);

    this.lineChartOptions = {
      series: [
        {
          name: 'Errors',
          data: counts,
        },
      ],
      chart: {
        type: 'area',
        height: 280,
        background: 'transparent',
        foreColor: '#94a3b8',
        toolbar: { show: false },
        sparkline: { enabled: false },
      },
      colors: ['#6366f1'],
      stroke: {
        curve: 'smooth',
        width: 2,
      },
      fill: {
        type: 'gradient',
        gradient: {
          shadeIntensity: 1,
          opacityFrom: 0.4,
          opacityTo: 0.0,
          stops: [0, 100],
          colorStops: [
            { offset: 0, color: '#6366f1', opacity: 0.4 },
            { offset: 100, color: '#6366f1', opacity: 0.0 },
          ],
        },
      },
      xaxis: {
        categories: dates,
        labels: {
          style: { colors: '#94a3b8', fontSize: '11px' },
        },
        axisBorder: { color: '#334155' },
        axisTicks: { color: '#334155' },
      },
      yaxis: {
        labels: {
          style: { colors: '#94a3b8' },
        },
      },
      grid: {
        borderColor: '#1e293b',
        strokeDashArray: 4,
      },
      dataLabels: { enabled: false },
      tooltip: { theme: 'dark' },
    };
  }

  buildBarChart(): void {
    const severityData = this.stats!.errorsBySeverity;
    const labels = Object.keys(severityData);
    const values = Object.values(severityData) as number[];
    const colors = ['#10b981', '#f59e0b', '#f97316', '#ef4444'];

    this.barChartOptions = {
      series: [{ name: 'Count', data: values }],
      chart: {
        type: 'bar',
        height: 280,
        background: 'transparent',
        foreColor: '#94a3b8',
        toolbar: { show: false },
      },
      colors,
      plotOptions: {
        bar: {
          borderRadius: 6,
          distributed: true,
          columnWidth: '50%',
        },
      },
      xaxis: {
        categories: labels,
        labels: {
          style: { colors: '#94a3b8', fontSize: '11px' },
        },
        axisBorder: { color: '#334155' },
      },
      yaxis: {
        labels: { style: { colors: '#94a3b8' } },
      },
      grid: {
        borderColor: '#1e293b',
        strokeDashArray: 4,
      },
      dataLabels: { enabled: false },
      tooltip: { theme: 'dark' },
    };
  }

  navigateToErrors(projectId: string): void {
    this.router.navigate(['/errors', projectId]);
  }

  getResolutionColor(): 'primary' | 'success' | 'warning' | 'danger' | 'info' {
    const rate = this.stats?.resolutionRate ?? 0;
    if (rate >= 75) return 'success';
    if (rate >= 50) return 'warning';
    return 'danger';
  }

  hasTrendData(): boolean {
    return !!this.stats?.errorTrend?.length;
  }

  hasStatusData(): boolean {
    if (!this.stats?.errorsByStatus) return false;

    return Object.values(this.stats.errorsByStatus).some((v) => v > 0);
  }

  hasSeverityData(): boolean {
    if (!this.stats?.errorsBySeverity) return false;

    return Object.values(this.stats.errorsBySeverity).some((v) => v > 0);
  }

  formatDate(dateValue: any): Date | null {
    if (!dateValue) {
      return null;
    }

    // Already valid date/string
    if (typeof dateValue === 'string' || dateValue instanceof Date) {
      return new Date(dateValue);
    }

    // Backend array format:
    // [year, month, day, hour, minute, second, nano]
    if (Array.isArray(dateValue)) {
      const [year, month, day, hour, minute, second] = dateValue;

      return new Date(year, month - 1, day, hour || 0, minute || 0, second || 0);
    }

    // Comma separated string:
    // "2026,5,3,14,50,16,215293000"
    if (typeof dateValue === 'string' && dateValue.includes(',')) {
      const parts = dateValue.split(',').map(Number);

      return new Date(
        parts[0],
        parts[1] - 1,
        parts[2],
        parts[3] || 0,
        parts[4] || 0,
        parts[5] || 0,
      );
    }

    return null;
  }
}
