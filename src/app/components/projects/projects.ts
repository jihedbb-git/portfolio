import { Component, AfterViewInit } from '@angular/core';
import { NgFor } from '@angular/common';

@Component({
  selector: 'app-projects',
  standalone: true,
  imports: [NgFor],
  templateUrl: './projects.html',
  styleUrl: './projects.scss'
})
export class ProjectsComponent implements AfterViewInit {

  projects = [
    {
      num: '01',
      title: 'Traffic Management System',
      desc: 'Full‑stack web application for real-time traffic monitoring and management. Dynamic dashboards, route analysis, and admin controls backed by PHP + MySQL.',
      stack: ['HTML', 'CSS', 'JavaScript', 'PHP', 'MySQL'],
      types: ['Full-Stack', 'Web App']
    },
    {
      num: '02',
      title: 'Gallery App',
      desc: 'Media gallery integrated with the Telegram Bot API — automated image collection, tagging, and display through a clean, minimal web interface.',
      stack: ['HTML', 'CSS', 'JavaScript', 'Telegram Bot API'],
      types: ['API Integration', 'Web App']
    },
    {
      num: '03',
      title: 'Gabès Tatanafes',
      desc: 'Desktop application built with Electron.js raising environmental awareness about air quality in Gabès — local data visualization and educational content on pollution.',
      stack: ['Electron.js', 'HTML', 'CSS', 'JavaScript'],
      types: ['Desktop App', 'Awareness']
    },
    {
      num: '04',
      title: 'Design Collection',
      desc: 'Curated graphic design work — visual identities, digital compositions, UI mockups, and artwork created with Photoshop, Pixlr, and GIMP.',
      stack: ['Photoshop', 'Pixlr', 'GIMP', 'UI/UX'],
      types: ['Graphic Design', 'Visual']
    }
  ];

  ngAfterViewInit(): void {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('on');
        }
      });
    }, { threshold: 0.15 });

    document.querySelectorAll('#projects .reveal').forEach(el => observer.observe(el));
  }
}