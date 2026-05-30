import { HttpClient } from '@angular/common/http';

import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';


export interface Notification {
  id: string;
  projectId: string;
  errorEventId: string;
  projectName: string;
  errorType: string;
  className: string;
  methodName: string;
  message: string;
  bookmarked: boolean;
  read: boolean;
  recipients: string[];
  sentAt: string;
}

import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class NotificationService {
  private baseUrl = `${environment.apiUrl}/api/notifications`;

  constructor(private http: HttpClient) {}

  getNotifications(bookmarked?: boolean): Observable<Notification[]> {
    let url = this.baseUrl;
    if (bookmarked === true) {
      url += '?bookmarked=true';
    } else if (bookmarked === false) {
      url += '?bookmarked=false';
    }
    return this.http.get<Notification[]>(url);
  }

  getUnreadCount(): Observable<number> {
    // If you have a count endpoint, otherwise filter client-side
    return this.http.get<number>(`${this.baseUrl}/count`);
  }

  markRead(id: string) {
    // PATCH for mark read
    return this.http.patch(`${this.baseUrl}/${id}/read`, {});
  }

  toggleBookmark(id: string) {
    // PATCH for toggle bookmark
    return this.http.patch(`${this.baseUrl}/${id}/bookmark`, {});
  }

  delete(id: string) {
    return this.http.delete(`${this.baseUrl}/${id}`);
  }

  deleteAll() {
    return this.http.delete(`${this.baseUrl}`);
  }
}
