import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ErrorDetailComponent } from './error-detail-component';

describe('ErrorDetailComponent', () => {
  let component: ErrorDetailComponent;
  let fixture: ComponentFixture<ErrorDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ErrorDetailComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ErrorDetailComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
