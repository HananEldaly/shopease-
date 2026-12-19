import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Reveal } from '../../../shared/directives/reveal';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-hero',
  imports: [RouterLink, Reveal, TranslatePipe],
  templateUrl: './hero.html',
  styleUrl: './hero.css',
})
export class Hero {}