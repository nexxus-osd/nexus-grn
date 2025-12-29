
import { supabase } from './supabaseClient';
import { 
  Workspace, Project, Task, FinanceRecord, AccountRecord, 
  InventoryItem, AppRecord, Agent, SoftTechProject, WebsiteRecord, DocItem, IADirectoryItem 
} from '../types';

// --- WORKSPACES ---
export const fetchWorkspaces = async () => {
  const { data, error } = await supabase
    .from('workspaces')
    .select('*')
    .order('created_at', { ascending: true });
  if (error) throw error;
  return data as Workspace[];
};

export const createWorkspace = async (workspace: any) => {
  const dbWorkspace = {
    name: workspace.name,
    modules: workspace.modules,
    color: workspace.color,
    owner_id: workspace.ownerId
  };

  const { data, error } = await supabase
    .from('workspaces')
    .insert(dbWorkspace)
    .select()
    .single();
  if (error) throw error;
  return data as Workspace;
};

export const updateWorkspace = async (id: string, updates: Partial<Workspace>) => {
  const dbUpdates: any = { ...updates };
  if (updates.modules) dbUpdates.modules = updates.modules; // ensure array is passed
  // Remove fields that shouldn't be updated or map them if needed
  
  const { data, error } = await supabase
    .from('workspaces')
    .update(dbUpdates)
    .eq('id', id)
    .select()
    .single();
    
  if (error) throw error;
  return data as Workspace;
};

// --- PROJECTS ---
export const fetchProjects = async (workspaceId: string) => {
  const { data, error } = await supabase
    .from('projects')
    .select('*, tasks(*)') // Fetch projects with their tasks
    .eq('workspace_id', workspaceId)
    .order('created_at', { ascending: false });
  
  if (error) throw error;
  
  // Transform data to match frontend structure where tasks are nested in project
  return data.map((p: any) => ({
    ...p,
    workspaceId: p.workspace_id,
    createdAt: p.created_at,
    tasks: p.tasks.map((t: any) => ({
      ...t,
      projectId: t.project_id,
      dueDate: t.due_date,
      createdAt: t.created_at,
      customFields: t.custom_fields,
    }))
  })) as Project[];
};

export const createProject = async (project: Omit<Project, 'id' | 'tasks'>) => {
  // We need to convert to snake_case for DB insertions
  const dbProject = {
    workspace_id: project.workspaceId,
    title: project.title,
    description: project.description,
    type: project.type,
    status: project.status,
    progress: project.progress,
    budget: project.budget,
    metadata: project.metadata
  };

  const { data, error } = await supabase
    .from('projects')
    .insert(dbProject)
    .select()
    .single();

  if (error) throw error;
  return { ...data, workspaceId: data.workspace_id } as Project;
};

export const updateProject = async (id: string, updates: Partial<Project>) => {
   const dbUpdates: any = { ...updates };
   if (updates.workspaceId) {
     dbUpdates.workspace_id = updates.workspaceId;
     delete dbUpdates.workspaceId;
   }
   // filtering out 'tasks' because they are handled separately or read-only here
   delete dbUpdates.tasks;

   const { data, error } = await supabase
    .from('projects')
    .update(dbUpdates)
    .eq('id', id)
    .select()
    .single();
    
   if (error) throw error;
   return { ...data, workspaceId: data.workspace_id } as Project;
};

export const deleteProject = async (id: string) => {
  const { error } = await supabase.from('projects').delete().eq('id', id);
  if (error) throw error;
};

// --- TASKS ---
export const createTask = async (task: Omit<Task, 'id'>, projectId: string) => {
  const dbTask = {
    project_id: projectId,
    title: task.title,
    status: task.status,
    priority: task.priority,
    assignee: task.assignee,
    subtasks: task.subtasks, // JSONB
    type: task.type,
    due_date: task.dueDate,
    description: task.description,
    comments: task.comments,
    custom_fields: task.customFields,
    attachments: task.attachments,
    sprint: task.sprint
  };

  const { data, error } = await supabase
    .from('tasks')
    .insert(dbTask)
    .select()
    .single();
    
  if (error) throw error;
  return { 
    ...data, 
    projectId: data.project_id, 
    dueDate: data.due_date, 
    customFields: data.custom_fields 
  } as Task;
};

export const updateTask = async (id: string, updates: Partial<Task>) => {
  const dbUpdates: any = { ...updates };
  if (updates.dueDate) {
    dbUpdates.due_date = updates.dueDate;
    delete dbUpdates.dueDate;
  }
  if (updates.customFields) {
    dbUpdates.custom_fields = updates.customFields;
    delete dbUpdates.customFields;
  }
  // Remove updated props that are not columns or are camelCase versions
  delete dbUpdates.id;
  delete dbUpdates.projectId; 
  delete dbUpdates.createdAt; // Schema cache error fix
  delete dbUpdates.dueDate; // Handled above, but ensuring cleanup
  delete dbUpdates.customFields; // Handled above 
  
  const { data, error } = await supabase
    .from('tasks')
    .update(dbUpdates)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return { 
    ...data, 
    projectId: data.project_id, 
    dueDate: data.due_date, 
    customFields: data.custom_fields 
  } as Task;
};

export const deleteTask = async (id: string) => {
  const { error } = await supabase.from('tasks').delete().eq('id', id);
  if (error) throw error;
};

// --- GENERIC GENERIC FETCH FOR OTHER MODULES ---
// Helper to fetch simple tables
export const fetchModuleData = async (table: string, workspaceId: string) => {
  const { data, error } = await supabase
    .from(table)
    .select('*')
    .eq('workspace_id', workspaceId);
  if (error) throw error;
  return data; // Will need mapping in the component
};

// --- FINANCE ---
export const fetchFinanceRecords = async (workspaceId: string) => {
  const raw = await fetchModuleData('finance_records', workspaceId);
  return raw.map((r: any) => ({
    ...r,
    workspaceId: r.workspace_id,
    projectId: r.project_id,
    customFields: r.custom_fields
  })) as FinanceRecord[];
};

export const createFinanceRecord = async (record: Omit<FinanceRecord, 'id'>) => {
  const dbRecord = {
    workspace_id: record.workspaceId,
    concept: record.concept,
    category: record.category,
    amount: record.amount,
    type: record.type,
    date: record.date,
    project_id: record.projectId,
    contact: record.contact,
    custom_fields: record.customFields
  };
  const { data, error } = await supabase.from('finance_records').insert(dbRecord).select().single();
  if (error) throw error;
  return { ...data, workspaceId: data.workspace_id, projectId: data.project_id, customFields: data.custom_fields };
};

export const updateFinanceRecord = async (id: string, updates: Partial<FinanceRecord>) => {
  const dbUpdates: any = { ...updates };
  if(updates.workspaceId) { dbUpdates.workspace_id = updates.workspaceId; delete dbUpdates.workspaceId; }
  if(updates.projectId) { dbUpdates.project_id = updates.projectId; delete dbUpdates.projectId; }
  if(updates.customFields) { dbUpdates.custom_fields = updates.customFields; delete dbUpdates.customFields; }

  const { data, error } = await supabase.from('finance_records').update(dbUpdates).eq('id', id).select().single();
  if (error) throw error;
  return { 
    ...data, 
    workspaceId: data.workspace_id, 
    projectId: data.project_id, 
    customFields: data.custom_fields 
  } as FinanceRecord;
};

export const deleteFinanceRecord = async (id: string) => {
   const { error } = await supabase.from('finance_records').delete().eq('id', id);
   if (error) throw error;
};

// --- ACCOUNTS (CxC/CxP) ---
export const fetchAccounts = async (workspaceId: string) => {
  const raw = await fetchModuleData('accounts', workspaceId);
  return raw.map((a: any) => ({
    ...a,
    workspaceId: a.workspace_id,
    entityName: a.entity_name,
    totalAmount: a.total_amount,
    paidAmount: a.paid_amount,
    dueDate: a.due_date,
    history: a.history // JSONB
  })) as AccountRecord[];
};

export const createAccount = async (account: Omit<AccountRecord, 'id'>) => {
  const dbAccount = {
     workspace_id: account.workspaceId,
     entity_name: account.entityName,
     contact: account.contact,
     concept: account.concept,
     total_amount: account.totalAmount,
     paid_amount: account.paidAmount,
     due_date: account.dueDate,
     status: account.status,
     type: account.type,
     category: account.category,
     history: account.history
  };
  const { data, error } = await supabase.from('accounts').insert(dbAccount).select().single();
  if (error) throw error;
  return { 
     ...data, workspaceId: data.workspace_id, entityName: data.entity_name, 
     totalAmount: data.total_amount, paidAmount: data.paid_amount, dueDate: data.due_date 
  };
};

export const updateAccount = async (id: string, updates: Partial<AccountRecord>) => {
  // Map fields
  const dbUpdates: any = { ...updates };
  
  if (updates.entityName) {
    dbUpdates.entity_name = updates.entityName;
    delete dbUpdates.entityName;
  }
  if (updates.totalAmount !== undefined) {
    dbUpdates.total_amount = updates.totalAmount;
    delete dbUpdates.totalAmount;
  }
  if (updates.paidAmount !== undefined) {
    dbUpdates.paid_amount = updates.paidAmount;
    delete dbUpdates.paidAmount;
  }
  if (updates.dueDate) {
    dbUpdates.due_date = updates.dueDate;
    delete dbUpdates.dueDate;
  }
  if (updates.workspaceId) {
    dbUpdates.workspace_id = updates.workspaceId;
    delete dbUpdates.workspaceId;
  }
  if(updates.history) { dbUpdates.history = updates.history; }
  
  if(updates.category) { dbUpdates.category = updates.category; }

  const { data, error } = await supabase.from('accounts').update(dbUpdates).eq('id', id).select().single();
  if(error) throw error;
  return { 
     ...data, workspaceId: data.workspace_id, entityName: data.entity_name, 
     totalAmount: data.total_amount, paidAmount: data.paid_amount, dueDate: data.due_date 
  };
};

export const deleteAccount = async (id: string) => {
  const { error } = await supabase.from('accounts').delete().eq('id', id);
  if(error) throw error;
};

// --- INVENTORY ---
export const fetchInventoryItems = async (workspaceId: string) => {
  const raw = await fetchModuleData('inventory_items', workspaceId);
  return raw.map((i: any) => ({
    ...i,
    workspaceId: i.workspace_id,
    minQuantity: i.min_quantity,
    purchasePrice: i.purchase_price,
    lastUpdated: i.last_updated,
    customFields: i.custom_fields
  })) as InventoryItem[];
};

export const createInventoryItem = async (item: Omit<InventoryItem, 'id'>) => {
  const dbItem = {
    workspace_id: item.workspaceId,
    sku: item.sku,
    name: item.name,
    brand: item.brand,
    model: item.model,
    year: item.year,
    category: item.category,
    quantity: item.quantity,
    min_quantity: item.minQuantity,
    unit: item.unit,
    purchase_price: item.purchasePrice,
    price: item.price,
    contact: item.contact,
    status: item.status,
    last_updated: item.lastUpdated,
    custom_fields: item.customFields
  };
  const { data, error } = await supabase.from('inventory_items').insert(dbItem).select().single();
  if (error) throw error;
  return {
    ...data,
    workspaceId: data.workspace_id,
    minQuantity: data.min_quantity,
    purchasePrice: data.purchase_price,
    lastUpdated: data.last_updated,
    customFields: data.custom_fields
  } as InventoryItem;
};

export const updateInventoryItem = async (id: string, updates: Partial<InventoryItem>) => {
  const dbUpdates: any = { ...updates };
  if(updates.workspaceId) { dbUpdates.workspace_id = updates.workspaceId; delete dbUpdates.workspaceId; }
  if(updates.minQuantity !== undefined) { dbUpdates.min_quantity = updates.minQuantity; delete dbUpdates.minQuantity; }
  if(updates.purchasePrice !== undefined) { dbUpdates.purchase_price = updates.purchasePrice; delete dbUpdates.purchasePrice; }
  if(updates.lastUpdated) { dbUpdates.last_updated = updates.lastUpdated; delete dbUpdates.lastUpdated; }
  if(updates.customFields) { dbUpdates.custom_fields = updates.customFields; delete dbUpdates.customFields; }

  const { data, error } = await supabase.from('inventory_items').update(dbUpdates).eq('id', id).select().single();
  if(error) throw error;
  return {
    ...data,
    workspaceId: data.workspace_id,
    minQuantity: data.min_quantity,
    purchasePrice: data.purchase_price,
    lastUpdated: data.last_updated,
    customFields: data.custom_fields
  } as InventoryItem;
};

export const deleteInventoryItem = async (id: string) => {
  const { error } = await supabase.from('inventory_items').delete().eq('id', id);
  if (error) throw error;
};

// --- APPS ---
export const fetchApps = async (workspaceId: string) => {
   const raw = await fetchModuleData('app_records', workspaceId);
   return raw.map((a: any) => ({
      ...a,
      workspaceId: a.workspace_id,
      createdAt: a.created_at
   })) as AppRecord[];
};

export const createAppRecord = async (app: Omit<AppRecord, 'id'>) => {
  const dbApp = {
    workspace_id: app.workspaceId,
    name: app.name,
    description: app.description,
    category: app.category,
    status: app.status,
    icon: app.icon,
    version: app.version,
    author: app.author,
    created_at: app.createdAt,
    capabilities: app.capabilities
  };
  const { data, error } = await supabase.from('app_records').insert(dbApp).select().single();
  if (error) throw error;
  return { ...data, workspaceId: data.workspace_id, createdAt: data.created_at } as AppRecord;
};

export const updateAppRecord = async (id: string, updates: Partial<AppRecord>) => {
  const dbUpdates: any = { ...updates };
  if(updates.workspaceId) { dbUpdates.workspace_id = updates.workspaceId; delete dbUpdates.workspaceId; }
  if(updates.createdAt) { dbUpdates.created_at = updates.createdAt; delete dbUpdates.createdAt; }

  const { data, error } = await supabase.from('app_records').update(dbUpdates).eq('id', id).select().single();
  if (error) throw error;
  return { ...data, workspaceId: data.workspace_id, createdAt: data.created_at } as AppRecord;
};

export const deleteAppRecord = async (id: string) => {
  const { error } = await supabase.from('app_records').delete().eq('id', id);
  if (error) throw error;
};

// --- AGENTS ---
export const fetchAgents = async (workspaceId: string) => {
  const raw = await fetchModuleData('agents', workspaceId);
  return raw.map((a: any) => ({
    ...a,
    workspaceId: a.workspace_id
  })) as Agent[];
};

export const createAgent = async (agent: Omit<Agent, 'id'>) => {
  const { data, error } = await supabase.from('agents').insert([{
    workspace_id: agent.workspaceId,
    name: agent.name,
    role: agent.role,
    status: agent.status,
    instruction: agent.instruction,
    model: agent.model,
    icon: agent.icon
  }]).select().single();
  if (error) throw error;
  return { ...data, workspaceId: data.workspace_id } as Agent;
};

export const updateAgent = async (id: string, updates: Partial<Agent>) => {
  const dbUpdates: any = { ...updates };
  if(updates.workspaceId) { dbUpdates.workspace_id = updates.workspaceId; delete dbUpdates.workspaceId; }
  const { data, error } = await supabase.from('agents').update(dbUpdates).eq('id', id).select().single();
  if (error) throw error;
  return { ...data, workspaceId: data.workspace_id } as Agent;
};

export const deleteAgent = async (id: string) => {
  const { error } = await supabase.from('agents').delete().eq('id', id);
  if (error) throw error;
};

// --- WEBSITES ---
export const fetchWebsites = async (workspaceId: string) => {
  const raw = await fetchModuleData('websites', workspaceId);
  return raw.map((w: any) => ({
     ...w,
     workspaceId: w.workspace_id,
     createdAt: w.created_at
  })) as WebsiteRecord[];
};

export const createWebsite = async (web: Omit<WebsiteRecord, 'id'>) => {
  const { data, error } = await supabase.from('websites').insert([{
    workspace_id: web.workspaceId,
    name: web.name,
    url: web.url,
    status: web.status,
    created_at: web.createdAt,
    framework: web.framework,
    hosting: web.hosting
  }]).select().single();
  if (error) throw error;
  return { ...data, workspaceId: data.workspace_id, createdAt: data.created_at } as WebsiteRecord;
};

export const updateWebsite = async (id: string, updates: Partial<WebsiteRecord>) => {
  const dbUpdates: any = { ...updates };
  if(updates.workspaceId) { dbUpdates.workspace_id = updates.workspaceId; delete dbUpdates.workspaceId; }
  if(updates.createdAt) { dbUpdates.created_at = updates.createdAt; delete dbUpdates.createdAt; }
  const { data, error } = await supabase.from('websites').update(dbUpdates).eq('id', id).select().single();
  if (error) throw error;
  return { ...data, workspaceId: data.workspace_id, createdAt: data.created_at } as WebsiteRecord;
};

export const deleteWebsite = async (id: string) => {
  const { error } = await supabase.from('websites').delete().eq('id', id);
  if (error) throw error;
};

// --- DOCS ---
export const fetchDocItems = async (workspaceId: string) => {
  const raw = await fetchModuleData('doc_items', workspaceId);
  return raw.map((d: any) => ({
    ...d,
     workspaceId: d.workspace_id,
     parentId: d.parent_id,
     fileSize: d.file_size,
     updatedAt: d.updated_at
  })) as DocItem[];
};

export const createDocItem = async (item: Omit<DocItem, 'id'>) => {
  const dbItem = {
    workspace_id: item.workspaceId,
    parent_id: item.parentId,
    name: item.name,
    type: item.type,
    content: item.content,
    file_size: item.fileSize,
    extension: item.extension,
    updated_at: item.updatedAt
  };
  const { data, error } = await supabase.from('doc_items').insert(dbItem).select().single();
  if (error) throw error;
  return { 
    ...data, 
    workspaceId: data.workspace_id, 
    parentId: data.parent_id, 
    fileSize: data.file_size, 
    updatedAt: data.updated_at 
  } as DocItem;
};

export const updateDocItem = async (id: string, updates: Partial<DocItem>) => {
  const dbUpdates: any = { ...updates };
  if(updates.workspaceId) { dbUpdates.workspace_id = updates.workspaceId; delete dbUpdates.workspaceId; }
  if(updates.parentId !== undefined) { dbUpdates.parent_id = updates.parentId; delete dbUpdates.parentId; }
  if(updates.fileSize) { dbUpdates.file_size = updates.fileSize; delete dbUpdates.fileSize; }
  if(updates.updatedAt) { dbUpdates.updated_at = updates.updatedAt; delete dbUpdates.updatedAt; }
  
  const { data, error } = await supabase.from('doc_items').update(dbUpdates).eq('id', id).select().single();
  if (error) throw error;
  return { 
    ...data, 
    workspaceId: data.workspace_id, 
    parentId: data.parent_id, 
    fileSize: data.file_size, 
    updatedAt: data.updated_at 
  } as DocItem;
};

export const deleteDocItem = async (id: string) => {
  const { error } = await supabase.from('doc_items').delete().eq('id', id);
  if (error) throw error;
};

// --- SOFT TECH ---
export const fetchSoftTechProjects = async (workspaceId: string) => {
  const raw = await fetchModuleData('soft_tech_projects', workspaceId);
  return raw.map((p: any) => ({
    ...p,
    workspaceId: p.workspace_id,
    name: p.title,
    selectedAgentIds: p.selected_agent_ids,
    createdAt: p.created_at
  })) as SoftTechProject[];
};

export const createSoftTechProject = async (project: Omit<SoftTechProject, 'id'>) => {
  const { data, error } = await supabase.from('soft_tech_projects').insert([{
    workspace_id: project.workspaceId,
    title: project.name,
    description: project.description,
    status: project.status,
    priority: project.priority,
    repo_url: project.repoUrl,
    selected_agent_ids: project.selectedAgentIds,
    created_at: project.createdAt || new Date().toISOString()
  }]).select().single();
  if (error) throw error;
  return { 
    ...data, 
    workspaceId: data.workspace_id, 
    name: data.title,
    selectedAgentIds: data.selected_agent_ids,
    repoUrl: data.repo_url,
    createdAt: data.created_at 
  } as SoftTechProject;
};

export const updateSoftTechProject = async (id: string, updates: Partial<SoftTechProject>) => {
  const dbUpdates: any = { ...updates };
  if(updates.workspaceId) { dbUpdates.workspace_id = updates.workspaceId; delete dbUpdates.workspaceId; }
  if(updates.name) { dbUpdates.title = updates.name; delete dbUpdates.name; }
  if(updates.selectedAgentIds) { dbUpdates.selected_agent_ids = updates.selectedAgentIds; delete dbUpdates.selectedAgentIds; }
  if(updates.repoUrl) { dbUpdates.repo_url = updates.repoUrl; delete dbUpdates.repoUrl; }
  if(updates.createdAt) { dbUpdates.created_at = updates.createdAt; delete dbUpdates.createdAt; }
  
  const { data, error } = await supabase.from('soft_tech_projects').update(dbUpdates).eq('id', id).select().single();
  if (error) throw error;
  return { 
    ...data, 
    workspaceId: data.workspace_id, 
    name: data.title,
    selectedAgentIds: data.selected_agent_ids,
    repoUrl: data.repo_url,
    createdAt: data.created_at 
  } as SoftTechProject;
};

export const deleteSoftTechProject = async (id: string) => {
  const { error } = await supabase.from('soft_tech_projects').delete().eq('id', id);
  if (error) throw error;
};

// --- IA DIRECTORY ---
export const fetchIADirectoryItems = async (workspaceId: string) => {
  const raw = await fetchModuleData('ia_directory_items', workspaceId);
  return raw.map((i: any) => ({
    ...i,
    workspaceId: i.workspace_id,
    isFavorite: i.is_favorite,
    lastUsed: i.last_used
  })) as IADirectoryItem[];
};

export const createIADirectoryItem = async (item: Omit<IADirectoryItem, 'id'>) => {
  const dbItem = {
    workspace_id: item.workspaceId,
    name: item.name,
    url: item.url,
    description: item.description,
    category: item.category,
    tags: item.tags,
    icon: item.icon,
    is_favorite: item.isFavorite,
    last_used: item.lastUsed
  };
  const { data, error } = await supabase.from('ia_directory_items').insert(dbItem).select().single();
  if (error) throw error;
  return { 
    ...data, 
    workspaceId: data.workspace_id, 
    isFavorite: data.is_favorite, 
    lastUsed: data.last_used 
  } as IADirectoryItem;
};

export const updateIADirectoryItem = async (id: string, updates: Partial<IADirectoryItem>) => {
  const dbUpdates: any = { ...updates };
  if(updates.workspaceId) { dbUpdates.workspace_id = updates.workspaceId; delete dbUpdates.workspaceId; }
  if(updates.isFavorite !== undefined) { dbUpdates.is_favorite = updates.isFavorite; delete dbUpdates.isFavorite; }
  if(updates.lastUsed) { dbUpdates.last_used = updates.lastUsed; delete dbUpdates.lastUsed; }

  const { data, error } = await supabase.from('ia_directory_items').update(dbUpdates).eq('id', id).select().single();
  if (error) throw error;
  return { 
    ...data, 
    workspaceId: data.workspace_id, 
    isFavorite: data.is_favorite, 
    lastUsed: data.last_used 
  } as IADirectoryItem;
};

export const deleteIADirectoryItem = async (id: string) => {
  const { error } = await supabase.from('ia_directory_items').delete().eq('id', id);
  if (error) throw error;
};
