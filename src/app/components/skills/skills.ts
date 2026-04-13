import { Component, AfterViewInit } from '@angular/core';
import { NgFor, NgClass } from '@angular/common';

@Component({
  selector: 'app-skills',
  standalone: true,
  imports: [NgFor, NgClass],
  templateUrl: './skills.html',
  styleUrl: './skills.scss'
})
export class SkillsComponent implements AfterViewInit {

  skillsData = [
    {
      category: 'Frontend',
      skills: [
        { name: 'HTML / CSS',   percent: 90, tier: 'adv' },
        { name: 'JavaScript',   percent: 85, tier: 'adv' },
        { name: 'Bootstrap',    percent: 65, tier: 'mid' }
      ]
    },
    {
      category: 'Design',
      skills: [
        { name: 'Photoshop',    percent: 80, tier: 'adv' },
        { name: 'Pixlr / GIMP', percent: 65, tier: 'mid' }
      ]
    },
    {
      category: 'Backend',
      skills: [
        { name: 'PHP',          percent: 55, tier: 'mid' },
        { name: 'Python',       percent: 55, tier: 'mid' }
      ]
    },
    {
      category: 'Languages',
      skills: [
        { name: 'Java',         percent: 55, tier: 'mid' },
        { name: 'C',            percent: 50, tier: 'mid' }
      ]
    },
    {
      category: 'Desktop & DevOps',
      skills: [
        { name: 'Electron.js',  percent: 50, tier: 'mid' },
        { name: 'Git / GitHub', percent: 60, tier: 'mid' }
      ]
    },
    {
      category: 'Frameworks & Tools',
      skills: [
        { name: 'Angular',      percent: 35, tier: 'beg' },
        { name: 'Pug',          percent: 28, tier: 'beg' }
      ]
    }
  ];

  ngAfterViewInit(): void {
    let animated = false;

    const animate = () => {
      if (animated) return;
      const fills = document.querySelectorAll<HTMLElement>('#skillsModernContainer .progress-fill');
      if (!fills.length) return;

      fills.forEach((fill, idx) => {
        const target = fill.getAttribute('data-percent');
        if (!target) return;
        fill.classList.add('animating', 'loading-glow');
        setTimeout(() => {
          fill.style.width = target + '%';
          setTimeout(() => {
            fill.classList.add('glow-permanent');
            fill.classList.remove('loading-glow', 'animating');
          }, 1200);
        }, idx * 80);
      });
      animated = true;
    };

    // Reveal observer
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) entry.target.classList.add('on');
      });
    }, { threshold: 0.15 });

    // Skills animate observer
    const skillsObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) animate();
      });
    }, { threshold: 0.25 });

    const section = document.getElementById('skills');
    if (section) skillsObserver.observe(section);

    document.querySelectorAll('#skills .reveal').forEach(el => revealObserver.observe(el));

    // Raindrop effect
    setTimeout(() => this.startRaindrop(), 2000);
  }

  startRaindrop(): void {
    const items = document.querySelectorAll<HTMLElement>('#skillsModernContainer .skill-item');
    items.forEach(item => {
      const fill  = item.querySelector<HTMLElement>('.progress-fill');
      const track = fill?.parentElement;
      if (!fill || !track) return;

      setInterval(() => {
        if (!fill.isConnected || Math.random() <= 0.6) return;
        const drop = document.createElement('div');
        drop.style.cssText = `
          position:absolute; left:${Math.random() * 100}%;
          top:-10px; width:3px; height:3px;
          background:rgba(74,222,128,0.6);
          border-radius:50%; pointer-events:none; z-index:10;
        `;
        track.style.position = 'relative';
        track.appendChild(drop);
        let y = 0;
        const fall = () => {
          y += 5;
          drop.style.top = y + 'px';
          if (y > 50) { drop.remove(); return; }
          requestAnimationFrame(fall);
        };
        fall();
      }, 3000);
    });
  }
}