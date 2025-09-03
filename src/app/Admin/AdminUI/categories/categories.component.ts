// categories.component.ts
import { Component, OnInit } from '@angular/core';
import { Category, CategoryCreate, CategoryUpdate, CategoryFilter } from '../../Models/Category';

@Component({
  selector: 'app-categories',
  standalone: false,
  templateUrl: './categories.component.html',
  styleUrl: './categories.component.css',
})


export class CategoriesComponent implements OnInit {
  categories: Category[] = [];
  filteredCategories: Category[] = [];
  
  // Form states
  isAdding = false;
  editingId: number | null = null;
  isLoading = false;
  
  // Form data
  newCategory: CategoryCreate = { 
    name: '', 
    icon: '', 
    description: '', 
    isActive: true 
  };
  
  editData: Category = { 
    id: 0, 
    name: '', 
    icon: '', 
    description: '', 
    createdAt: new Date(),
    updatedAt: new Date(),
    isActive: true,
    slug: '',
    sortOrder: 0
  };

  // Filters
  filter: CategoryFilter = {
    search: '',
    sortBy: 'sortOrder',
    sortOrder: 'asc'
  };

  ngOnInit() {
    this.loadCategories();
  }

  // ===== CREATE =====
  createCategory() {
    if (this.newCategory.name.trim()) {
      const id = this.getNextId();
      const slug = this.generateSlug(this.newCategory.name);
      const now = new Date();
      
      const category: Category = {
        id,
        ...this.newCategory,
        isActive: this.newCategory.isActive ?? true,
        slug,
        createdAt: now,
        updatedAt: now,
        sortOrder: this.categories.length + 1
      };

      this.categories.push(category);
      this.applyFilters();
      this.resetNewCategoryForm();
      this.showSuccess(`Catégorie "${category.name}" créée avec succès`);
    }
  }

  startAddCategory() {
    this.isAdding = true;
    this.resetNewCategoryForm();
  }

  cancelAddCategory() {
    this.resetNewCategoryForm();
  }

  addCategory() {
    this.createCategory();
  }

  // ===== READ =====
  loadCategories() {
    this.isLoading = true;
    
    // Simulation des données initiales
    this.categories = [
      { 
        id: 1, 
        name: 'Food', 
        icon: '🍽️', 
        description: 'Culinary experiences and local cuisine',
        createdAt: new Date('2024-01-15'),
        updatedAt: new Date('2024-01-15'),
        isActive: true,
        slug: 'food',
        sortOrder: 1,
        color: '#ff6b6b'
      },
      { 
        id: 2, 
        name: 'Walking', 
        icon: '🚶', 
        description: 'City tours and walking adventures',
        createdAt: new Date('2024-01-16'),
        updatedAt: new Date('2024-01-16'),
        isActive: true,
        slug: 'walking',
        sortOrder: 2,
        color: '#4ecdc4'
      },
      { 
        id: 3, 
        name: 'Art', 
        icon: '🎨', 
        description: 'Art galleries and creative workshops',
        createdAt: new Date('2024-01-17'),
        updatedAt: new Date('2024-01-17'),
        isActive: true,
        slug: 'art',
        sortOrder: 3,
        color: '#45b7d1'
      },
      { 
        id: 4, 
        name: 'Photography', 
        icon: '📸', 
        description: 'Photo tours and scenic spots',
        createdAt: new Date('2024-01-18'),
        updatedAt: new Date('2024-01-18'),
        isActive: false,
        slug: 'photography',
        sortOrder: 4,
        color: '#f9ca24'
      },
      { 
        id: 5, 
        name: 'Outdoor', 
        icon: '🏔️', 
        description: 'Nature and outdoor activities',
        createdAt: new Date('2024-01-19'),
        updatedAt: new Date('2024-01-19'),
        isActive: true,
        slug: 'outdoor',
        sortOrder: 5,
        color: '#6c5ce7'
      }
    ];
    
    this.isLoading = false;
    this.applyFilters();
  }

  getCategoryById(id: number): Category | undefined {
    return this.categories.find(cat => cat.id === id);
  }

  getCategoryBySlug(slug: string): Category | undefined {
    return this.categories.find(cat => cat.slug === slug);
  }

  getAllCategories(): Category[] {
    return [...this.categories];
  }


  // ===== UPDATE =====
  updateCategory(id: number, updates: CategoryUpdate) {
    const index = this.categories.findIndex(cat => cat.id === id);
    if (index !== -1) {
      const category = this.categories[index];
      this.categories[index] = {
        ...category,
        ...updates,
        updatedAt: new Date(),
        slug: updates.name ? this.generateSlug(updates.name) : category.slug
      };
      this.applyFilters();
      this.showSuccess(`Catégorie "${this.categories[index].name}" mise à jour`);
    }
  }

  startEditCategory(category: Category) {
    this.editingId = category.id;
    this.editData = { ...category };
  }

  cancelEditCategory() {
    this.editingId = null;
    this.editData = { 
      id: 0, 
      name: '', 
      icon: '', 
      description: '', 
      createdAt: new Date(),
      updatedAt: new Date(),
      isActive: true,
      slug: '',
      sortOrder: 0
    };
  }

  saveEditCategory() {
    if (this.editingId && this.editData.name.trim()) {
      this.updateCategory(this.editingId, {
        name: this.editData.name,
        icon: this.editData.icon,
        description: this.editData.description,
        isActive: this.editData.isActive,
        color: this.editData.color
      });
      this.cancelEditCategory();
    }
  }

  toggleCategoryStatus(id: number) {
    const category = this.getCategoryById(id);
    if (category) {
      this.updateCategory(id, { isActive: !category.isActive });
    }
  }

  reorderCategories(fromIndex: number, toIndex: number) {
    const item = this.categories.splice(fromIndex, 1)[0];
    this.categories.splice(toIndex, 0, item);
    
    // Update sort orders
    this.categories.forEach((cat, index) => {
      cat.sortOrder = index + 1;
      cat.updatedAt = new Date();
    });
    
    this.applyFilters();
  }

  // ===== DELETE =====
  deleteCategory(id: number) {
    const category = this.getCategoryById(id);
    if (category && confirm(`Êtes-vous sûr de vouloir supprimer définitivement la catégorie "${category.name}" ?\n\nCette action est irréversible.`)) {
      this.categories = this.categories.filter(cat => cat.id !== id);
      this.applyFilters();
      this.showSuccess(`Catégorie "${category.name}" supprimée définitivement`);
    }
  }

  softDeleteCategory(id: number) {
    const category = this.getCategoryById(id);
    if (category && confirm(`Désactiver la catégorie "${category.name}" ?\n\nElle sera masquée mais pourra être réactivée.`)) {
      this.updateCategory(id, { isActive: false });
    }
  }

  bulkDeleteCategories(ids: number[]) {
    if (confirm(`Supprimer ${ids.length} catégorie(s) sélectionnée(s) ?`)) {
      this.categories = this.categories.filter(cat => !ids.includes(cat.id));
      this.applyFilters();
      this.showSuccess(`${ids.length} catégorie(s) supprimée(s)`);
    }
  }

  // ===== FILTERS & SEARCH =====
  applyFilters() {
    let filtered = [...this.categories];

    // Filter by active status
    if (this.filter.isActive !== undefined) {
      filtered = filtered.filter(cat => cat.isActive === this.filter.isActive);
    }

    // Search filter
    if (this.filter.search) {
      const search = this.filter.search.toLowerCase();
      filtered = filtered.filter(cat => 
        cat.name.toLowerCase().includes(search) ||
        cat.description.toLowerCase().includes(search) ||
        cat.slug.toLowerCase().includes(search)
      );
    }

    // Sort
    filtered.sort((a, b) => {
      const direction = this.filter.sortOrder === 'desc' ? -1 : 1;
      
      switch (this.filter.sortBy) {
        case 'name':
          return direction * a.name.localeCompare(b.name);
        case 'createdAt':
          return direction * (a.createdAt.getTime() - b.createdAt.getTime());
        case 'sortOrder':
        default:
          return direction * (a.sortOrder - b.sortOrder);
      }
    });

    this.filteredCategories = filtered;
  }

  onSearchChange(search: string) {
    this.filter.search = search;
    this.applyFilters();
  }

  onSortChange(sortBy: 'name' | 'createdAt' | 'sortOrder') {
    if (this.filter.sortBy === sortBy) {
      this.filter.sortOrder = this.filter.sortOrder === 'asc' ? 'desc' : 'asc';
    } else {
      this.filter.sortBy = sortBy;
      this.filter.sortOrder = 'asc';
    }
    this.applyFilters();
  }

  clearFilters() {
    this.filter = {
      search: '',
      sortBy: 'sortOrder',
      sortOrder: 'asc'
    };
    this.applyFilters();
  }

  // ===== STATISTICS =====
  getTotalCategories(): number {
    return this.categories.length;
  }

  getActiveCategories(): number {
    return this.categories.filter(c => c.isActive).length;
  }

  getInactiveCategories(): number {
    return this.categories.filter(c => !c.isActive).length;
  }

  getFilteredCount(): number {
    return this.filteredCategories.length;
  }

  // ===== VALIDATION =====
  validateCategory(category: CategoryCreate | CategoryUpdate): string[] {
    const errors: string[] = [];

    if (category.name && category.name.trim().length < 2) {
      errors.push('Le nom doit contenir au moins 2 caractères');
    }

    if (category.name && this.isDuplicateName(category.name, this.editingId)) {
      errors.push('Une catégorie avec ce nom existe déjà');
    }

    if (category.icon && category.icon.trim().length === 0) {
      errors.push('L\'icône est requise');
    }

    if (category.description && category.description.trim().length < 5) {
      errors.push('La description doit contenir au moins 5 caractères');
    }

    return errors;
  }

  private isDuplicateName(name: string, excludeId?: number | null): boolean {
    return this.categories.some(cat => 
      cat.name.toLowerCase() === name.toLowerCase() && 
      cat.id !== excludeId
    );
  }

  // ===== UTILITY METHODS =====
  private getNextId(): number {
    return this.categories.length > 0 ? Math.max(...this.categories.map(c => c.id)) + 1 : 1;
  }

  private generateSlug(name: string): string {
    return name.toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '') // Remove accents
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .trim();
  }

  private resetNewCategoryForm() {
    this.newCategory = { 
      name: '', 
      icon: '', 
      description: '', 
      isActive: true 
    };
    this.isAdding = false;
  }

  private showSuccess(message: string) {
    // Implement your notification system here
    console.log('✅ SUCCESS:', message);
    // Example: this.notificationService.showSuccess(message);
  }

  private showError(message: string) {
    // Implement your notification system here
    console.error('❌ ERROR:', message);
    // Example: this.notificationService.showError(message);
  }

  // ===== EXPORT/IMPORT =====
  exportCategories(): void {
    const dataStr = JSON.stringify(this.categories, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `localink-categories-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    
    URL.revokeObjectURL(url);
  }

  importCategories(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const importedData = JSON.parse(e.target?.result as string);
          if (Array.isArray(importedData)) {
            this.categories = importedData.map(cat => ({
              ...cat,
              createdAt: new Date(cat.createdAt),
              updatedAt: new Date(cat.updatedAt)
            }));
            this.applyFilters();
            this.showSuccess(`${importedData.length} catégorie(s) importée(s)`);
          }
        } catch (error) {
          this.showError('Erreur lors de l\'importation du fichier');
        }
      };
      reader.readAsText(file);
    }
  }

  // ===== BULK OPERATIONS =====
  selectedCategories: Set<number> = new Set();

  toggleSelection(id: number) {
    if (this.selectedCategories.has(id)) {
      this.selectedCategories.delete(id);
    } else {
      this.selectedCategories.add(id);
    }
  }

  toggleSelectAll() {
    if (this.selectedCategories.size === this.filteredCategories.length) {
      this.selectedCategories.clear();
    } else {
      this.selectedCategories.clear();
      this.filteredCategories.forEach(cat => this.selectedCategories.add(cat.id));
    }
  }

  bulkActivate() {
    const ids = Array.from(this.selectedCategories);
    ids.forEach(id => this.updateCategory(id, { isActive: true }));
    this.selectedCategories.clear();
    this.showSuccess(`${ids.length} catégorie(s) activée(s)`);
  }

  bulkDeactivate() {
    const ids = Array.from(this.selectedCategories);
    ids.forEach(id => this.updateCategory(id, { isActive: false }));
    this.selectedCategories.clear();
    this.showSuccess(`${ids.length} catégorie(s) désactivée(s)`);
  }

  bulkDelete() {
    const ids = Array.from(this.selectedCategories);
    this.bulkDeleteCategories(ids);
    this.selectedCategories.clear();
  }

  // ===== GETTERS FOR TEMPLATE =====
  get hasSelectedCategories(): boolean {
    return this.selectedCategories.size > 0;
  }

  get isAllSelected(): boolean {
    return this.selectedCategories.size === this.filteredCategories.length && this.filteredCategories.length > 0;
  }

  isSelected(id: number): boolean {
    return this.selectedCategories.has(id);
  }
}