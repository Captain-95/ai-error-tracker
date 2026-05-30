import { Component, Input, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'app-stat-card',
  templateUrl: './stat-card.html',
  styleUrls: ['./stat-card.scss'],
  standalone: false,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class StatCardComponent {

  // Required
  @Input() title = '';
  @Input() value: number | string = 0;
  @Input() icon = 'analytics';

  // Optional
  @Input() subtitle = '';
  @Input() color: 'primary' | 'success' | 'warning' | 'danger' | 'info' = 'primary';
  @Input() trend: number | null = null;   // positive = up, negative = down
  @Input() loading = false;
}