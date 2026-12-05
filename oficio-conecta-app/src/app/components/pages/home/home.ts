import { Component } from '@angular/core';
import { Header } from '../../layout/header/header';
import { MatButtonModule } from '@angular/material/button';

@Component({
  imports: [Header, MatButtonModule],
  selector: 'app-home',  
  standalone: true,
  styleUrl: './home.css',
  templateUrl: './home.html',
})
export class Home {}
