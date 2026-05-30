import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProjectsComponents } from './projects-components';

describe('ProjectsComponents', () => {
  let component: ProjectsComponents;
  let fixture: ComponentFixture<ProjectsComponents>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProjectsComponents],
    }).compileComponents();

    fixture = TestBed.createComponent(ProjectsComponents);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
