import { Component , inject} from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { TaskServices } from '../../services/task-services';



@Component({
  imports: [RouterLink ,RouterLinkActive],
  selector: 'app-nav-bar',
  styleUrl: './nav-bar.scss',
  templateUrl: './nav-bar.html',
})
export class NavBar {

   taskServices = inject(TaskServices);
}
