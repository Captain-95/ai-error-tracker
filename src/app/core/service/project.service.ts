import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from './auth.service';
import { tap } from 'rxjs/operators';

export interface Project {
  id: string;
  name: string;
  description: string;
  sdkApiKey: string;
  active: boolean;
  createdAt: string;
  totalErrors: number;
  unresolvedErrors: number;
  recipients?: string[];
}

@Injectable({ providedIn: 'root' })
export class ProjectService {
  private baseUrl = `${environment.apiUrl}/api/projects`;
  private projectsCache: Project[] = [];

  constructor(private http: HttpClient) {}

  getProjects(forceRefresh = false): Observable<ApiResponse<Project[]>> {
    if (this.projectsCache.length > 0 && !forceRefresh) {
      return of({ data: this.projectsCache } as ApiResponse<Project[]>);
    }

    return this.http.get<ApiResponse<Project[]>>(this.baseUrl).pipe(
      tap((res) => {
        this.projectsCache = res.data || [];
      }),
    );
  }

  getProject(id: string): Observable<ApiResponse<Project>> {
    return this.http.get<ApiResponse<Project>>(`${this.baseUrl}/${id}`);
  }

  createProject(payload: { name: string; description: string }): Observable<ApiResponse<Project>> {
    return this.http.post<ApiResponse<Project>>(this.baseUrl, payload).pipe(
      tap((res) => {
        if (res?.data) {
          this.projectsCache.unshift(res.data);
        }
      }),
    );
  }

  deleteProject(id: string): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.baseUrl}/${id}`).pipe(
      tap(() => {
        this.projectsCache = this.projectsCache.filter((p) => p.id !== id);
      }),
    );
  }

  regenerateSdkKey(id: string): Observable<ApiResponse<Project>> {
    return this.http.post<ApiResponse<Project>>(`${this.baseUrl}/${id}/regenerate-key`, {});
  }

  clearProjectsCache(): void {
    this.projectsCache = [];
  }

  updateNotificationRecipients(
    projectId: string,
    emails: string[],
  ): Observable<ApiResponse<string[]>> {
    return this.http.put<ApiResponse<string[]>>(
      `${this.baseUrl}/${projectId}/notification-recipients`,
      {
        emails,
      },
    );
  }

  getNotificationRecipients(projectId: string): Observable<string[]> {
    return this.http.get<string[]>(
      `${this.baseUrl}/${projectId}/notification-recipients`,
    );
  }
}
