import {
  Component,
  AfterViewInit,
  OnDestroy,
  ElementRef,
  ViewChild,
  Renderer2,
  Inject,
  PLATFORM_ID
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { NavbarComponent }       from '../navbar/navbar';
import { HeroComponent }         from '../hero/hero';
import { AboutComponent }        from '../about/about';
import { SkillsComponent }       from '../skills/skills';
import { ProjectsComponent }     from '../projects/projects';
import { DesignComponent }       from '../design/design';
import { TestimonialsComponent } from '../testimonials/testimonials';
import { ContactComponent }      from '../contact/contact';
import { FooterComponent }       from '../footer/footer';

@Component({
  selector: 'app-laptop-stage',
  standalone: true,
  imports: [
    NavbarComponent, HeroComponent, AboutComponent,
    SkillsComponent, ProjectsComponent, DesignComponent,
    TestimonialsComponent, ContactComponent, FooterComponent
  ],
  templateUrl: './laptop-stage.html',
  styleUrls: ['./laptop-stage.scss']
})
export class LaptopStageComponent implements AfterViewInit, OnDestroy {

  @ViewChild('scene')      sceneEl!:    ElementRef<HTMLElement>;
  @ViewChild('lid')        lidEl!:      ElementRef<HTMLElement>;
  @ViewChild('overlay')    overlayEl!:  ElementRef<HTMLElement>;
  @ViewChild('sleepState') sleepEl!:    ElementRef<HTMLElement>;
  @ViewChild('miniState')  miniEl!:     ElementRef<HTMLElement>;
  @ViewChild('scrGlow')    glowEl!:     ElementRef<HTMLElement>;
  @ViewChild('pb')         pbEl!:       ElementRef<HTMLElement>;
  @ViewChild('hint')       hintEl!:     ElementRef<HTMLElement>;

  private isBrowser: boolean;
  private rafId: number | null = null;
  private wheelHandler!:  (e: WheelEvent) => void;
  private keyHandler!:    (e: KeyboardEvent) => void;

  private target  = 0;
  private current = 0;
  private MAX     = 1000;
  private isOpen  = false;
  private isClosing = false;
  
  // التحكم ببدء الفتح
  private canOpenLaptop = false;
  private readonly SECTIONS_BEFORE_HEIGHT = 1250; // section-one (700) + section-two (550)

  constructor(
    private r: Renderer2,
    @Inject(PLATFORM_ID) pid: Object
  ) {
    this.isBrowser = isPlatformBrowser(pid);
  }

  ngAfterViewInit(): void {
    if (!this.isBrowser) return;
    setTimeout(() => this.init(), 150);
    
    // مراقبة التمرير لتحديد متى يمكن فتح الـ Laptop
    window.addEventListener('scroll', () => this.updateLaptopAccess());
    this.updateLaptopAccess();
  }

  ngOnDestroy(): void {
    if (!this.isBrowser) return;
    window.removeEventListener('wheel',   this.wheelHandler);
    window.removeEventListener('keydown', this.keyHandler);
    window.removeEventListener('scroll',  this.updateLaptopAccess);
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    document.body.style.overflow = '';
    document.body.classList.remove('no-scroll');
  }

  // تحديث حالة السماح بفتح الـ Laptop
  private updateLaptopAccess = (): void => {
    if (!this.isBrowser) return;
    const scrollY = window.scrollY || window.pageYOffset;
    
    // السماح بفتح الـ Laptop فقط عند الوصول إلى قسمه
    this.canOpenLaptop = scrollY >= this.SECTIONS_BEFORE_HEIGHT - 50;
    
    // التحقق من إغلاق الـ Laptop عند العودة للأعلى
    this.checkCloseOnScrollUp();
  }

  // ========== دالة إغلاق تدريجي للـ Laptop ==========
  private closeLaptop(): void {
    if (!this.isOpen && !this.isClosing) return;
    
    console.log('Closing laptop gradually...');
    this.isClosing = true;
    
    // نجعل target يقل تدريجياً
    this.target = 0;
    
    // لا نغير isOpen هنا، بل نترك update() تتعامل مع الإغلاق
  }

  // ========== دالة التحقق من الإغلاق عند العودة للأعلى ==========
  private checkCloseOnScrollUp(): void {
    if (!this.isBrowser) return;
    
    const scrollY = window.scrollY || window.pageYOffset;
    
    // إذا كان الـ Laptop مفتوحاً والمستخدم تمرير للأعلى إلى ما قبل قسم الـ Laptop
    if ((this.isOpen || this.isClosing) && scrollY < this.SECTIONS_BEFORE_HEIGHT - 100) {
      if (this.target > 0) {
        this.target = 0;
        this.isClosing = true;
      }
    }
    
    // إذا كنا في وضع الإغلاق والمستخدم يمرر للأسفل مرة أخرى، نسمح بإعادة الفتح
    if (this.isClosing && scrollY >= this.SECTIONS_BEFORE_HEIGHT - 50 && this.target === 0) {
      this.isClosing = false;
    }
  }

  private clamp = (v: number, a: number, b: number) =>
    Math.min(b, Math.max(a, v));

  private easeOutCubic = (x: number): number => {
    return 1 - Math.pow(1 - x, 3);
  }

  private easeInOutCubic = (x: number): number => {
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  }

  private range = (v: number, i0: number, i1: number, o0: number, o1: number): number => {
    const t = this.clamp((v - i0) / (i1 - i0), 0, 1);
    return o0 + (o1 - o0) * t;
  }

  private s(el: ElementRef, p: string, v: string) {
    this.r.setStyle(el.nativeElement, p, v);
  }

  private update(progress: number): void {
    if (!this.lidEl || !this.sceneEl || !this.overlayEl) return;

    // ========== 1. فتح الغطاء (0% -> 65%) ==========
    const lidProgress = this.easeOutCubic(this.clamp(this.range(progress, 0, 0.65, 0, 1), 0, 1));
    const lidAngle = -170 + (170 * lidProgress);
    this.s(this.lidEl, 'transform', `rotateX(${lidAngle}deg)`);

    // ========== 2. إيقاظ الشاشة (6% -> 52%) ==========
    const wakeProgress = this.easeInOutCubic(this.clamp(this.range(progress, 0.06, 0.52, 0, 1), 0, 1));
    
    if (this.sleepEl) {
      this.s(this.sleepEl, 'opacity', (1 - wakeProgress).toString());
    }
    if (this.miniEl) {
      this.s(this.miniEl, 'opacity', wakeProgress.toString());
    }
    
    if (wakeProgress > 0.3 && this.glowEl) {
      this.r.addClass(this.glowEl.nativeElement, 'on');
    } else if (this.glowEl) {
      this.r.removeClass(this.glowEl.nativeElement, 'on');
    }

    // ========== 3. التكبير (35% -> 92%) ==========
    const zoomProgress = this.easeOutCubic(this.clamp(this.range(progress, 0.35, 0.92, 0, 1), 0, 1));
    const scale = 1 + (1.55 * zoomProgress);
    const fade = 1 - zoomProgress;

    if (zoomProgress >= 0.99) {
      this.s(this.sceneEl, 'transform', 'scale(0)');
      this.s(this.sceneEl, 'opacity', '0');
      this.s(this.sceneEl, 'visibility', 'hidden');
    } else {
      this.s(this.sceneEl, 'transform', `scale(${scale})`);
      this.s(this.sceneEl, 'opacity', fade.toString());
      this.s(this.sceneEl, 'visibility', 'visible');
    }

    // ========== 4. ظهور الـ overlay (72% -> 100%) ==========
    const overlayProgress = this.easeInOutCubic(this.clamp(this.range(progress, 0.72, 1, 0, 1), 0, 1));
    this.s(this.overlayEl, 'opacity', overlayProgress.toString());

    // ========== 5. التحكم في الـ hint ==========
    if (this.hintEl) {
      this.s(this.hintEl, 'opacity', progress < 0.06 ? '1' : '0');
    }

    // ========== 6. شريط التقدم ==========
    if (this.pbEl) {
      const showProgressBar = progress > 0.02 && progress < 0.98;
      this.s(this.pbEl, 'opacity', showProgressBar ? '1' : '0');
      this.s(this.pbEl, 'width', (progress * 100) + '%');
    }

    // ========== 7. فتح الـ overlay (تفعيل المحتوى) ==========
    if (overlayProgress >= 0.98 && !this.isOpen && progress > 0.95) {
      this.isOpen = true;
      this.isClosing = false;
      this.r.addClass(this.overlayEl.nativeElement, 'active');
      this.r.setStyle(this.overlayEl.nativeElement, 'pointer-events', 'auto');
      this.r.setStyle(this.overlayEl.nativeElement, 'overflow-y', 'auto');
      // لا نمنع تمرير body، نسمح بالتمرير الطبيعي
      // document.body.style.overflow = 'hidden'; // تم التعليق
        
    // ========== 8. إغلاق الـ overlay (عند الإغلاق التدريجي) ==========
    } else if (overlayProgress < 0.02 && (this.isOpen || this.isClosing)) {
      this.isOpen = false;
      this.isClosing = false;
      this.r.removeClass(this.overlayEl.nativeElement, 'active');
      this.r.setStyle(this.overlayEl.nativeElement, 'pointer-events', 'none');
      this.r.setStyle(this.overlayEl.nativeElement, 'overflow-y', 'hidden');
      if (this.overlayEl) {
        this.overlayEl.nativeElement.scrollTop = 0;
      }
      document.body.style.overflow = '';
      document.body.classList.remove('no-scroll');
    }
  }

  private init(): void {
    if (!this.lidEl || !this.sceneEl || !this.overlayEl) return;

    console.log('LaptopStage initializing...');

    // ========== الحالة الابتدائية ==========
    this.s(this.lidEl, 'transform', 'rotateX(-170deg)');
    this.s(this.lidEl, 'transform-origin', 'bottom center');
    
    if (this.miniEl) {
      this.s(this.miniEl, 'opacity', '0');
    }
    if (this.sleepEl) {
      this.s(this.sleepEl, 'opacity', '1');
    }
    if (this.glowEl) {
      this.r.removeClass(this.glowEl.nativeElement, 'on');
    }
    
    this.s(this.sceneEl, 'transform', 'scale(1)');
    this.s(this.sceneEl, 'opacity', '1');
    this.s(this.sceneEl, 'visibility', 'visible');
    this.s(this.overlayEl, 'opacity', '0');
    this.s(this.overlayEl, 'pointer-events', 'none');
    this.s(this.overlayEl, 'overflow-y', 'hidden');
    this.r.removeClass(this.overlayEl.nativeElement, 'active');

    // ========== حلقة الرسم المستمرة ==========
    const animate = () => {
      if (!this.isBrowser) return;
      
      const diff = this.target - this.current;
      this.current += diff * 0.09;
      
      if (Math.abs(diff) < 0.01) {
        this.current = this.target;
      }
      
      const progress = this.current / this.MAX;
      this.update(progress);
      
      this.rafId = requestAnimationFrame(animate);
    };
    
    this.rafId = requestAnimationFrame(animate);

    // ========== معالج التمرير بالعجلة ==========
    this.wheelHandler = (e: WheelEvent) => {
      // إذا كان الـ overlay مفتوحاً، نسمح بالتمرير العادي داخل المحتوى
      if (this.isOpen) {
        return;
      }
      
      // إذا لم يصل المستخدم إلى قسم الـ Laptop بعد، نسمح بالتمرير العادي
      if (!this.canOpenLaptop) {
        return;
      }
      
      // منع التمرير الافتراضي والتحكم في فتح/إغلاق الـ Laptop
      e.preventDefault();
      
      const newTarget = this.target + e.deltaY * 0.92;
      
      // إذا مرر للأعلى وتجاوز الصفر → ارجع للأقسام السابقة
      if (newTarget <= 0) {
        this.target = 0;
        window.scrollTo({ top: this.SECTIONS_BEFORE_HEIGHT - 60, behavior: 'instant' });
      } else {
        this.target = this.clamp(newTarget, 0, this.MAX);
      }
      
      if (this.target > 0 && this.isClosing) {
        this.isClosing = false;
      }
    };

    // ========== معالج لوحة المفاتيح ==========
    this.keyHandler = (e: KeyboardEvent) => {
      if (this.isOpen) return;
      if (!this.canOpenLaptop) return;
      
      const keyMap: Record<string, number> = {
        ArrowDown: 80,
        ArrowUp: -80,
        Space: 200,
        PageDown: 200,
        PageUp: -200
      };
      
      const step = keyMap[e.code];
      if (step) {
        e.preventDefault();
        this.target = this.clamp(this.target + step, 0, this.MAX);
      }
    };

    // ========== معالج التمرير داخل الـ overlay ==========
    const overlayScrollHandler = () => {
      if (!this.overlayEl || !this.isOpen) return;
      // لا شيء هنا — الإغلاق يتم عبر overlayWheelHandler
    };

    // ========== wheel على الـ overlay: إغلاق عند التمرير للأعلى من القمة ==========
    const overlayWheelHandler = (e: WheelEvent) => {
      if (!this.isOpen || !this.overlayEl) return;

      const scrollTop = this.overlayEl.nativeElement.scrollTop;

      // المستخدم في أعلى الـ overlay ويمرر للأعلى
      if (scrollTop <= 0 && e.deltaY < 0) {
        e.preventDefault();
        e.stopPropagation();

        // أغلق الـ overlay
        this.isOpen = false;
        this.isClosing = true;
        this.target = 0;
        this.r.removeClass(this.overlayEl.nativeElement, 'active');
        this.r.setStyle(this.overlayEl.nativeElement, 'pointer-events', 'none');
        this.r.setStyle(this.overlayEl.nativeElement, 'overflow-y', 'hidden');
        this.overlayEl.nativeElement.scrollTop = 0;

        // ارجع للأقسام السابقة مثل res.html
        window.scrollTo({ top: this.SECTIONS_BEFORE_HEIGHT - 60, behavior: 'instant' });
      }
    };
    
    this.overlayEl.nativeElement.addEventListener('scroll', overlayScrollHandler);
    this.overlayEl.nativeElement.addEventListener('wheel', overlayWheelHandler, { passive: false });
    
    window.addEventListener('wheel', this.wheelHandler, { passive: false });
    window.addEventListener('keydown', this.keyHandler);

    // تنظيف المستمعات عند تدمير المكون
    const originalDestroy = this.ngOnDestroy.bind(this);
    this.ngOnDestroy = () => {
      window.removeEventListener('wheel',   this.wheelHandler);
      window.removeEventListener('keydown', this.keyHandler);
      this.overlayEl?.nativeElement.removeEventListener('scroll', overlayScrollHandler);
      this.overlayEl?.nativeElement.removeEventListener('wheel',  overlayWheelHandler);
      originalDestroy();
    };
  }
}