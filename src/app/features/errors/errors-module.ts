import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';

import { ErrorsComponent } from './errors-component/errors-component';
import { ErrorDetailComponent } from './error-detail-component/error-detail-component';

const routes: Routes = [
  { path: '',    component: ErrorsComponent },
  { path: ':id', component: ErrorDetailComponent },
];

@NgModule({
  declarations: [
    ErrorsComponent,
    ErrorDetailComponent,
  ],
  imports: [
    SharedModule,
    RouterModule.forChild(routes),
  ],
})
export class ErrorsModule {}