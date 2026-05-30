import { Component, AfterViewInit, OnDestroy, ElementRef, ViewChild, Renderer2, Inject, PLATFORM_ID, ViewEncapsulation } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

@Component({
  selector: 'app-hero',
  standalone: true,
  imports: [],
  templateUrl: './hero.html',
  styleUrls: ['./hero.scss'],
  encapsulation: ViewEncapsulation.None
})
export class HeroComponent implements AfterViewInit, OnDestroy {
  
  @ViewChild('terminalBody') terminalBody!: ElementRef<HTMLDivElement>;
  @ViewChild('hiBubble') hiBubble!: ElementRef<HTMLDivElement>;
  
  private isBrowser: boolean;
  private lines = [
    { type: 'cmd', p: 'jihed@dev:~$', t: 'whoami' },
    { type: 'out', cls: 'accent',  t: 'jihed — full-stack dev & ui/ux designer' },
    { type: 'cmd', p: 'jihed@dev:~$', t: 'ls -la projects/' },
    { type: 'out', cls: '',        t: 'drwxr-xr-x  traffic-system/  gallery-app/  gabes-tatanafes/  design/' },
    { type: 'cmd', p: 'jihed@dev:~$', t: 'cat README.md | grep "passion"' },
    { type: 'out', cls: 'warn',    t: '> passion: tools that matter, clean UI, pixel-perfect code.' },
    { type: 'cmd', p: 'jihed@dev:~$', t: 'git log --oneline -4' },
    { type: 'out', cls: '',        t: 'a3f1c2b  feat: add Gabès Tatanafes app' },
    { type: 'out', cls: '',        t: '9d02e1a  fix: gallery telegram api endpoint' },
    { type: 'out', cls: '',        t: '4bc78d0  feat: traffic system php backend' },
    { type: 'out', cls: '',        t: '1e9a33c  init: portfolio v2' },
    { type: 'cmd', p: 'jihed@dev:~$', t: 'npm run build' },
    { type: 'out', cls: 'warn',    t: '▶ Compiling 42 modules…' },
    { type: 'out', cls: 'success', t: '✓ Build complete — 1.18s' },
    { type: 'cmd', p: 'jihed@dev:~$', t: 'echo "ready to show the world"' },
    { type: 'out', cls: 'success', t: '> ready to show the world' },
  ];

  private currentLineIndex = 0;
  private currentCharIndex = 0;
  private currentCmdSpan: HTMLElement | null = null;
  private currentCursor: HTMLElement | null = null;
  private timeouts: ReturnType<typeof setTimeout>[] = [];
  private isTyping = false;

  constructor(
    private renderer: Renderer2,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    this.isBrowser = isPlatformBrowser(this.platformId);
  }

  ngAfterViewInit(): void {
    if (!this.isBrowser) return;
    
    // بدء الـ terminal بعد 400ms مثل التصميم الأصلي
    this.schedule(() => this.startTerminal(), 400);
  }

  ngOnDestroy(): void {
    // إلغاء جميع الـ timeouts عند تدمير المكون
    this.timeouts.forEach(id => clearTimeout(id));
  }

  private schedule(fn: () => void, delay: number): void {
    const timeout = setTimeout(fn, delay);
    this.timeouts.push(timeout);
  }

  private createCursor(): HTMLElement {
    const cursor = document.createElement('span');
    cursor.className = 't-cursor';
    return cursor;
  }

  private scrollTerminalToBottom(): void {
    if (this.terminalBody) {
      this.terminalBody.nativeElement.scrollTop = this.terminalBody.nativeElement.scrollHeight;
    }
  }

  private typeCharacter(text: string): void {
    if (!this.currentCmdSpan || !this.isTyping) return;

    // تحديث النص المعروض
    this.currentCmdSpan.textContent = text.slice(0, this.currentCharIndex);
    
    // إدارة الكيرسور
    if (this.currentCursor) {
      this.currentCursor.remove();
    }
    
    this.currentCursor = this.createCursor();
    this.currentCmdSpan.appendChild(this.currentCursor);
    this.scrollTerminalToBottom();

    if (this.currentCharIndex < text.length) {
      this.currentCharIndex++;
      // سرعة الكتابة: 40-95ms مثل التصميم الأصلي
      const delay = 40 + Math.random() * 55;
      this.schedule(() => this.typeCharacter(text), delay);
    } else {
      // انتهت كتابة الأمر
      this.isTyping = false;
      if (this.currentCursor) {
        this.currentCursor.remove();
      }
      this.currentLineIndex++;
      // تأخير 500ms قبل الانتقال للسطر التالي
      this.schedule(() => this.nextLine(), 500);
    }
  }

  private nextLine(): void {
    if (!this.terminalBody || !this.isBrowser) return;

    // التحقق من انتهاء جميع الأسطر
    if (this.currentLineIndex >= this.lines.length) {
      this.showHiBubble();
      return;
    }

    const step = this.lines[this.currentLineIndex];
    const row = document.createElement('div');
    row.className = 't-line';

    if (step.type === 'cmd') {
      // إنشاء سطر أمر جديد مع الـ prompt
      const promptSpan = document.createElement('span');
      promptSpan.className = 't-prompt';
      promptSpan.textContent = step.p + ' ';
      
      this.currentCmdSpan = document.createElement('span');
      this.currentCmdSpan.className = 't-cmd';
      
      row.appendChild(promptSpan);
      row.appendChild(this.currentCmdSpan);
      this.renderer.appendChild(this.terminalBody.nativeElement, row);
      
      // إضافة الكيرسور المؤقت
      this.currentCursor = this.createCursor();
      this.currentCmdSpan.appendChild(this.currentCursor);
      this.scrollTerminalToBottom();
      
      // بدء الكتابة
      this.currentCharIndex = 0;
      this.isTyping = true;
      this.typeCharacter(step.t);
      
    } else {
      // سطر إخراج (output)
      const outputSpan = document.createElement('span');
      outputSpan.className = `t-out ${step.cls || ''}`;
      outputSpan.textContent = step.t;
      
      row.appendChild(outputSpan);
      this.renderer.appendChild(this.terminalBody.nativeElement, row);
      this.scrollTerminalToBottom();
      
      this.currentLineIndex++;
      // تأخير 140ms قبل السطر التالي مثل التصميم الأصلي
      this.schedule(() => this.nextLine(), 140);
    }
  }

  private showHiBubble(): void {
    if (!this.hiBubble || !this.isBrowser) return;
    
    this.schedule(() => {
      // إظهار الـ hi-bubble
      this.renderer.addClass(this.hiBubble.nativeElement, 'show');
      
      // إعادة تشغيل wave animation
      const wave = this.hiBubble.nativeElement.querySelector('.hi-wave') as HTMLElement;
      if (wave) {
        wave.style.animation = 'none';
        // إجبار إعادة الحساب (reflow)
        void wave.offsetHeight;
        wave.style.animation = 'waveHand 1.4s ease-in-out 1';
      }
    }, 300);
  }

  private startTerminal(): void {
    if (!this.isBrowser) return;
    this.currentLineIndex = 0;
    this.nextLine();
  }

  // إعادة تشغيل الـ terminal إذا لزم الأمر (مثلاً عند تغيير اللغة)
  public restartTerminal(): void {
    if (!this.isBrowser || !this.terminalBody) return;
    
    // تنظيف الـ terminal الحالي
    while (this.terminalBody.nativeElement.firstChild) {
      this.terminalBody.nativeElement.removeChild(this.terminalBody.nativeElement.firstChild);
    }
    
    // إعادة تعيين المتغيرات
    this.timeouts.forEach(id => clearTimeout(id));
    this.timeouts = [];
    this.currentLineIndex = 0;
    this.currentCharIndex = 0;
    this.isTyping = false;
    this.currentCmdSpan = null;
    if (this.currentCursor) {
      this.currentCursor.remove();
      this.currentCursor = null;
    }
    
    // إخفاء الـ hi-bubble مؤقتاً
    if (this.hiBubble) {
      this.renderer.removeClass(this.hiBubble.nativeElement, 'show');
    }
    
    // بدء من جديد
    this.schedule(() => this.startTerminal(), 400);
  }
}