
import { Task, TaskStatus, Priority, SubTask } from '../types';

/**
 * Calcula el progreso de una subtarea considerando sus sub-subtareas recursivamente
 */
const calculateSubtaskProgress = (st: SubTask): number => {
    if (!st.subtasks || st.subtasks.length === 0) {
        return st.completed ? 100 : 0;
    }
    const total = st.subtasks.reduce((acc, sub) => acc + calculateSubtaskProgress(sub), 0);
    return total / st.subtasks.length;
};

/**
 * Calculates a weighted completion percentage for a project based on task priorities,
 * completion status, and due dates.
 */
export const calculateWeightedProgress = (tasks: Task[]): number => {
  if (!tasks || tasks.length === 0) return 0;

  let totalWeightedScore = 0;
  let totalMaxScore = 0;

  const priorityWeights = {
    [Priority.CRITICAL]: 5,
    [Priority.HIGH]: 3,
    [Priority.MEDIUM]: 2,
    [Priority.LOW]: 1,
  };

  const now = new Date();

  tasks.forEach(task => {
    const weight = priorityWeights[task.priority] || 1;
    totalMaxScore += weight * 100;

    let taskCompletion = 0;
    
    if (task.status === TaskStatus.DONE) {
        taskCompletion = 100;
    } 
    else if (task.subtasks && task.subtasks.length > 0) {
        // Cálculo recursivo para soportar sub-subtareas
        const totalSubProgress = task.subtasks.reduce((acc, st) => acc + calculateSubtaskProgress(st), 0);
        taskCompletion = totalSubProgress / task.subtasks.length;
        
        if (task.status === TaskStatus.BLOCKED) {
            taskCompletion *= 0.5;
        }
    } 
    else {
        switch (task.status) {
            case TaskStatus.IN_REVIEW: 
                taskCompletion = 90;
                break;
            case TaskStatus.IN_PROGRESS: 
                taskCompletion = 40;
                break;
            case TaskStatus.BLOCKED:
                taskCompletion = 10;
                break;
            case TaskStatus.TODO:
            default: 
                taskCompletion = 0;
        }
    }

    if (task.status !== TaskStatus.DONE && task.dueDate) {
        const due = new Date(task.dueDate);
        due.setHours(23, 59, 59);
        if (due < now) {
            taskCompletion *= 0.7;
        }
    }

    totalWeightedScore += taskCompletion * weight;
  });

  const rawProgress = totalMaxScore === 0 ? 0 : (totalWeightedScore / totalMaxScore);
  return Math.max(0, Math.min(100, Math.round(rawProgress)));
};

export interface HealthStatus {
    status: 'On Track' | 'At Risk' | 'Off Track' | 'Delayed';
    color: string;
    textColor: string;
    bgColor: string;
}

export const getProjectHealth = (tasks: Task[]): HealthStatus => {
    const now = new Date();
    let overdueCount = 0;
    let criticalOverdue = false;
    let blockedCount = 0;

    tasks.forEach(t => {
        if (t.status === TaskStatus.BLOCKED) blockedCount++;
        
        if (t.status !== TaskStatus.DONE && t.dueDate) {
            const due = new Date(t.dueDate);
            due.setHours(23, 59, 59);
            
            if (due < now) {
                overdueCount++;
                if (t.priority === Priority.CRITICAL) criticalOverdue = true;
            }
        }
    });

    if (criticalOverdue) {
        return { 
            status: 'Off Track', 
            color: 'bg-red-500', 
            textColor: 'text-red-700',
            bgColor: 'bg-red-100'
        };
    }

    if (blockedCount > 2 || overdueCount > 3) {
        return { 
            status: 'Delayed', 
            color: 'bg-orange-500', 
            textColor: 'text-orange-700',
            bgColor: 'bg-orange-100'
        };
    }

    if (overdueCount > 0 || blockedCount > 0) {
        return { 
            status: 'At Risk', 
            color: 'bg-amber-500', 
            textColor: 'text-amber-700',
            bgColor: 'bg-amber-100'
        };
    }

    return { 
        status: 'On Track', 
        color: 'bg-emerald-500', 
        textColor: 'text-emerald-700',
        bgColor: 'bg-emerald-100'
    };
};
