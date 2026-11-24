export interface Project {
  id: string;
  name: string;
  color: string;
  ownerId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProjectInput {
  name: string;
  color: string;
}

export interface ProjectUpdate {
  name?: string;
  color?: string;
}

export const PROJECT_COLORS: { name: string; hex: string }[] = [
  { name: 'Sage', hex: '#526B52' },
  { name: 'Moss', hex: '#648568' },
  { name: 'Ochre', hex: '#C58A43' },
  { name: 'Terracotta', hex: '#C65D56' },
  { name: 'Slate', hex: '#5A6B7C' },
  { name: 'Plum', hex: '#7D637A' },
  { name: 'Stone', hex: '#777C72' },
  { name: 'Pine', hex: '#3B5249' },
];
