import { Component } from '@angular/core';

/**
 * Otros conocimientos y habilidades blandas, deducidos de la experiencia y la formacion que
 * figuran en esta misma web.
 */
@Component({
  selector: 'app-hero-skills',
  templateUrl: './hero-skills.html',
  styleUrl: './hero-skills.css',
})
export class HeroSkills {
  protected readonly skills = [
    'Aprendizaje continuo',
    'Adaptabilidad a nuevas tecnologías',
    'Resolución de problemas',
    'Análisis funcional',
    'Trabajo en equipo (Scrum / Kanban)',
    'Automatización de procesos',
    'Documentación técnica',
    'Soporte técnico y atención al usuario',
    'Pruebas y control de calidad',
    'Creatividad y sentido visual',
    'Inglés B1',
  ];
}
