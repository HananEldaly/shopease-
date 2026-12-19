import { Component } from '@angular/core';
import { Reveal } from '../../../shared/directives/reveal';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-about',
  imports: [Reveal, TranslatePipe],
  templateUrl: './about.html',
  styleUrl: './about.css',
})
export class About {}