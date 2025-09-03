import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { HomeProfilesService, Profile, ProfileResponse } from '../../ClientServices/home-profiles.service';

interface LocalGuide {
  id: number;
  name: string;
  photo: string;
  coverImage?: string;
  headline: string;
  location: string;
  languages: string[];
  rating: number;
  reviewCount: number;
  pricePerHour: number;
  isVerified: boolean;
  isAmbassador: boolean;
  isOnline: boolean;
  isFavorite: boolean;
  category: string;
  specialties: string[];
  responseTime: string;
  totalBookings: number;
  aboutMe?: string;
  approvalStatus?: string;
}

@Component({
  selector: 'app-home-page',
  standalone: false,
  templateUrl: './home-page.component.html',
  styleUrls: ['./home-page.component.css']
})
export class HomePageComponent implements OnInit {
  
  // Search and Filters
  searchLocation: string = '';
  selectedGouvernement: string = '';
  selectedCategory: string = '';
  selectedPriceRange: string = '';
  selectedMinPrice: number = 0;
  selectedMaxPrice: number = 200;
  selectedLanguage: string = '';
  
  // Tunisia Gouvernements
  gouvernements: string[] = [
    'Tunis',
    'Ariana',
    'Ben Arous',
    'Manouba',
    'Nabeul',
    'Zaghouan',
    'Bizerte',
    'Béja',
    'Jendouba',
    'Kef',
    'Siliana',
    'Kairouan',
    'Kasserine',
    'Sidi Bouzid',
    'Sousse',
    'Monastir',
    'Mahdia',
    'Sfax',
    'Gabès',
    'Médenine',
    'Tataouine',
    'Gafsa',
    'Tozeur',
    'Kebili'
  ];
  
  // Data
  allGuides: LocalGuide[] = [];
  filteredGuides: LocalGuide[] = [];
  paginatedGuides: LocalGuide[] = [];
  loading: boolean = true;
  currentPage: number = 1;
  guidesPerPage: number = 3; 
  totalPages: number = 1;

  // Profile modal state
  showProfileModal: boolean = false;
  selectedProfileForModal: (LocalGuide & { banner?: string; aboutMe?: string; experiences?: any[]; reviews?: any[] }) | null = null;

  constructor(
    private router: Router,
    private homeProfilesService: HomeProfilesService
  ) {}

  ngOnInit(): void {
    this.loadGuides();
  }

  private loadGuides(): void {
    this.loading = true;
    
    this.homeProfilesService.getAllProfiles().subscribe({
      next: (response: ProfileResponse) => {
        console.log('API Response:', response);
        
        if (response.status === 'success' && response.data) {
          // Convert API profiles to LocalGuide format
          this.allGuides = response.data
            .filter(profile => profile.approvalStatus === 'APPROVED') // Only show approved profiles
            .map(profile => this.convertProfileToLocalGuide(profile));
          
          this.filteredGuides = [...this.allGuides];
          console.log('Loaded guides:', this.allGuides);
        } else {
          console.error('Failed to fetch profiles:', response);
          this.allGuides = [];
          this.filteredGuides = [];
        }
        
        this.loading = false;
        this.updatePagination();
      },
      error: (error) => {
        console.error('Error fetching profiles:', error);
        this.loading = false;
        // Fallback to empty array or show error message
        this.allGuides = [];
        this.filteredGuides = [];
        this.updatePagination();
      }
    });
  }

  private convertProfileToLocalGuide(profile: Profile): LocalGuide {
    return {
      id: profile.id,
      name: profile.name,
      photo: profile.photo || 'https://randomuser.me/api/portraits/men/1.jpg', // Default photo
      coverImage: profile.banner || this.getDefaultCover(this.getCategoryFromProfile(profile)),
      headline: profile.headline || 'Local guide ready to show you around!',
      location: this.getLocationFromProfile(profile),
      languages: profile.languages?.map(lang => lang.lang) || ['English'],
      rating: this.generateRandomRating(), // Since not in API, generate random
      reviewCount: this.generateRandomReviewCount(),
      pricePerHour: this.generateRandomPrice(),
      isVerified: profile.approvalStatus === 'APPROVED',
      isAmbassador: this.checkIfAmbassador(profile),
      isOnline: Math.random() > 0.5, // Random online status
      isFavorite: false,
      category: this.getCategoryFromProfile(profile),
      specialties: profile.skills?.map(skill => skill.name) || [],
      responseTime: this.generateRandomResponseTime(),
      totalBookings: this.generateRandomBookings(),
      aboutMe: profile.aboutMe,
      approvalStatus: profile.approvalStatus
    };
  }

  private getLocationFromProfile(profile: Profile): string {
    if (profile.locations && profile.locations.length > 0) {
      return profile.locations[0].locationName;
    }
    return 'Tunisia'; // Default location
  }

  private getCategoryFromProfile(profile: Profile): string {
    if (profile.categories && profile.categories.length > 0) {
      return profile.categories[0].nameOfActivity;
    }
    return 'Culture'; // Default category
  }

  private checkIfAmbassador(profile: Profile): boolean {
    // Check if profile has ambassador badge or multiple categories
    return profile.categories?.length > 2 || false;
  }

  // Helper methods to generate random data for fields not in API
  private generateRandomRating(): number {
    return Math.round((Math.random() * 1.5 + 3.5) * 10) / 10; // 3.5-5.0 range
  }

  private generateRandomReviewCount(): number {
    return Math.floor(Math.random() * 200) + 10; // 10-210 range
  }

  private generateRandomPrice(): number {
    return Math.floor(Math.random() * 50) + 20; // 20-70 range
  }

  private generateRandomResponseTime(): string {
    const times = ['< 30 min', '< 1 hour', '< 2 hours', '< 3 hours'];
    return times[Math.floor(Math.random() * times.length)];
  }

  private generateRandomBookings(): number {
    return Math.floor(Math.random() * 400) + 50; // 50-450 range
  }

  onLocationSearch(): void {
    this.applyFilters();
  }

  applyFilters(): void {
    this.filteredGuides = this.allGuides.filter(guide => {
      const matchesLocation = !this.searchLocation || 
        guide.location.toLowerCase().includes(this.searchLocation.toLowerCase());

      const matchesGouvernement = !this.selectedGouvernement || 
        guide.location.toLowerCase().includes(this.selectedGouvernement.toLowerCase());

      const matchesCategory = !this.selectedCategory || 
        guide.category.toLowerCase().includes(this.selectedCategory.toLowerCase());
      
      const matchesPrice = guide.pricePerHour >= this.selectedMinPrice && 
                          guide.pricePerHour <= this.selectedMaxPrice;
      
      const matchesLanguage = !this.selectedLanguage || 
        guide.languages.some(lang => lang.toLowerCase().includes(this.selectedLanguage.toLowerCase()));

      return matchesLocation && matchesGouvernement && matchesCategory && matchesPrice && matchesLanguage;
    });
    
    this.currentPage = 1;
    this.updatePagination();
  }

  updatePagination(): void {
    this.totalPages = Math.ceil(this.filteredGuides.length / this.guidesPerPage);
    const startIndex = (this.currentPage - 1) * this.guidesPerPage;
    const endIndex = startIndex + this.guidesPerPage;
    this.paginatedGuides = this.filteredGuides.slice(startIndex, endIndex);
  }

  clearFilters(): void {
    this.searchLocation = '';
    this.selectedGouvernement = '';
    this.selectedCategory = '';
    this.selectedMinPrice = 0;
    this.selectedMaxPrice = 200;
    this.selectedLanguage = '';
    this.applyFilters();
  }

  removeFilter(filterType: string): void {
    switch(filterType) {
      case 'gouvernement':
        this.selectedGouvernement = '';
        break;
      case 'category':
        this.selectedCategory = '';
        break;
      case 'price':
        this.selectedMinPrice = 0;
        this.selectedMaxPrice = 200;
        break;
      case 'language':
        this.selectedLanguage = '';
        break;
    }
    this.applyFilters();
  }

  hasActiveFilters(): boolean {
    return !!(this.selectedGouvernement ||
             this.selectedCategory || 
             this.selectedMinPrice > 0 || 
             this.selectedMaxPrice < 200 || 
             this.selectedLanguage);
  }

  // Pagination methods
  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.updatePagination();
    }
  }

  getPageNumbers(): number[] {
    const pages: number[] = [];
    const maxVisiblePages = 5;
    let startPage = Math.max(1, this.currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(this.totalPages, startPage + maxVisiblePages - 1);
    
    if (endPage - startPage + 1 < maxVisiblePages) {
      startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }
    
    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }
    
    return pages;
  }

  // Helper methods for new design
  getDefaultCover(category: string): string {
    const covers: { [key: string]: string } = {
      'Walking': 'https://images.unsplash.com/photo-1539650116574-75c0c6d73f6d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
      'Food': 'https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
      'Art': 'https://images.unsplash.com/photo-1541961017774-22349e4a1262?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
      'Outdoor': 'https://images.unsplash.com/photo-1509316785289-025f5b846b35?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
      'Photography': 'https://images.unsplash.com/photo-1516178761649-e3b00b3e9603?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
      'Culture': 'https://images.unsplash.com/photo-1539650116574-75c0c6d73f6d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
    };
    return covers[category] || covers['Walking'];
  }

  // Navigation methods
  viewProfile(guideId: number): void {
    // Open modal instead of navigating
    const guide = this.allGuides.find(g => g.id === guideId);
    if (guide) {
      this.openProfileModal(guide);
    }
  }

  contactGuide(guideId: number): void {
    // Implement contact functionality
    console.log('Contacting guide:', guideId);
  }

  toggleFavorite(guideId: number): void {
    const guide = this.allGuides.find(g => g.id === guideId);
    if (guide) {
      guide.isFavorite = !guide.isFavorite;
    }
  }

  // Add Math to component for template access
  Math = Math;

  // Utility methods
  trackByGuideId(index: number, guide: LocalGuide): number {
    return guide.id;
  }

  getLanguageFlag(language: string): string {
    const flags: { [key: string]: string } = {
      'English': '🇺🇸',
      'French': '🇫🇷',
      'Arabic': '🇹🇳',
      'Spanish': '🇪🇸',
      'German': '🇩🇪',
      'Italian': '🇮🇹'
    };
    return flags[language] || '🌐';
  }

  getStarArray(rating: number): number[] {
    return Array(5).fill(0).map((_, i) => i + 1);
  }

  // Modal helpers
  openProfileModal(guide: LocalGuide): void {
    // Build an extended profile object for modal with some demo content if missing
    this.selectedProfileForModal = {
      ...guide,
      banner: 'assets/default-banner.jpg',
      aboutMe: guide.headline || 'Passionate local guide ready to show you the best experiences!',
      experiences: [
        { title: 'City Tour', duration: '2 hours', price: guide.pricePerHour },
      ],
      reviews: [
        { name: 'John D.', rating: Math.round(guide.rating || 5), text: 'Amazing experience!', date: '2 weeks ago' }
      ]
    };
    this.showProfileModal = true;
  }

  closeProfileModal(): void {
    this.showProfileModal = false;
    this.selectedProfileForModal = null;
  }

  preventModalClose(event: Event): void {
    event.stopPropagation();
  }
}
