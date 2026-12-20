import { Injectable } from '@nestjs/common';
import type { CreateTaskDto, TaskPriority } from './dto/create-task.dto.js';

export interface Task {
  id: number;
  title: string;
  description: string;
  priority: TaskPriority;
  createdAt: string;
}

@Injectable()
export class TasksService {
  private tasks: Task[] = [];
  private nextId = 1;

  findAll(): Task[] {
    return this.tasks;
  }

  create(dto: CreateTaskDto): Task {
    const task: Task = {
      id: this.nextId++,
      title: dto.title,
      description: dto.description ?? '',
      priority: dto.priority,
      createdAt: new Date().toISOString(),
    };
    this.tasks.push(task);
    return task;
  }
}
