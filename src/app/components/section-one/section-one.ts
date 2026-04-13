import {
  Component,
  AfterViewInit,
  ViewChild,
  ElementRef,
  OnDestroy,
  Inject,
  PLATFORM_ID,
  HostListener
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

@Component({
  selector: 'app-section-one',
  standalone: true,
  imports: [],
  templateUrl: './section-one.html',
  styleUrls: ['./section-one.scss']
})
export class SectionOneComponent implements AfterViewInit, OnDestroy {
  
  @ViewChild('backImg') backImgRef!: ElementRef<HTMLImageElement>;
  @ViewChild('revealCanvas') revealCanvasRef!: ElementRef<HTMLCanvasElement>;
  
  private isBrowser: boolean;
  private animationIds: number[] = [];
  private bgLinesAnimationId: number | null = null;
  private lightBeamAnimationId: number | null = null;
  private revealAnimationId: number | null = null;
  
  // للتحقق من تحميل الصور
  private imagesLoaded = {
    back: false,
    front: false
  };
  
  constructor(@Inject(PLATFORM_ID) private platformId: Object) {
    this.isBrowser = isPlatformBrowser(this.platformId);
  }
  
  ngAfterViewInit(): void {
    if (!this.isBrowser) return;
    
    // تأخير صغير للتأكد من تحميل DOM بالكامل
    setTimeout(() => {
      this.initBgLines();
      this.initLightBeam();
      this.initReveal();
    }, 100);
  }
  
  ngOnDestroy(): void {
    if (!this.isBrowser) return;
    
    // إلغاء جميع حلقات الرسم
    if (this.bgLinesAnimationId !== null) {
      cancelAnimationFrame(this.bgLinesAnimationId);
    }
    if (this.lightBeamAnimationId !== null) {
      cancelAnimationFrame(this.lightBeamAnimationId);
    }
    if (this.revealAnimationId !== null) {
      cancelAnimationFrame(this.revealAnimationId);
    }
    this.animationIds.forEach(id => cancelAnimationFrame(id));
  }
  
  @HostListener('window:resize')
  onResize(): void {
    if (!this.isBrowser) return;
    // إعادة تشغيل التأثيرات عند تغيير الحجم
    setTimeout(() => {
      this.initBgLines();
      this.initLightBeam();
    }, 100);
  }
  
  // ─── 1. Background animated wavy lines (mouse-repelling) ────────
  private initBgLines(): void {
    const canvas = document.getElementById('s1cv') as HTMLCanvasElement;
    const section = document.getElementById('s1') as HTMLElement;
    
    if (!canvas || !section) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    const NUMBER_OF_LINES = 65;
    let width = 0, height = 0;
    let mouseX = -9999, mouseY = -9999;
    let spotX = -9999, spotY = -9999;
    let spotTargetX = -9999, spotTargetY = -9999;
    let time = 0;
    
    interface Line {
      baseX: number;
      baseY: number;
      phase1: number;
      phase2: number;
      phase3: number;
      speed1: number;
      speed2: number;
      speed3: number;
      amplitude1: number;
      amplitude2: number;
      amplitude3: number;
      frequency: number;
      verticalPhase: number;
      verticalSpeed: number;
      verticalAmplitude: number;
      alpha: number;
      lineWidth: number;
      velocityX: number;
      velocityY: number;
      displacementX: number;
      displacementY: number;
    }
    
    let lines: Line[] = [];
    
    const initLines = () => {
      lines = [];
      for (let i = 0; i < NUMBER_OF_LINES; i++) {
        const baseX = (width / NUMBER_OF_LINES) * i + (width / NUMBER_OF_LINES) * 0.5;
        lines.push({
          baseX,
          baseY: height / 2,
          phase1: Math.random() * Math.PI * 2,
          phase2: Math.random() * Math.PI * 2,
          phase3: Math.random() * Math.PI * 2,
          speed1: 0.004 + Math.random() * 0.006,
          speed2: 0.002 + Math.random() * 0.004,
          speed3: 0.007 + Math.random() * 0.008,
          amplitude1: 5 + Math.random() * 14,
          amplitude2: 3 + Math.random() * 8,
          amplitude3: 2 + Math.random() * 6,
          frequency: 0.005 + Math.random() * 0.007,
          verticalPhase: Math.random() * Math.PI * 2,
          verticalSpeed: 0.001 + Math.random() * 0.003,
          verticalAmplitude: 8 + Math.random() * 20,
          alpha: 0.07 + Math.random() * 0.16,
          lineWidth: 0.4 + Math.random() * 1.0,
          velocityX: 0,
          velocityY: 0,
          displacementX: 0,
          displacementY: 0
        });
      }
    };
    
    const resizeCanvas = () => {
      width = canvas.width = section.offsetWidth;
      height = canvas.height = section.offsetHeight;
      initLines();
    };
    
    const drawBackground = () => {
      if (!ctx) return;
      
      time += 0.016;
      ctx.clearRect(0, 0, width, height);
      
      // تحديث موضع البقعة الضوئية
      spotTargetX = mouseX > -1000 ? mouseX : -9999;
      spotTargetY = mouseX > -1000 ? mouseY : -9999;
      spotX += (spotTargetX - spotX) * 0.08;
      spotY += (spotTargetY - spotY) * 0.08;
      
      // رسم البقعة الضوئية
      if (spotX > -100) {
        const radius = 400;
        const gradient = ctx.createRadialGradient(spotX, spotY, 0, spotX, spotY, radius);
        gradient.addColorStop(0, 'rgba(160,163,175,0.95)');
        gradient.addColorStop(0.2, 'rgba(175,178,188,0.75)');
        gradient.addColorStop(0.5, 'rgba(200,202,210,0.45)');
        gradient.addColorStop(0.8, 'rgba(225,226,230,0.18)');
        gradient.addColorStop(1, 'rgba(245,246,247,0)');
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(spotX, spotY, radius, 0, Math.PI * 2);
        ctx.fill();
      }
      
      // رسم الخطوط
      for (const line of lines) {
        // تحديث المراحل
        line.phase1 += line.speed1;
        line.phase2 += line.speed2;
        line.phase3 += line.speed3;
        line.verticalPhase += line.verticalSpeed;
        
        const verticalOffset = Math.sin(line.verticalPhase) * line.verticalAmplitude;
        
        // تأثير تنافر الماوس
        const repulsionRadius = 160;
        if (mouseX > -1000) {
          const lineX = line.baseX + line.displacementX;
          const lineY = height / 2 + verticalOffset + line.displacementY;
          const deltaX = lineX - mouseX;
          const deltaY = lineY - mouseY;
          const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
          
          if (distance < repulsionRadius) {
            const force = (1 - distance / repulsionRadius) * 0.45;
            const angle = Math.atan2(deltaY, deltaX);
            line.velocityX += Math.cos(angle) * force * 18;
            line.velocityY += Math.sin(angle) * force * 12;
          }
        }
        
        // تحديث الموضع مع damping
        line.velocityX *= 0.82;
        line.displacementX += line.velocityX;
        line.displacementX *= 0.88;
        
        line.velocityY *= 0.82;
        line.displacementY += line.velocityY;
        line.displacementY *= 0.88;
        
        // رسم الخط المتموج
        ctx.beginPath();
        ctx.strokeStyle = `rgba(110,112,130,${line.alpha})`;
        ctx.lineWidth = line.lineWidth;
        
        const steps = 50;
        for (let step = 0; step <= steps; step++) {
          const y = (height / steps) * step;
          const wave1 = Math.sin(y * line.frequency + line.phase1) * line.amplitude1;
          const wave2 = Math.cos(y * line.frequency * 1.7 + line.phase2) * line.amplitude2;
          const wave3 = Math.sin(y * line.frequency * 3.1 + line.phase3) * line.amplitude3;
          const x = line.baseX + wave1 + wave2 + wave3 + line.displacementX;
          const yPos = y + verticalOffset + line.displacementY;
          
          if (step === 0) {
            ctx.moveTo(x, yPos);
          } else {
            ctx.lineTo(x, yPos);
          }
        }
        ctx.stroke();
      }
      
      // متابعة الحلقة
      this.bgLinesAnimationId = requestAnimationFrame(drawBackground);
    };
    
    // إضافة مستمعات الأحداث
    const onMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouseX = e.clientX - rect.left;
      mouseY = e.clientY - rect.top;
    };
    
    const onMouseLeave = () => {
      mouseX = -9999;
      mouseY = -9999;
    };
    
    const onTouchMove = (e: TouchEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouseX = e.touches[0].clientX - rect.left;
      mouseY = e.touches[0].clientY - rect.top;
    };
    
    section.addEventListener('mousemove', onMouseMove);
    section.addEventListener('mouseleave', onMouseLeave);
    section.addEventListener('touchmove', onTouchMove);
    
    window.addEventListener('resize', resizeCanvas);
    
    // البدء
    resizeCanvas();
    drawBackground();
    
    // تنظيف عند تدمير المكون
    const originalDestroy = this.ngOnDestroy.bind(this);
    this.ngOnDestroy = () => {
      section.removeEventListener('mousemove', onMouseMove);
      section.removeEventListener('mouseleave', onMouseLeave);
      section.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('resize', resizeCanvas);
      originalDestroy();
    };
  }
  
  // ─── 2. Light beam — follows each marquee row ────────────────────
  private initLightBeam(): void {
    const section = document.getElementById('s1') as HTMLElement;
    const canvas = document.getElementById('s1lc') as HTMLCanvasElement;
    
    if (!section || !canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    let width = 0, height = 0;
    let centerY1 = 0, centerY2 = 0;
    let positionX1 = 0, positionX2 = 0;
    const speed = 1.8;
    
    const getRowCenters = () => {
      const sectionRect = section.getBoundingClientRect();
      const row1 = document.getElementById('s1t1');
      const row2 = document.getElementById('s1t2');
      
      if (row1) {
        const rect = row1.getBoundingClientRect();
        centerY1 = rect.top - sectionRect.top + rect.height / 2;
      }
      if (row2) {
        const rect = row2.getBoundingClientRect();
        centerY2 = rect.top - sectionRect.top + rect.height / 2;
      }
    };
    
    const resizeCanvas = () => {
      width = canvas.width = section.offsetWidth;
      height = canvas.height = section.offsetHeight;
      positionX1 = width;
      positionX2 = -260;
      getRowCenters();
    };
    
    const drawLightBeam = (x: number, centerY: number) => {
      const halfWidth = 260;
      const halfHeight = 55;
      
      const gradient = ctx.createLinearGradient(x - halfWidth, 0, x + halfWidth, 0);
      gradient.addColorStop(0, 'rgba(255,255,255,0)');
      gradient.addColorStop(0.38, 'rgba(255,255,255,0)');
      gradient.addColorStop(0.48, 'rgba(255,255,255,0.6)');
      gradient.addColorStop(0.5, 'rgba(255,255,255,1)');
      gradient.addColorStop(0.52, 'rgba(255,255,255,0.6)');
      gradient.addColorStop(0.62, 'rgba(255,255,255,0)');
      gradient.addColorStop(1, 'rgba(255,255,255,0)');
      
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(x, centerY, halfWidth, halfHeight, 0, 0, Math.PI * 2);
      ctx.fillStyle = gradient;
      ctx.fill();
      ctx.restore();
    };
    
    const animate = () => {
      if (!ctx) return;
      
      ctx.clearRect(0, 0, width, height);
      
      // الصف الأول: RTL (يمين إلى يسار)
      positionX1 -= speed;
      if (positionX1 < -260) {
        positionX1 = width + 260;
      }
      
      // الصف الثاني: LTR (يسار إلى يمين)
      positionX2 += speed;
      if (positionX2 > width + 260) {
        positionX2 = -260;
      }
      
      drawLightBeam(positionX1, centerY1);
      drawLightBeam(positionX2, centerY2);
      
      this.lightBeamAnimationId = requestAnimationFrame(animate);
    };
    
    window.addEventListener('resize', () => {
      resizeCanvas();
    });
    
    // تأخير للحصول على المواضع الصحيحة
    setTimeout(() => {
      resizeCanvas();
      animate();
    }, 200);
    
    // تحديث المواضع عند التمرير
    window.addEventListener('scroll', () => {
      getRowCenters();
    });
  }
  
  // ─── 3. Image reveal on mouse move (organic blob shape) ─────────
  private initReveal(): void {
    const section = document.getElementById('s1') as HTMLElement;
    const canvas = this.revealCanvasRef?.nativeElement;
    const imageContainer = document.getElementById('s1img') as HTMLElement;
    
    if (!section || !canvas || !imageContainer) {
      console.warn('Reveal elements not found');
      return;
    }
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    let width = 0, height = 0;
    let mouseX = -9999, mouseY = -9999;
    let smoothMouseX = -9999, smoothMouseY = -9999;
    let noiseTime = 0;
    const noisePoints = 18;
    
    // تحميل الصورة الأمامية
    const frontImage = new Image();
    frontImage.src = 'assets/photo/front.png';
    frontImage.crossOrigin = 'Anonymous';
    
    const resizeCanvas = () => {
      width = canvas.width = imageContainer.offsetWidth;
      height = canvas.height = imageContainer.offsetHeight;
    };
    
    const createOrganicPath = (centerX: number, centerY: number, baseRadius: number, time: number) => {
      ctx.beginPath();
      for (let i = 0; i <= noisePoints; i++) {
        const angle = (i / noisePoints) * Math.PI * 2;
        const noise1 = Math.sin(angle * 2.1 + time * 0.8) * 0.12;
        const noise2 = Math.sin(angle * 3.7 + time * 1.3) * 0.07;
        const noise3 = Math.cos(angle * 1.4 + time * 0.5) * 0.09;
        const radius = baseRadius * (1 + noise1 + noise2 + noise3);
        const x = centerX + Math.cos(angle) * radius;
        const y = centerY + Math.sin(angle) * radius;
        
        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.closePath();
    };
    
    const animateReveal = () => {
      if (!ctx) return;
      
      noiseTime += 0.018;
      
      // تحديث الموضع الأملس
      if (mouseX > -1000) {
        smoothMouseX += (mouseX - smoothMouseX) * 0.09;
        smoothMouseY += (mouseY - smoothMouseY) * 0.09;
      }
      
      ctx.clearRect(0, 0, width, height);
      
      // التحقق من تحميل الصورة ووجود الماوس
      if (mouseX > -1000 && frontImage.complete && frontImage.naturalWidth > 0) {
        const sectionRect = section.getBoundingClientRect();
        const containerRect = imageContainer.getBoundingClientRect();
        
        const localX = smoothMouseX - (containerRect.left - sectionRect.left);
        const localY = smoothMouseY - (containerRect.top - sectionRect.top);
        const radius = 160;
        
        // رسم الصورة مع قص الشكل العضوي
        ctx.save();
        createOrganicPath(localX, localY, radius, noiseTime);
        ctx.clip();
        ctx.drawImage(frontImage, 0, 0, width, height);
        ctx.restore();
        
        // إضافة تدرج شفاف للحواف
        ctx.save();
        ctx.globalCompositeOperation = 'destination-in';
        const fadeGradient = ctx.createRadialGradient(localX, localY, radius * 0.35, localX, localY, radius * 1.08);
        fadeGradient.addColorStop(0, 'rgba(0,0,0,1)');
        fadeGradient.addColorStop(0.6, 'rgba(0,0,0,0.92)');
        fadeGradient.addColorStop(0.85, 'rgba(0,0,0,0.5)');
        fadeGradient.addColorStop(1, 'rgba(0,0,0,0)');
        
        ctx.beginPath();
        ctx.arc(localX, localY, radius * 1.08, 0, Math.PI * 2);
        ctx.fillStyle = fadeGradient;
        ctx.fill();
        ctx.restore();
        
        // إضافة توهج خفيف
        ctx.save();
        ctx.globalCompositeOperation = 'source-over';
        const glowGradient = ctx.createRadialGradient(localX, localY, radius * 0.8, localX, localY, radius * 1.2);
        glowGradient.addColorStop(0, 'rgba(255,255,255,0.06)');
        glowGradient.addColorStop(1, 'rgba(255,255,255,0)');
        
        ctx.fillStyle = glowGradient;
        ctx.beginPath();
        ctx.arc(localX, localY, radius * 1.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      
      this.revealAnimationId = requestAnimationFrame(animateReveal);
    };
    
    // إضافة مستمعات الأحداث
    const onMouseMove = (e: MouseEvent) => {
      const rect = section.getBoundingClientRect();
      mouseX = e.clientX - rect.left;
      mouseY = e.clientY - rect.top;
    };
    
    const onMouseLeave = () => {
      mouseX = -9999;
      mouseY = -9999;
      smoothMouseX = -9999;
      smoothMouseY = -9999;
    };
    
    const onTouchMove = (e: TouchEvent) => {
      const rect = section.getBoundingClientRect();
      mouseX = e.touches[0].clientX - rect.left;
      mouseY = e.touches[0].clientY - rect.top;
    };
    
    section.addEventListener('mousemove', onMouseMove);
    section.addEventListener('mouseleave', onMouseLeave);
    section.addEventListener('touchmove', onTouchMove);
    window.addEventListener('resize', resizeCanvas);
    
    resizeCanvas();
    
    frontImage.onload = () => {
      console.log('Front image loaded successfully');
      animateReveal();
    };
    
    if (frontImage.complete) {
      console.log('Front image already loaded');
      animateReveal();
    } else {
      console.log('Loading front image...');
    }
    
    // تنظيف عند تدمير المكون
    const originalDestroy = this.ngOnDestroy.bind(this);
    this.ngOnDestroy = () => {
      section.removeEventListener('mousemove', onMouseMove);
      section.removeEventListener('mouseleave', onMouseLeave);
      section.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('resize', resizeCanvas);
      originalDestroy();
    };
  }
}