import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-badge',
  templateUrl: './badge.html',
  styleUrls: ['./badge.scss'],
  standalone: false
})
export class BadgeComponent {

  // The text to show
  @Input() label = '';

  // 'severity' mode: LOW | MEDIUM | HIGH | CRITICAL
  // 'status' mode:   NEW | ACKNOWLEDGED | IN_PROGRESS | RESOLVED | IGNORED
  // 'custom' mode:   use color input directly
  @Input() type: 'severity' | 'status' | 'custom' = 'custom';

  // For custom type
  @Input() color: 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'muted' = 'primary';

  // Optional dot indicator
  @Input() showDot = true;

  getClass(): string {
    if (this.type === 'severity') {
      return `severity-${this.label.toLowerCase()}`;
    }
    if (this.type === 'status') {
      return `status-${this.label.toLowerCase().replace('_', '-')}`;
    }
    return `custom-${this.color}`;
  }

  getIcon(): string {
    if (this.type === 'severity') {
      const icons: Record<string, string> = {
        LOW:      'arrow_downward',
        MEDIUM:   'remove',
        HIGH:     'arrow_upward',
        CRITICAL: 'priority_high'
      };
      return icons[this.label] || '';
    }
    if (this.type === 'status') {
      const icons: Record<string, string> = {
        NEW:          'fiber_new',
        ACKNOWLEDGED: 'visibility',
        IN_PROGRESS:  'autorenew',
        RESOLVED:     'check_circle',
        IGNORED:      'do_not_disturb'
      };
      return icons[this.label] || '';
    }
    return '';
  }
}