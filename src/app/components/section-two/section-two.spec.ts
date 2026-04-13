import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SectionTwo } from './section-two';

describe('SectionTwo', () => {
  let component: SectionTwo;
  let fixture: ComponentFixture<SectionTwo>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SectionTwo]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SectionTwo);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
