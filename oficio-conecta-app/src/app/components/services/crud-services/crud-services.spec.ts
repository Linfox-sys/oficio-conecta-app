import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { Servicio } from '../../../models/service';
import { User } from '../../../models/User';
import { ServicesJson } from '../../../services/services-json';

@Component({
  selector: 'app-crud-services',
  imports: [],
  templateUrl: './crud-services.html',
  styleUrl: './crud-services.css',
})
export class CrudServices implements OnInit {
  private serviciosJson = inject(ServicesJson);

  servicios = signal<Servicio[]>([]);
  usuarios = signal<User[]>([]);
  busqueda = signal('');

  // Buscamos a la persona que publico cada servicio para mostrar su nombre en la tabla
  serviciosConProfesional = computed(() => {
    const usuarios = this.usuarios();

    return this.servicios().map(servicio => {
      const profesional = usuarios.find(usuario => usuario.id === servicio.usuarioId);

      return {
        ...servicio,
        nombreProfesional: profesional
          ? `${profesional.nombre} ${profesional.apellido}`
          : 'Profesional sin identificar'
      };
    });
  });

  // La busqueda acepta tanto el nombre del servicio como el del profesional
  serviciosFiltrados = computed(() => {
    const texto = this.busqueda().trim().toLowerCase();

    return this.serviciosConProfesional().filter(servicio =>
      servicio.nombre.toLowerCase().includes(texto) ||
      servicio.nombreProfesional.toLowerCase().includes(texto)
    );
  });

  ngOnInit(): void {
    this.serviciosJson.getServicios().subscribe(datos => {
      this.servicios.set(datos);
    });

    this.serviciosJson.getUsuarios().subscribe(datos => {
      this.usuarios.set(datos);
    });
  }
}