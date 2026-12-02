import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { NgIconComponent, provideIcons } from '@ng-icons/core';
import { heroTrash, heroCheckCircle, heroClock, heroPencilSquare, heroXMark } from '@ng-icons/heroicons/outline';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TaskServices } from '../../services/task-services';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms'; // 👈 ضروري لربط حقول التعديل بـ ngModel

@Component({
  imports: [ RouterLink, NgIconComponent, DatePipe, FormsModule ],
  standalone: true,
  selector: 'app-task-details',
  styleUrl: './task-details.scss',
  templateUrl: './task-details.html',
  providers: [provideIcons({ heroTrash, heroCheckCircle, heroClock, heroPencilSquare, heroXMark })]
})
export class TaskDetails implements OnInit {

  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private taskservices = inject(TaskServices);

  taskId = signal<number | null>(null);

  isEditing = signal<boolean>(false);
  editTitle = signal<string>('');
  editDescription = signal<string>('');

  task = computed(() => {
    const Id = this.taskId();
    if (Id === null) return undefined;
    // مقارنة مرنة == لضمان العثور على العنصر وتجنب مشاكل الـ String والـ Number
    return this.taskservices.tasks().find(t => t.id == Id);
  });


  startEdit(){
    const current = this.task();
    if(current){
      this.editTitle.set(current.title);
      this.editDescription.set(current.description);
      this.isEditing.set(true);
    }
  }

  cancelEdit(){
    this.isEditing.set(false);
  }

  saveEdit(){
    const id = this.taskId();
    const newTitle = this.editTitle();
    const newDescription = this.editDescription();
    if(id !== null){
      this.taskservices.updateTask(id, newTitle, newDescription);
      this.isEditing.set(false);
    }
  }

  deletTask() {
    const id = this.taskId();
    if (id !== null) {
      this.taskservices.deleteTask(id);
      this.router.navigate(['/']); // التوجيه السليم الفوري بعد الحذف
    }
  }

  toggleSave() {
    const id = this.taskId();
    if (id !== null) {
      this.taskservices.toggleTaskStatus(id);
    }
  }

  ngOnInit(): void {
    const taskid = Number(this.route.snapshot.paramMap.get('id'));
    if (!isNaN(taskid)) {
      this.taskId.set(taskid);
    }
  }
}
