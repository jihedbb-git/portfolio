// design.ts
import { Component, AfterViewInit, OnInit, Inject, PLATFORM_ID } from '@angular/core';
import { NgFor, NgIf, CommonModule } from '@angular/common';
import { isPlatformBrowser } from '@angular/common';

@Component({
  selector: 'app-design',
  standalone: true,
  imports: [CommonModule, NgFor, NgIf],
  templateUrl: './design.html',  // ✅ صحيح (الملف موجود)
  styleUrls: ['./design.scss']   // ✅ صحيح (الملف موجود)
})
export class DesignComponent implements OnInit, AfterViewInit {

  images = [
    { src: 'assets/photo/photo.jpg', alt: 'Project 1' },
    { src: 'assets/photo/photo.jpg', alt: 'Project 2' },
    { src: 'assets/photo/photo.jpg', alt: 'Project 3' },
    { src: 'assets/photo/photo.jpg', alt: 'Project 4' },
    { src: 'assets/photo/photo.jpg', alt: 'Project 5' },
    { src: 'assets/photo/photo.jpg', alt: 'Project 6' },
    { src: 'assets/photo/photo.jpg', alt: 'Project 7' },
    { src: 'assets/photo/photo.jpg', alt: 'Project 8' },
  ];

  constructor(@Inject(PLATFORM_ID) private platformId: Object) {}

  ngOnInit(): void {
    this.images = [...this.images, ...this.images];
  }

  ngAfterViewInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      setTimeout(() => {
        const observer = new IntersectionObserver((entries) => {
          entries.forEach(entry => {
            if (entry.isIntersecting) {
              entry.target.classList.add('on');
            }
          });
        }, { threshold: 0.15 });

        const designSection = document.getElementById('design');
        if (designSection) {
          designSection.querySelectorAll('.reveal').forEach(el => observer.observe(el));
        }
      }, 100);
    }
  }
}