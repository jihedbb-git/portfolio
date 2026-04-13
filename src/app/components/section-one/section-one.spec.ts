import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SectionOne } from './section-one';

describe('SectionOne', () => {
  let component: SectionOne;
  let fixture: ComponentFixture<SectionOne>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SectionOne]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SectionOne);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
