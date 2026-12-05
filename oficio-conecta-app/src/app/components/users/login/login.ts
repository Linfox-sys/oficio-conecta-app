import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { Router, RouterLink } from '@angular/router';
import { UsersJson } from '../../../services/users-json';
import { User } from '../../../models/User';

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, MatButtonModule, MatFormFieldModule, MatInputModule],
  selector: 'app-login',
  styleUrl: './login.css',
  templateUrl: './login.html',
})
export class Login {

  private miservicio = inject(UsersJson);
  private router = inject(Router);

  formBuilder = inject(FormBuilder);
  formLogin!: FormGroup;

  ocultarContrasena = true;
  mensajeError = '';
  cargando = false;

  constructor() {}

  ngOnInit(): void {
    this.initForm();
  }

  initForm(): void {
    this.formLogin = this.formBuilder.group({
      cedula: ['', [
        Validators.required,
        Validators.pattern(/^[0-9]{10}$/)
      ]],
      contrasena: ['', [
        Validators.required
      ]]
    });
  }

  alternarContrasena(): void {
    this.ocultarContrasena = !this.ocultarContrasena;
  }

  login(): void {
    if (this.cargando) {
      return;
    }
    this.mensajeError = '';
    if (this.formLogin.invalid) {
      this.formLogin.markAllAsTouched();
      return;
    }

    const data = this.formLogin.value;
    this.cargando = true;

    this.miservicio.getUsers().subscribe({
      next: (users: User[]) => {
        this.cargando = false;
        const usuario = users.find(u =>
          u.cedula === data.cedula &&
          u.contrasena === data.contrasena
        );
        if (!usuario) {
          this.mensajeError =
            'La cédula o la contraseña son incorrectas.';
          return;
        }

        if (!usuario.activo) {
          this.mensajeError =
            'Su cuenta se encuentra inactiva.';
          return;
        }

        alert('Bienvenido, ' + usuario.nombre);
        this.router.navigate(['/inicio']);
      },
      error: () => {
        this.cargando = false;
        this.mensajeError =
          'No se pudo conectar con el servidor.';
      }
    });
  }
}
