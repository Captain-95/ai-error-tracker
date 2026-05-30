import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { AuthService } from '../../core/service/auth.service';
import { ProjectService, Project } from '../../core/service/project.service';
import { Observable } from 'rxjs';

interface NavItem {
  label: string;
  icon: string;
  route: string;
  badge?: number;
}

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.html',
  styleUrls: ['./sidebar.scss'],
  standalone: false,
})
export class SidebarComponent implements OnInit {
  @Output() toggleSidenav = new EventEmitter<void>();

  projects: Project[] = [];
  currentRoute = '';
  currentUser$!: Observable<any>;

  mainNavItems: NavItem[] = [
    { label: 'Dashboard', icon: 'dashboard', route: '/dashboard' },
    { label: 'Projects', icon: 'folder', route: '/projects' },
  ];

  constructor(
    private authService: AuthService,
    private projectService: ProjectService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.currentUser$ = this.authService.currentUser$;
    this.currentRoute = this.router.url;

    this.router.events.pipe(filter((e) => e instanceof NavigationEnd)).subscribe((e: any) => {
      this.currentRoute = e.url;
    });

    this.loadProjects();
  }

  loadProjects(): void {
    this.projectService.getProjects().subscribe({
      next: (res) => {
        if (res?.data) {
          this.projects = res.data;
        }
      },
      error: (err) => {
        console.error('Failed to load projects', err);
      },
    });
  }

  isActive(route: string): boolean {
    return this.currentRoute.startsWith(route);
  }

  navigateToErrors(projectId: string): void {
    this.router.navigate(['/errors', projectId]);
  }

  logout(): void {
    this.authService.logout();
  }
}
