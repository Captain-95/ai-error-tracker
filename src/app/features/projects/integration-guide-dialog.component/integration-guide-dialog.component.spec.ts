import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IntegrationGuideDialogComponent } from './integration-guide-dialog.component';

describe('IntegrationGuideDialogComponent', () => {
  let component: IntegrationGuideDialogComponent;
  let fixture: ComponentFixture<IntegrationGuideDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IntegrationGuideDialogComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(IntegrationGuideDialogComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
