import { Component, inject } from '@angular/core';
import { ScrollState } from '../scroll-state';

interface Tecnologia {
  nombre: string;
  /** Nombre del SVG en public/icons (sin extension). */
  icono: string;
}

interface Grupo {
  nombre: string;
  items: Tecnologia[];
}

@Component({
  selector: 'app-competencias-tecnicas',
  templateUrl: './competencias-tecnicas.html',
  styleUrl: './competencias-tecnicas.css',
})
export class CompetenciasTecnicas {
  protected readonly scroll = inject(ScrollState);

  protected readonly grupos: Grupo[] = [
    {
      nombre: 'Frontend',
      items: [
        { nombre: 'JavaScript', icono: 'javascript' },
        { nombre: 'TypeScript', icono: 'typescript' },
        { nombre: 'Angular', icono: 'angular' },
        { nombre: 'React', icono: 'react' },
        { nombre: 'HTML5', icono: 'html5' },
        { nombre: 'Tailwind', icono: 'tailwindcss' },
        { nombre: 'CSS / CSS3', icono: 'css' },
        { nombre: 'Responsive Design', icono: 'g-responsive' },
      ],
    },
    {
      nombre: 'Backend',
      items: [
        { nombre: 'Java', icono: 'openjdk' },
        { nombre: 'Spring Boot', icono: 'springboot' },
        { nombre: 'C++', icono: 'cplusplus' },
        { nombre: 'C#', icono: 'csharp' },
        { nombre: '.NET', icono: 'dotnet' },
        { nombre: 'Node.js', icono: 'nodedotjs' },
        { nombre: 'APIs REST', icono: 'g-api' },
        { nombre: 'gRPC', icono: 'g-rpc' },
      ],
    },
    {
      nombre: 'Bases de Datos',
      items: [
        { nombre: 'SQL Server', icono: 'g-database' },
        { nombre: 'SQLite', icono: 'sqlite' },
        { nombre: 'PostgreSQL', icono: 'postgresql' },
      ],
    },
    {
      nombre: 'IA aplicada al desarrollo',
      items: [
        { nombre: 'OpenAI Codex', icono: 'g-terminal' },
        { nombre: 'Claude Code', icono: 'claude' },
        { nombre: 'OpenCode', icono: 'opencode' },
        { nombre: 'AI-Assisted Development', icono: 'g-sparkles' },
        { nombre: 'Planificación de implementaciones', icono: 'g-plan' },
        { nombre: 'Generación y revisión de código', icono: 'g-code' },
        { nombre: 'Generación y revisión de tests', icono: 'g-check' },
        { nombre: 'Refactorización asistida', icono: 'g-refactor' },
        { nombre: 'Documentación técnica', icono: 'g-doc' },
        { nombre: 'Asistencia en debugging', icono: 'g-bug' },
      ],
    },
    {
      nombre: 'DevOps & Herramientas',
      items: [
        { nombre: 'Git', icono: 'git' },
        { nombre: 'GitHub', icono: 'github' },
        { nombre: 'GitLab', icono: 'gitlab' },
        { nombre: 'Bitbucket', icono: 'bitbucket' },
        { nombre: 'Azure DevOps', icono: 'g-pipeline' },
        { nombre: 'Docker', icono: 'docker' },
        { nombre: 'CI/CD', icono: 'githubactions' },
        { nombre: 'WSL', icono: 'linux' },
        { nombre: 'Powershell', icono: 'g-terminal' },
        { nombre: 'Bash', icono: 'gnubash' },
        { nombre: 'Postman', icono: 'postman' },
        { nombre: 'Jira', icono: 'jira' },
        { nombre: 'Scrum / Kanban', icono: 'g-board' },
      ],
    },
    {
      nombre: 'IDE & Diseño',
      items: [
        { nombre: 'Visual Studio', icono: 'g-ide' },
        { nombre: 'Visual Studio Code', icono: 'g-ide' },
        { nombre: 'IntelliJ IDEA', icono: 'intellijidea' },
        { nombre: 'Figma', icono: 'figma' },
      ],
    },
  ];
}
