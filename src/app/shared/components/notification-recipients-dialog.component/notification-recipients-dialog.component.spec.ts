import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NotificationRecipientsDialogComponent } from './notification-recipients-dialog.component';

describe('NotificationRecipientsDialogComponent', () => {
  let component: NotificationRecipientsDialogComponent;
  let fixture: ComponentFixture<NotificationRecipientsDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NotificationRecipientsDialogComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(NotificationRecipientsDialogComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
