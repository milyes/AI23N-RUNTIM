let counter = 0;

export function generateId(prefix: string = 'id'): string {
  counter = (counter + 1) % 1000000;
  return `${prefix}-${Date.now()}-${counter}-${Math.random().toString(36).substring(2, 9)}`;
}
