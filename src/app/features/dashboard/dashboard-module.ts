import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { NgApexchartsModule } from 'ng-apexcharts';

import { DashboardComponent } from './dashboard-component/dashboard-component';

const routes: Routes = [
  { path: '', component: DashboardComponent }
];

@NgModule({
  declarations: [DashboardComponent],
  imports: [
    SharedModule,
    NgApexchartsModule,
    RouterModule.forChild(routes),
  ],
})
export class DashboardModule {}