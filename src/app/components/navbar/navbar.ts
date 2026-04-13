import { Component, OnInit, HostListener, ElementRef, ViewChild, Renderer2, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [],
  templateUrl: './navbar.html',
  styleUrls: ['./navbar.scss']
})
export class NavbarComponent implements OnInit {
  
  @ViewChild('nav') navElement!: ElementRef<HTMLElement>;
  private isBrowser: boolean;
  private overlay: HTMLElement | null = null;

  constructor(
    private renderer: Renderer2,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    this.isBrowser = isPlatformBrowser(this.platformId);
  }

  @HostListener('window:resize', [])
  onResize(): void {
    this.updateActiveLink();
  }

  ngOnInit(): void {
    if (!this.isBrowser) return;

    setTimeout(() => {
      // الـ navbar داخل overlay — نستمع لتمرير overlay وليس window
      this.overlay = document.getElementById('overlay');

      if (this.overlay) {
        this.overlay.addEventListener('scroll', () => {
          const scrollTop = this.overlay!.scrollTop;

          // stuck class
          if (this.navElement) {
            if (scrollTop > 38) {
              this.renderer.addClass(this.navElement.nativeElement, 'stuck');
            } else {
              this.renderer.removeClass(this.navElement.nativeElement, 'stuck');
            }
          }

          this.updateActiveLink();
        });
      }

      this.updateActiveLink();
    }, 200);
  }

  private updateActiveLink(): void {
    if (!this.isBrowser) return;

    const scrollContainer = this.overlay;
    const scrollTop = scrollContainer ? scrollContainer.scrollTop : 0;
    const offset = 80;

    const sections = ['hero', 'about', 'skills', 'projects', 'design', 'testimonials', 'contact'];

    let activeSection = sections[0];

    for (const id of sections) {
      const el = document.getElementById(id);
      if (!el) continue;
      // offsetTop بالنسبة للـ overlay container
      if (el.offsetTop - offset <= scrollTop) {
        activeSection = id;
      }
    }

    this.setActiveLink(activeSection);
  }

  private setActiveLink(sectionId: string): void {
    const links = document.querySelectorAll('.nav-links a');
    links.forEach(link => {
      const href = link.getAttribute('href');
      if (href === `#${sectionId}`) {
        this.renderer.addClass(link, 'active');
      } else {
        this.renderer.removeClass(link, 'active');
      }
    });
  }

  smoothScroll(event: Event, targetId: string): void {
    event.preventDefault();
    if (!this.isBrowser) return;

    const target = document.getElementById(targetId);
    if (target && this.overlay) {
      const offsetTop = target.offsetTop - 60;
      this.overlay.scrollTo({ top: offsetTop, behavior: 'smooth' });
      history.pushState(null, '', `#${targetId}`);
      setTimeout(() => this.updateActiveLink(), 500);
    }
  }
}