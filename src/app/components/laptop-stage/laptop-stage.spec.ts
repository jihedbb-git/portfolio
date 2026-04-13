import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LaptopStage } from './laptop-stage';

describe('LaptopStage', () => {
  let component: LaptopStage;
  let fixture: ComponentFixture<LaptopStage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LaptopStage]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LaptopStage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
