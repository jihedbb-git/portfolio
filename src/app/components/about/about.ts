import { Component, AfterViewInit, ViewEncapsulation } from '@angular/core';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [],
  templateUrl: './about.html',
  styleUrl: './about.scss',
  encapsulation: ViewEncapsulation.None
})
export class AboutComponent implements AfterViewInit {

  ngAfterViewInit(): void {
    // نستخدم overlay كـ root لأن التمرير يحدث داخله
    const overlay = document.getElementById('overlay');

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('on');
        }
      });
    }, {
      threshold: 0.08,
      root: overlay
    });

    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
  }
}