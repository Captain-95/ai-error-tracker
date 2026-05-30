import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from './auth.service';
import { ErrorEvent } from './error.service';

export interface TrendPoint {
  date: string;
  count: number;
}

export interface DashboardStats {
  totalErrors: number;
  newErrors: number;
  resolvedErrors: number;
  criticalErrors: number;
  resolutionRate: number;
  errorsByStatus: { [key: string]: number };
  errorsBySeverity: { [key: string]: number };
  errorTrend: TrendPoint[];
  topErrors: ErrorEvent[];
}

@Injectable({ providedIn: 'root' })
export class DashboardService {

  private baseUrl = `${environment.apiUrl}/api/dashboard`;

  constructor(private http: HttpClient) {}

  getStats(projectId: string): Observable<ApiResponse<DashboardStats>> {
    return this.http.get<ApiResponse<DashboardStats>>(
      `${this.baseUrl}/stats/${projectId}`
    );
  }
}