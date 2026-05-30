import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSelectModule } from '@angular/material/select';
import { MatTabsModule } from '@angular/material/tabs';
import { MatFormFieldModule } from '@angular/material/form-field';


import { NotificationsRoutingModule } from './notifications-routing-module';
import { MatSnackBarModule } from '@angular/material/snack-bar';


import { NotificationsComponent } from './notifications-component/notifications-component';

@NgModule({
  declarations: [
    NotificationsComponent
  ],
  imports: [

    CommonModule,
    FormsModule,
    NotificationsRoutingModule,
    MatButtonModule,
    MatIconModule,
    MatCheckboxModule,
    MatPaginatorModule,
    MatButtonToggleModule,
    MatTooltipModule,
    MatSelectModule,
    MatTabsModule,
    MatFormFieldModule,
    MatSnackBarModule

  ]
})
export class NotificationsModule {}