import { Component } from '@angular/core';
import { SectionOneComponent }  from './components/section-one/section-one';
import { SectionTwoComponent }  from './components/section-two/section-two';
import { LaptopStageComponent } from './components/laptop-stage/laptop-stage';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    SectionOneComponent,
    SectionTwoComponent,
    LaptopStageComponent
  ],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {}