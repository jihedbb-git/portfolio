// testimonials.ts
import { Component, AfterViewInit, Inject, PLATFORM_ID } from '@angular/core';
import { NgFor, CommonModule } from '@angular/common';
import { isPlatformBrowser } from '@angular/common';

@Component({
  selector: 'app-testimonials',
  standalone: true,
  imports: [CommonModule, NgFor],
  templateUrl: './testimonials.html',
  styleUrls: ['./testimonials.scss']  // تغيير من styleUrl إلى styleUrls
})
export class TestimonialsComponent implements AfterViewInit {

  testimonials = [
    {
      text: 'Jihed has a rare eye for design combined with strong technical execution. The work he delivered was clean, modern, and precise.',
      name: 'Ahmed K.',
      role: 'ISIMG Classmate'
    },
    {
      text: 'His ability to handle both frontend development and UI/UX design simultaneously is impressive — especially at this stage of his studies.',
      name: 'Prof. M. Salah',
      role: 'University Professor'
    },
    {
      text: 'The Gabès Tatanafes project showed real passion and care. Jihed brought both technical skill and genuine purpose to the work.',
      name: 'Sana R.',
      role: 'Project Collaborator'
    }
  ];

  constructor(@Inject(PLATFORM_ID) private platformId: Object) {}

  ngAfterViewInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      setTimeout(() => {
        const observer = new IntersectionObserver((entries) => {
          entries.forEach(entry => {
            if (entry.isIntersecting) {
              entry.target.classList.add('on');
              // يمكنك إلغاء المراقبة بعد الظهور لتحسين الأداء
              // observer.unobserve(entry.target);
            }
          });
        }, { threshold: 0.15, root: null });

        const testimonialsSection = document.getElementById('testimonials');
        if (testimonialsSection) {
          const revealElements = testimonialsSection.querySelectorAll('.reveal');
          revealElements.forEach(el => observer.observe(el));
        }
      }, 100);
    }
  }
}