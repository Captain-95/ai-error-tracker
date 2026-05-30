import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule } from '@angular/material/dialog';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';

import { ProjectsComponent } from './projects-components/projects-components';
import { CreateProjectDialogComponent } from './create-project-dialog-component/create-project-dialog-component';
import { IntegrationGuideDialogComponent } from './integration-guide-dialog.component/integration-guide-dialog.component';

const routes: Routes = [
  { path: '', component: ProjectsComponent }
];

@NgModule({
  declarations: [
    ProjectsComponent,
    CreateProjectDialogComponent,
    IntegrationGuideDialogComponent
  ],
  imports: [
    SharedModule,
    RouterModule.forChild(routes),
    MatIconModule,
    MatButtonModule,
    MatDialogModule,
    MatSnackBarModule,
    MatTooltipModule
  ],
})
export class ProjectsModule {}