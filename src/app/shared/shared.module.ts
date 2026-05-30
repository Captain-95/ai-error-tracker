import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';

// Angular Material
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';
import { MatSortModule } from '@angular/material/sort';
import { MatChipsModule } from '@angular/material/chips';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialogModule } from '@angular/material/dialog';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';
import { MatBadgeModule } from '@angular/material/badge';
import { MatRippleModule } from '@angular/material/core';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatTabsModule } from '@angular/material/tabs';


// Shared components
import { PaginationComponent } from './components/pagination.component/pagination.component';
import { StatCardComponent } from './components/stat-card/stat-card'
import { BadgeComponent } from './components/badge/badge';
import { EmptyStateComponent } from './components/empty-state/empty-state';
import { ConfirmDialogComponent } from './components/confirm-dialog/confirm-dialog';
import { NotificationRecipientsDialogComponent } from './components/notification-recipients-dialog.component/notification-recipients-dialog.component';

const MATERIAL_MODULES = [
  MatIconModule,
  MatButtonModule,
  MatTableModule,
  MatSortModule,
  MatChipsModule,
  MatTooltipModule,
  MatDialogModule,
  MatSelectModule,
  MatFormFieldModule,
  MatInputModule,
  MatMenuModule,
  MatProgressSpinnerModule,
  MatProgressBarModule,
  MatCardModule,
  MatDividerModule,
  MatBadgeModule,
  MatRippleModule,
  MatSnackBarModule,
  MatExpansionModule,
  MatTabsModule,
];

const SHARED_COMPONENTS = [
  PaginationComponent,
  StatCardComponent,
  BadgeComponent,
  EmptyStateComponent,
  ConfirmDialogComponent,
  NotificationRecipientsDialogComponent
];

@NgModule({
  declarations: [...SHARED_COMPONENTS],
  imports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule,
    FormsModule,
    ...MATERIAL_MODULES,
  ],
  exports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule,
    FormsModule,
    ...MATERIAL_MODULES,
    ...SHARED_COMPONENTS,
  ],
})
export class SharedModule {}