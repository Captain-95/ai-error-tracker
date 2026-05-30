import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { ApiResponse } from './auth.service';
import { convertDateArrayToString } from '../utils/date-transformer';

export interface AiSuggestion {
  id: string;
  explanation: string;
  rootCause: string;
  solution: string;
  codeExample: string | null;
  aiProvider: string;
  aiModel: string;
  createdAt: string;
}

export interface ErrorEvent {
  id: string;
  projectId: string;
  projectName: string;
  errorType: string;
  message: string;
  stackTrace: string;
  className: string | null;
  methodName: string | null;
  lineNumber: number | null;
  environment: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  status: 'NEW' | 'ACKNOWLEDGED' | 'IN_PROGRESS' | 'RESOLVED' | 'IGNORED';
  occurrenceCount: number;
  firstSeen: string;
  lastSeen: string;
  resolvedAt: string | null;
  resolvedBy: string | null;
  aiAnalyzed: boolean;
  aiSuggestion: AiSuggestion;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
}

@Injectable({ providedIn: 'root' })
export class ErrorService {

  private baseUrl = `${environment.apiUrl}/api/errors`;

  constructor(private http: HttpClient) {}

  /**
   * Transforms date arrays in the API response to ISO strings
   */
  private transformErrorDates(error: any): ErrorEvent {
    return {
      ...error,
      firstSeen: convertDateArrayToString(error.firstSeen) || error.firstSeen,
      lastSeen: convertDateArrayToString(error.lastSeen) || error.lastSeen,
      resolvedAt: error.resolvedAt ? convertDateArrayToString(error.resolvedAt) : null,
      aiSuggestion: error.aiSuggestion ? {
        ...error.aiSuggestion,
        createdAt: convertDateArrayToString(error.aiSuggestion.createdAt) || error.aiSuggestion.createdAt
      } : error.aiSuggestion
    };
  }

  getErrors(
    projectId: string,
    page = 0,
    size = 20,
    sortBy = 'firstSeen',
    direction = 'DESC'
  ): Observable<ApiResponse<PageResponse<ErrorEvent>>> {
    const params = new HttpParams()
      .set('page', page)
      .set('size', size)
      .set('sortBy', sortBy)
      .set('direction', direction);

    return this.http.get<ApiResponse<PageResponse<ErrorEvent>>>(
      `${this.baseUrl}/project/${projectId}`, { params }
    ).pipe(
      map(response => ({
        ...response,
        data: {
          ...response.data,
          content: response.data.content.map((error: any) => this.transformErrorDates(error))
        }
      }))
    );
  }

  getError(id: string): Observable<ApiResponse<ErrorEvent>> {
    return this.http.get<ApiResponse<ErrorEvent>>(`${this.baseUrl}/${id}`).pipe(
      map(response => ({
        ...response,
        data: this.transformErrorDates(response.data)
      }))
    );
  }

  updateStatus(
    id: string,
    status: string
  ): Observable<ApiResponse<ErrorEvent>> {
    return this.http.patch<ApiResponse<ErrorEvent>>(
      `${this.baseUrl}/${id}/status?status=${status}`, {}
    ).pipe(
      map(response => ({
        ...response,
        data: this.transformErrorDates(response.data)
      }))
    );
  }

  retryAiAnalysis(id: string): Observable<ApiResponse<void>> {
    return this.http.post<ApiResponse<void>>(
      `${this.baseUrl}/${id}/retry-ai`, {}
    );
  }
}