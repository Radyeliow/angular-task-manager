import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { taskItem, TaskServices } from '../../services/task-services';
import { RouterLink } from '@angular/router';

@Component({
  imports: [RouterLink],
  standalone: true,
  selector: 'app-task-list',
  styleUrl: './task-list.scss',
  templateUrl: './task-list.html',
})
export class TaskList implements OnInit {

  taskService = inject(TaskServices);

  // 1. سجنال لتخزين نص البحث المكتوب
  searchQuery = signal<string>('');

  filterStatus = signal<'all' | 'completed' | 'active'>('all');

  filteredTasks = computed(() => {
    const query = this.searchQuery().toLowerCase().trim();

    const status = this.filterStatus();

    const allTasks = this.taskService.tasks();

    return allTasks.filter(task =>{
      const matchesQurey = !query ||
      task.title.toLowerCase().includes(query) ||
      (task.description && task.description.toLowerCase().includes(query));

      const matchesStatus = status === 'all' ||
      (status === 'completed' && task.completed) ||
      (status === 'active' && !task.completed);

      return matchesQurey && matchesStatus;

    })
  });

  onSearch(event: Event) {
    const input = event.target as HTMLInputElement;
    this.searchQuery.set(input.value);
  }

  getTask(filter: 'all' | 'completed' | 'active') {
    this.filterStatus.set(filter);
  }

  deleteTask(id: number) {
    this.taskService.deleteTask(id);
  }

  ngOnInit(): void {
    // 👈 تشغيل محرك جلب وتحديث البيانات المركزي فوراً عند فتح التطبيق
    this.taskService.tasks();
  }

  progressPercentage = computed(() => {
    const allTasks = this.taskService.tasks();
    const total = allTasks.length;
    if (total === 0) return 0;
    const completedCount = allTasks.filter(t => t.completed).length;
    return Math.round((completedCount / total) * 100);
  });
}
