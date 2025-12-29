
export enum TaskStatus {
  TODO = 'Por Hacer',
  IN_PROGRESS = 'En Progreso',
  IN_REVIEW = 'En Revisión',
  BLOCKED = 'Bloqueado',
  DONE = 'Terminado'
}

export enum Priority {
  CRITICAL = 'Crítica',
  HIGH = 'Alta',
  MEDIUM = 'Media',
  LOW = 'Baja'
}

export enum ProjectType {
  GENERIC = 'General',
  EBOOK = 'Ebook',
  ILLUSTRATED_BOOK = 'Libro Ilustrado',
  COLORING_BOOK = 'Libro para Colorear',
  STORYBOOK = 'Storybook',
  MANUAL = 'Manual',
  GAME = 'Juego Educativo/Lúdico',
  DIGITAL_HEALING_GAME = 'Juego de Sanación Digital',
  SOFTWARE = 'Software Development'
}

export type ModuleType = 
  | 'projects' 
  | 'finance' 
  | 'inventory' 
  | 'apps' 
  | 'creative' 
  | 'calendar' 
  | 'docs'
  | 'analytics'
  | 'ia_creative'
  | 'websites'
  | 'agents_squad'
  | 'soft_tech'
  | 'settings'
  | 'laboratory'
  | 'ia_directory';

export interface IADirectoryItem {
  id: string;
  workspaceId: string;
  name: string;
  url: string;
  description: string;
  category: string;
  tags?: string[];
  icon?: string;
  isFavorite: boolean;
  lastUsed?: string;
}

export interface Workspace {
  id: string;
  name: string;
  modules: ModuleType[];
  color: string;
}

export interface SoftTechAgent {
  id: string;
  name: string;
  role: string;
  avatar: string;
  prompt: string;
  icon: string;
  customFields: CustomField[];
}

export interface SoftTechTeam {
  id: string;
  name: string;
  description: string;
  icon: string;
  agentIds: string[];
}

export interface SoftTechProject {
  id: string;
  workspaceId: string;
  name: string;
  description: string;
  selectedAgentIds: string[];
  status: 'Planning' | 'Coding' | 'Testing' | 'Deployed';
  progress: number;
  priority?: string;
  repoUrl?: string;
  createdAt: string;
  roadmap?: {
    phase: string;
    description: string;
    milestones: string[];
  }[];
}

export type DocItemType = 'folder' | 'doc' | 'file';

export interface DocItem {
  id: string;
  workspaceId: string;
  parentId: string | null;
  name: string;
  type: DocItemType;
  content?: string;
  fileSize?: string;
  extension?: string;
  updatedAt: string;
}

export interface SubTask {
  id: string;
  title: string;
  completed: boolean;
  description?: string;
  comments?: string[];
  subtasks?: SubTask[];
}

export interface CustomField {
  id: string;
  name: string;
  value: string;
}

export interface Attachment {
  id: string;
  name: string;
  type: string;
  url?: string;
}

export interface Task {
  id: string;
  title: string;
  status: TaskStatus;
  priority: Priority;
  assignee?: string;
  dependencies?: string[];
  subtasks: SubTask[];
  type?: string;
  dueDate?: string;
  description?: string;
  comments?: string[];
  customFields?: CustomField[];
  attachments?: Attachment[];
  sprint?: string;
}

export interface Project {
  id: string;
  workspaceId?: string;
  title: string;
  type: ProjectType;
  description: string;
  tasks: Task[];
  status: 'Active' | 'Archived' | 'Planned';
  progress: number;
  budget?: number;
  metadata?: Record<string, any>;
}

export interface WebsiteRecord {
  id: string;
  workspaceId: string;
  name: string;
  description?: string;
  url?: string;
  domain?: string;
  framework?: string;
  hosting?: string;
  status: 'Draft' | 'Published' | 'Building';
  sections: {
    id: string;
    type: string;
    content: any;
  }[];
  theme: {
    primaryColor: string;
    secondaryColor: string;
    fontFamily: string;
  };
  createdAt: string;
}

export interface PaymentEntry {
  id: string;
  amount: number;
  date: string;
  note?: string;
}

export interface AccountRecord {
  id: string;
  workspaceId: string;
  entityName: string; 
  contact?: string; 
  concept: string;
  totalAmount: number;
  paidAmount: number;
  dueDate: string;
  status: 'Pending' | 'Partial' | 'Paid';
  type: 'CxC' | 'CxP';
  category?: string;
  history: PaymentEntry[];
}

export interface FinanceRecord {
  id: string;
  workspaceId?: string;
  concept: string;
  contact?: string;
  category: string;
  amount: number;
  type: 'Ingreso' | 'Gasto';
  date: string;
  projectId?: string;
  customFields?: CustomField[];
}

export interface InventoryItem {
  id: string;
  workspaceId: string;
  sku: string;
  name: string;
  brand: string;
  model: string;
  year: number;
  category: string;
  quantity: number;
  minQuantity: number;
  unit: string;
  purchasePrice: number;
  price: number;
  contact?: string;
  status: 'In Stock' | 'Low Stock' | 'Out of Stock';
  lastUpdated: string;
  customFields?: CustomField[];
}

export interface AppRecord {
  id: string;
  workspaceId: string;
  name: string;
  description: string;
  category: string;
  status: 'Live' | 'Building' | 'Testing';
  icon: string;
  version: string;
  author: string;
  createdAt: string;
  capabilities: string[];
}

export interface Agent {
  id: string;
  workspaceId: string;
  name: string;
  role: string;
  status: 'Idle' | 'Thinking' | 'Working';
  instruction: string;
  icon: string;
  model: string;
  capabilities?: string[];
}

export interface PromptControlsProps {
    prompt: string;
    onPromptChange: (value: string) => void;
    onGenerate: () => void;
    isLoading: boolean;
    mode: GenerationMode;
    onModeChange: (mode: GenerationMode) => void;
}

export type GenerationMode = 'logo' | 'icons' | 'art' | 'style-transfer' | 'animation';

export interface GeneratedContentProps {
  contentUrl: string | null;
  contentType: 'image' | 'video';
  isLoading: boolean;
  error?: string | null;
  mode: GenerationMode;
}
