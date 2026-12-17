
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Reveal } from '../../../shared/directives/reveal';

@Component({
  selector: 'app-hero',
  imports: [RouterLink, Reveal],
  templateUrl: './hero.html',
  styleUrl: './hero.css',
})
export class Hero {}
