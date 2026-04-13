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
import * as THREE from 'three';

@Component({
  selector: 'app-section-two',
  standalone: true,
  imports: [],
  templateUrl: './section-two.html',
  styleUrls: ['./section-two.scss']
})
export class SectionTwoComponent implements AfterViewInit, OnDestroy {
  
  @ViewChild('waveCanvas') canvasRef!: ElementRef<HTMLCanvasElement>;
  
  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.OrthographicCamera;
  private mesh!: THREE.Mesh;
  private uniforms!: { [key: string]: THREE.IUniform };
  private animationId: number | null = null;
  private isBrowser: boolean;
  
  // إزالة THREE.Clock نهائياً
  
  // Ripple state
  private targetRipple = 0;
  private smoothRipple = 0;
  
  // Scroll tracking
  private scrollProgress = 0;
  
  // Mouse position for ripple
  private mouseX = 0.5;
  private mouseY = 0.5;
  
  constructor(@Inject(PLATFORM_ID) private platformId: Object) {
    this.isBrowser = isPlatformBrowser(this.platformId);
  }

  ngAfterViewInit(): void {
    if (!this.isBrowser) return;
    
    setTimeout(() => this.initFluidWave(), 50);
  }

  ngOnDestroy(): void {
    if (!this.isBrowser) return;
    
    if (this.animationId !== null) {
      cancelAnimationFrame(this.animationId);
    }
    
    if (this.renderer) {
      this.renderer.dispose();
      this.renderer.forceContextLoss();
    }
    
    if (this.mesh) {
      this.mesh.geometry.dispose();
      if (Array.isArray(this.mesh.material)) {
        this.mesh.material.forEach(m => m.dispose());
      } else {
        this.mesh.material.dispose();
      }
    }
  }

  @HostListener('window:scroll')
  onWindowScroll(): void {
    if (!this.isBrowser || !this.uniforms) return;
    
    const maxScroll = document.body.scrollHeight - window.innerHeight;
    const progress = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
    this.scrollProgress = progress;
    this.uniforms['u_scroll'].value = progress;
  }

  @HostListener('window:resize')
  onWindowResize(): void {
    if (!this.isBrowser || !this.renderer || !this.uniforms) return;
    
    const container = this.canvasRef?.nativeElement?.parentElement;
    if (container) {
      const width = container.clientWidth;
      const height = 550;
      this.renderer.setSize(width, height);
      this.uniforms['u_resolution'].value.set(width, height);
      this.camera.updateProjectionMatrix();
    }
  }

  private initFluidWave(): void {
    if (!this.isBrowser) return;
    
    const canvas = this.canvasRef.nativeElement;
    const container = canvas.parentElement as HTMLElement;
    
    if (!container) return;
    
    let width = container.clientWidth;
    const height = 550;
    
    this.scene = new THREE.Scene();
    this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
    this.camera.position.z = 1;
    
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: false,
      antialias: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    
    this.uniforms = {
      u_time: { value: 0 },
      u_resolution: { value: new THREE.Vector2(width, height) },
      u_mouse: { value: new THREE.Vector2(0.5, 0.5) },
      u_scroll: { value: 0 },
      u_ripple: { value: 0 },
      u_ripplePos: { value: new THREE.Vector2(0.5, 0.5) }
    };
    
    const vertexShader = `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_PointSize = 1.0;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `;
    
    const fragmentShader = `
      uniform float u_time;
      uniform vec2 u_resolution;
      uniform vec2 u_mouse;
      uniform float u_scroll;
      uniform float u_ripple;
      uniform vec2 u_ripplePos;
      varying vec2 vUv;
      
      float wave1(vec2 uv, float time) {
        return sin(uv.x * 5.2 + time * 0.65) * cos(uv.y * 4.3 - time * 0.55) * 0.095;
      }
      
      float wave2(vec2 uv, float time) {
        return sin(uv.y * 8.7 + time * 0.85) * 0.07 + cos(uv.x * 7.2 - time * 0.7) * 0.07;
      }
      
      float wave3(vec2 uv, float time) {
        float angle = uv.x * 3.2 + uv.y * 2.8;
        return sin(angle * 1.5 + time * 1.05) * 0.08;
      }
      
      float wave4(vec2 uv, float time) {
        return sin(uv.x * 12.0 - time * 1.2) * 0.045 + cos(uv.y * 11.0 + time * 1.1) * 0.045;
      }
      
      float wave5(vec2 uv, float time) {
        return sin((uv.x * 9.0 + uv.y * 7.0) * 0.9 + time * 1.4) * 0.035;
      }
      
      float wave6(vec2 uv, float time) {
        return sin(uv.x * 24.0 + time * 2.2) * 0.025 * cos(uv.y * 20.0);
      }
      
      float fluidRipple(vec2 uv, vec2 center, float strength, float time) {
        float dist = distance(uv, center);
        float ripple = sin(dist * 28.0 - time * 12.0) * exp(-dist * 7.5);
        float ripple2 = sin(dist * 52.0 - time * 22.0) * 0.4 * exp(-dist * 9.0);
        return (ripple + ripple2) * strength * 0.22;
      }
      
      void main() {
        vec2 uv = vUv;
        float aspect = u_resolution.x / u_resolution.y;
        vec2 st = uv;
        st.x *= aspect;
        
        float t1 = u_time * 0.62;
        float t2 = u_time * 0.48;
        float t3 = u_time * 0.73;
        float t4 = u_time * 0.55;
        float t5 = u_time * 0.88;
        float t6 = u_time * 1.05;
        
        float w1 = wave1(st, t1);
        float w2 = wave2(st, t2);
        float w3 = wave3(st, t3);
        float w4 = wave4(st, t4);
        float w5 = wave5(st, t5);
        float w6 = wave6(st, t6);
        float totalDistortion = w1 + w2 + w3 + w4 + w5 + w6;
        
        float rippleVal = 0.0;
        if (u_ripple > 0.01) {
          rippleVal = fluidRipple(uv, u_ripplePos, u_ripple, u_time);
          totalDistortion += rippleVal;
        }
        
        float mouseInfluence = 0.0;
        if (u_ripple > 0.02) {
          float dMouse = distance(uv, u_ripplePos);
          mouseInfluence = (1.0 - smoothstep(0.0, 0.4, dMouse)) * u_ripple * 0.09;
          mouseInfluence *= sin(u_time * 9.0);
          totalDistortion += mouseInfluence;
        }
        
        float scrollIntensity = 0.095 + u_scroll * 0.09;
        float finalDistortion = totalDistortion * scrollIntensity;
        float distortedY = uv.y + finalDistortion;
        distortedY = clamp(distortedY, 0.0, 1.0);
        
        float scrollShift = u_scroll * 0.1;
        float gradientValue = distortedY + scrollShift;
        gradientValue = clamp(gradientValue, 0.0, 1.0);
        gradientValue = pow(gradientValue, 1.05);
        
        vec3 colorTop = vec3(0.961, 0.965, 0.969);
        vec3 colorBottom = vec3(0.031, 0.031, 0.043);
        
        float topEdge = 1.0 - smoothstep(0.0, 0.04, uv.y);
        gradientValue = mix(gradientValue, 0.0, topEdge * 0.92);
        
        float bottomEdge = smoothstep(0.96, 1.0, uv.y);
        gradientValue = mix(gradientValue, 1.0, bottomEdge * 0.95);
        
        if (uv.y < 0.008) gradientValue = 0.0;
        if (uv.y > 0.992) gradientValue = 1.0;
        
        vec3 finalColor = mix(colorBottom, colorTop, gradientValue);
        
        float midZone = 1.0 - abs(gradientValue - 0.5) * 1.4;
        midZone = max(0.0, midZone) * 0.18;
        vec3 auraColor = vec3(0.45, 0.55, 0.98);
        finalColor += auraColor * midZone * (0.5 + 0.5 * sin(u_time * 0.8));
        
        if (u_ripple > 0.025) {
          float glowRadius = 1.0 - smoothstep(0.0, 0.3, distance(uv, u_ripplePos));
          glowRadius *= u_ripple * 0.45;
          vec3 rippleGlow = vec3(0.55, 0.68, 1.0);
          finalColor += rippleGlow * glowRadius;
        }
        
        float shimmer = sin(uv.x * 26.0 + u_time * 4.8) * 0.018;
        shimmer += cos(uv.y * 22.0 - u_time * 4.2) * 0.018;
        shimmer += sin((uv.x * 38.0 + uv.y * 32.0) * 0.7 + u_time * 5.5) * 0.014;
        shimmer *= (1.0 - gradientValue * 0.4);
        finalColor += vec3(shimmer * 0.55, shimmer * 0.4, shimmer * 0.75);
        
        if (uv.y < 0.01) finalColor = colorBottom;
        if (uv.y > 0.99) finalColor = colorTop;
        
        gl_FragColor = vec4(finalColor, 1.0);
      }
    `;
    
    const material = new THREE.ShaderMaterial({
      uniforms: this.uniforms,
      vertexShader: vertexShader,
      fragmentShader: fragmentShader,
      transparent: false,
      depthTest: false,
      depthWrite: false
    });
    
    const geometry = new THREE.PlaneGeometry(2, 2);
    this.mesh = new THREE.Mesh(geometry, material);
    this.scene.add(this.mesh);
    
    this.setupEventListeners(container);
    this.onWindowScroll();
    this.onWindowResize();
    this.startAnimationLoop();  // استدعاء حلقة الرسم الجديدة
    this.playIntroRipple();
  }
  
  private setupEventListeners(container: HTMLElement): void {
    if (!this.isBrowser) return;
    
    const onMouseMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      let x = (e.clientX - rect.left) / rect.width;
      let y = 1.0 - (e.clientY - rect.top) / rect.height;
      
      x = Math.min(0.98, Math.max(0.02, x));
      y = Math.min(0.98, Math.max(0.02, y));
      
      this.mouseX = x;
      this.mouseY = y;
      this.triggerRipple(x, y, 0.62);
    };
    
    const onMouseLeave = () => {
      this.targetRipple = 0;
    };
    
    const onTouchMove = (e: TouchEvent) => {
      e.preventDefault();
      const rect = container.getBoundingClientRect();
      const touch = e.touches[0];
      let x = (touch.clientX - rect.left) / rect.width;
      let y = 1.0 - (touch.clientY - rect.top) / rect.height;
      
      x = Math.min(0.98, Math.max(0.02, x));
      y = Math.min(0.98, Math.max(0.02, y));
      
      this.mouseX = x;
      this.mouseY = y;
      this.triggerRipple(x, y, 0.58);
    };
    
    const onTouchEnd = () => {
      this.targetRipple = 0;
    };
    
    container.addEventListener('mousemove', onMouseMove);
    container.addEventListener('mouseleave', onMouseLeave);
    container.addEventListener('touchmove', onTouchMove, { passive: false });
    container.addEventListener('touchend', onTouchEnd);
    
    const originalDestroy = this.ngOnDestroy.bind(this);
    this.ngOnDestroy = () => {
      container.removeEventListener('mousemove', onMouseMove);
      container.removeEventListener('mouseleave', onMouseLeave);
      container.removeEventListener('touchmove', onTouchMove);
      container.removeEventListener('touchend', onTouchEnd);
      originalDestroy();
    };
  }
  
  private triggerRipple(x: number, y: number, strength: number): void {
    if (!this.uniforms) return;
    
    this.uniforms['u_mouse'].value.set(x, y);
    this.uniforms['u_ripplePos'].value.set(x, y);
    this.targetRipple = strength;
  }
  
  // =============================================
  // هذه هي الدالة المهمة - حلقة الرسم الجديدة
  // تستخدم performance.now() بدلاً من THREE.Clock
  // =============================================
  private startAnimationLoop(): void {
    if (!this.isBrowser) return;
    
    // متغير لتخزين وقت البداية
    let startTime = performance.now() / 1000;
    
    const animate = () => {
      // طلب الإطار التالي
      this.animationId = requestAnimationFrame(animate);
      
      // التحقق من وجود جميع العناصر
      if (!this.renderer || !this.scene || !this.camera || !this.uniforms) return;
      
      // حساب الوقت الحالي بالثواني
      const currentTime = performance.now() / 1000;
      // حساب الوقت المنقضي منذ البداية
      const elapsedTime = currentTime - startTime;
      
      // تحديث uniform الوقت في shader
      this.uniforms['u_time'].value = elapsedTime;
      
      // تحديث الـ ripple
      if (this.targetRipple > 0.008) {
        this.targetRipple *= 0.96;
        this.smoothRipple = this.smoothRipple * 0.85 + this.targetRipple * 0.15;
        
        const rippleValue = this.smoothRipple * (0.75 + 0.25 * Math.sin(elapsedTime * 18.0));
        this.uniforms['u_ripple'].value = Math.min(0.8, rippleValue);
      } else {
        this.smoothRipple *= 0.94;
        if (this.smoothRipple < 0.003) {
          this.uniforms['u_ripple'].value = 0;
        } else {
          this.uniforms['u_ripple'].value = this.smoothRipple * 0.45;
        }
      }
      
      // تحديث الماوس
      if (this.uniforms['u_mouse']) {
        this.uniforms['u_mouse'].value.set(this.mouseX, this.mouseY);
      }
      
      // رسم المشهد
      this.renderer.render(this.scene, this.camera);
    };
    
    // بدء الحلقة
    animate();
  }
  
  private playIntroRipple(): void {
    if (!this.isBrowser) return;
    
    setTimeout(() => {
      this.triggerRipple(0.5, 0.55, 0.22);
      
      setTimeout(() => {
        this.targetRipple = 0;
      }, 500);
    }, 100);
  }
  
  public updateScrollProgress(progress: number): void {
    if (!this.isBrowser || !this.uniforms) return;
    
    this.scrollProgress = Math.min(1, Math.max(0, progress));
    this.uniforms['u_scroll'].value = this.scrollProgress;
  }
}