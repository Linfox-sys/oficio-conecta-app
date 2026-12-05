import { ChangeDetectorRef, Component, computed, ElementRef, inject, signal, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { forkJoin } from 'rxjs';
import { User } from '../../../models/User';
import { Oficio } from '../../../models/Oficio';
import { UsersJson } from '../../../services/users-json';
import { UserForm } from '../user-form/user-form';

declare const bootstrap: any;


@Component({
  imports: [UserForm],
  selector: 'app-crud-users',
  styleUrl: './crud-users.css',
  templateUrl: './crud-users.html',
})
export class CrudUsers {

  users = signal<User[]>([]);
  oficios = signal<Oficio[]>([]);


  // RELACIONAR USUARIOS CON OFICIOS

  usersWithOficio = computed(() => {

    return this.users().map((user) => {

      const oficio = this.oficios().find(
        (o) => o.id === user.oficioId
      );

      return {
        ...user,
        oficioNombre: oficio ? oficio.nombre : 'Sin oficio'
      };

    });

  });


  // INYECCIÓN DE SERVICIOS

  private miservicio = inject(UsersJson);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);


  // VARIABLES DEL MODAL Y FORMULARIO

  editingId: number | null = null;
  selectedUser: User | null = null;
  modalRef: any;

  guardando = false;
  cargando = false;


  constructor() {}


  ngOnInit(): void {

    this.loadUsers();

    this.miservicio.getOficios().subscribe({

      next: (data: Oficio[]) => {
        this.oficios.set(data);
      },

      error: () => {
        alert('Error al cargar los oficios');
      }

    });

  }


  // REFERENCIA AL MODAL

  @ViewChild('userModalRef')
  modalElement!: ElementRef;


  // REFERENCIA AL COMPONENTE FORMULARIO

  @ViewChild(UserForm)
  userForm!: UserForm;


  ngAfterViewInit(): void {

    this.modalRef = new bootstrap.Modal(
      this.modalElement.nativeElement,
      {
        backdrop: 'static',
        keyboard: false
      }
    );

  }


  // CARGAR USUARIOS

  loadUsers(): void {

    this.cargando = true;

    this.miservicio.getUsers().subscribe({

      next: (data: User[]) => {

        this.users.set(data);
        this.cargando = false;

      },

      error: () => {

        this.cargando = false;
        alert('Error al cargar los usuarios');

      }

    });

  }


  // BUSCAR USUARIOS

  search(busq: HTMLInputElement): void {

    const parametro = busq.value.toLowerCase().trim();

    this.miservicio.searchUsers(parametro).subscribe({

      next: (data: User[]) => {
        this.users.set(data);
      },

      error: () => {
        alert('Error al buscar usuarios');
      }

    });

  }


  // LIMPIAR BÚSQUEDA

  clearSearch(busq: HTMLInputElement): void {

    busq.value = '';
    this.loadUsers();

  }


  // ELIMINAR USUARIO

  delete(user: User): void {

    if (user.id == null) {
      return;
    }

    const confirmado = confirm(
      `¿Está seguro de eliminar al usuario ${user.nombre} ${user.apellido}?`
    );

    if (confirmado) {

      this.miservicio.deleteUser(user.id).subscribe({

        next: () => {

          alert('Usuario eliminado exitosamente');

          this.users.update((lista) =>
            lista.filter((u) => u.id !== user.id)
          );

        },

        error: () => {
          alert('Error al eliminar el usuario');
        }

      });

    }

  }


  // VISUALIZAR DETALLE DEL USUARIO

  view(id: number | undefined): void {

    if (id != null) {

      this.router.navigate([
        '/administracion/usuarios',
        id
      ]);

    }

  }


  // ABRIR FORMULARIO DE NUEVO USUARIO

  openNew(): void {

    this.editingId = null;
    this.selectedUser = null;

    // Actualizar los inputs del formulario hijo
    this.cdr.detectChanges();

    // Reiniciar formulario
    this.userForm.resetForm();

    // Abrir modal
    this.modalRef.show();

  }


  // ABRIR FORMULARIO PARA EDITAR USUARIO

  openEdit(user: User): void {

    if (user.id == null) {
      return;
    }

    this.editingId = user.id;
    this.selectedUser = { ...user };

    // Actualizar los inputs del formulario hijo
    this.cdr.detectChanges();

    // Cargar los datos del usuario
    this.userForm.resetForm();

    // Abrir modal
    this.modalRef.show();

  }


  // CERRAR MODAL

  closeModal(): void {

    if (!this.guardando) {
      this.modalRef.hide();
    }

  }


  // GUARDAR USUARIO (NUEVO O EDITADO)

  save(data: User): void {

    if (this.guardando) {
      return;
    }

    this.guardando = true;

    const id = this.editingId ?? undefined;


    // VERIFICAR CÉDULA Y CORREO DUPLICADOS

    forkJoin([

      this.miservicio.existsCedula(data.cedula, id),

      this.miservicio.existsCorreo(data.correo, id)

    ]).subscribe({

      next: ([cedulaExiste, correoExiste]) => {

        if (cedulaExiste) {

          alert('La cédula ya se encuentra registrada');
          this.guardando = false;

          return;

        }

        if (correoExiste) {

          alert('El correo ya se encuentra registrado');
          this.guardando = false;

          return;

        }


        if (id != null) {

          // ACTUALIZAR USUARIO

          const dataConId = {
            ...data,
            id: id
          };

          this.miservicio.updateUser(dataConId).subscribe({

            next: () => {

              this.guardando = false;
              this.loadUsers();
              this.modalRef.hide();

              alert('Usuario actualizado exitosamente');

            },

            error: () => {

              this.guardando = false;

              alert('Error al actualizar el usuario');

            }

          });

        } else {

          // CREAR USUARIO

          this.miservicio.addUser(data).subscribe({

            next: () => {

              this.guardando = false;
              this.loadUsers();
              this.modalRef.hide();

              alert('Usuario creado exitosamente');

            },

            error: () => {

              this.guardando = false;

              alert('Error al crear el usuario');

            }

          });

        }

      },

      error: () => {

        this.guardando = false;

        alert('Error al verificar los datos del usuario');

      }

    });

  }


  // LIBERAR EL MODAL

  ngOnDestroy(): void {

    this.modalRef?.dispose();

  }

}
