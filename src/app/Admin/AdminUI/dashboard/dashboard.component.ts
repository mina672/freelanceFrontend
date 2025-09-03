import { Component, OnInit } from '@angular/core';
import { ProfilesService } from '../../AdminServices/AdminServices/profiles.service';

interface LocalGuide {
  id: number;
  name: string;
  photo: string;
  banner: string;
  headline: string;
  aboutMe: string;
  approvalStatus: 'PENDING' | 'APPROVED' | 'REJECTED';
  badges: any;
  categories: { nameOfActivity: string }[];
  languages: { lang: string }[];
  locations: { locationName: string }[];
  medias: { path: string; description: string }[];
  skills: { name: string }[];
  submissionDate?: Date;
  approvalDate?: Date;
  rejectionReason?: string;
  adminNotes?: string;
  isNew?: boolean; // Flag to mark new profiles from SSE
  showNewAnimation?: boolean; // Flag to control animation
}

@Component({
  selector: 'app-dashboard',
  standalone: false,
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {
  
  selectedStatus: string = 'all';
  allProfiles: LocalGuide[] = [];
  filteredProfiles: LocalGuide[] = [];
  paginatedProfiles: LocalGuide[] = [];
  loading: boolean = true;
  currentPage: number = 1;
  profilesPerPage: number = 6;
  totalPages: number = 1;
  showApprovalModal: boolean = false;
  showRejectionModal: boolean = false;
  selectedProfile: LocalGuide | null = null;
  rejectionReason: string = '';
  adminNotes: string = '';
  pendingCount: number = 0;
  approvedCount: number = 0;
  rejectedCount: number = 0;

  showGalleryModal: boolean = false;
  galleryImages: { path: string; description?: string }[] = [];
  currentGalleryIndex: number = 0;

  toasts: { id: number; message: string; type: 'success' | 'info' | 'warning' | 'error'; show: boolean }[] = [];
  private toastIdCounter = 0;

  constructor(private profile: ProfilesService) {}

  ngOnInit(): void {
    this.requestNotificationPermission();
    this.loadProfilesFromAPI();
    this.subscribeToSSENotifications();
    // Keyboard navigation for gallery
    window.addEventListener('keydown', this.handleKeydown.bind(this));
  }

  ngOnDestroy(): void {
    window.removeEventListener('keydown', this.handleKeydown.bind(this));
  }

  private handleKeydown(ev: KeyboardEvent) {
    if (!this.showGalleryModal) return;
    if (ev.key === 'ArrowRight') this.nextGalleryImage();
    if (ev.key === 'ArrowLeft') this.prevGalleryImage();
    if (ev.key === 'Escape') this.closeGallery();
  }

  private requestNotificationPermission(): void {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission().then(permission => {
        console.log('Notification permission:', permission);
      });
    }
  }

  private loadProfilesFromAPI(): void {
    this.loading = true;
    this.profile.getAllProfiles().subscribe({
      next: (response) => {
        console.log('API Response:', response);
        
        // Handle the response structure from backend
        let profiles = [];
        if (response.status === 'success' && response.data) {
          profiles = response.data;
        } else if (Array.isArray(response)) {
          profiles = response;
        } else {
          console.warn('Unexpected API response format:', response);
          profiles = [];
        }
        
        console.log('Profiles loaded from API:', profiles);
        this.allProfiles = profiles.map((profile: any) => ({
          ...profile,
          submissionDate: profile.submissionDate ? new Date(profile.submissionDate) : new Date(),
          approvalDate: profile.approvalDate ? new Date(profile.approvalDate) : undefined,
          isNew: false, // Existing profiles are not new
          showNewAnimation: false
        }));
        this.filteredProfiles = [...this.allProfiles];
        this.updateStatistics();
        this.updatePagination();
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading profiles:', error);
        this.loading = false;
        // Fallback to empty array if API fails
        this.allProfiles = [];
        this.filteredProfiles = [];
        this.updateStatistics();
        this.updatePagination();
      }
    });
  }

  private subscribeToSSENotifications(): void {
    this.profile.subscribeToNewProfiles().subscribe({
      next: (newProfileData) => {
        console.log('New profile received via SSE:', newProfileData);
        
        // Handle different SSE event formats
        let profile = newProfileData;
        if (newProfileData.Profile) {
          profile = newProfileData.Profile;
        } else if (newProfileData.data) {
          profile = newProfileData.data;
        }
        
        // Add the new profile to the beginning of the array with animation flags
        const formattedProfile: LocalGuide = {
          ...profile,
          submissionDate: profile.submissionDate ? new Date(profile.submissionDate) : new Date(),
          approvalDate: profile.approvalDate ? new Date(profile.approvalDate) : undefined,
          isNew: true, // Mark as new for styling
          showNewAnimation: true // Enable animation
        };
        
        // Check if profile already exists to avoid duplicates
        const existingIndex = this.allProfiles.findIndex(p => p.id === formattedProfile.id);
        if (existingIndex === -1) {
          // Add new profile to the beginning
          this.allProfiles.unshift(formattedProfile);
          this.applyFilters();
          this.updateStatistics();
          
          // Show toast notification
          this.showToast(`🎉 New profile submission: ${formattedProfile.name}`, 'success');
          
          // Remove the "new" animation after 5 seconds
          setTimeout(() => {
            const profileIndex = this.allProfiles.findIndex(p => p.id === formattedProfile.id);
            if (profileIndex !== -1) {
              this.allProfiles[profileIndex].showNewAnimation = false;
              // Keep the isNew flag for a bit longer for styling
              setTimeout(() => {
                if (this.allProfiles[profileIndex]) {
                  this.allProfiles[profileIndex].isNew = false;
                }
              }, 2000);
            }
          }, 5000);
          
        } else {
          // Update existing profile (for status changes)
          const updatedProfile = { ...this.allProfiles[existingIndex], ...formattedProfile };
          this.allProfiles[existingIndex] = updatedProfile;
          this.applyFilters();
          this.updateStatistics();
          
          // Show update notification
          this.showToast(`📝 Profile updated: ${updatedProfile.name}`, 'info');
        }
      },
      error: (error) => {
        console.error('Error receiving SSE notifications:', error);
        this.showToast('❌ Connection to real-time updates lost', 'error');
      }
    });
  }

  private showNotification(message: string): void {
    // Use toast notification instead of browser notification
    this.showToast(message, 'success');
  }

  // Toast notification methods
  showToast(message: string, type: 'success' | 'info' | 'warning' | 'error' = 'info'): void {
    const toast = {
      id: ++this.toastIdCounter,
      message,
      type,
      show: true
    };
    
    this.toasts.push(toast);
    
    // Auto remove after 4 seconds
    setTimeout(() => {
      this.removeToast(toast.id);
    }, 4000);
  }

  removeToast(id: number): void {
    const index = this.toasts.findIndex(t => t.id === id);
    if (index > -1) {
      this.toasts[index].show = false;
      // Remove from array after animation
      setTimeout(() => {
        this.toasts.splice(this.toasts.findIndex(t => t.id === id), 1);
      }, 300);
    }
  }

  GetAllProfiles() {
    // This method is now handled by loadProfilesFromAPI and subscribeToSSENotifications
    // Keeping for backward compatibility but not doing anything
  }

  private loadProfiles(): void {
    // This method has been replaced by loadProfilesFromAPI()
    // Keeping for backward compatibility but redirecting to API call
    this.loadProfilesFromAPI();
  }

  applyFilters(): void {
    this.filteredProfiles = this.allProfiles.filter(profile => {
      const matchesStatus = this.selectedStatus === 'all' || 
        profile.approvalStatus.toLowerCase() === this.selectedStatus.toLowerCase();
      return matchesStatus;
    });
    
    this.updatePagination();
    this.goToPage(1);
  }

  updatePagination(): void {
    this.totalPages = Math.ceil(this.filteredProfiles.length / this.profilesPerPage);
    const startIndex = (this.currentPage - 1) * this.profilesPerPage;
    const endIndex = startIndex + this.profilesPerPage;
    this.paginatedProfiles = this.filteredProfiles.slice(startIndex, endIndex);
  }

  updateStatistics(): void {
    this.pendingCount = this.allProfiles.filter(p => p.approvalStatus === 'PENDING').length;
    this.approvedCount = this.allProfiles.filter(p => p.approvalStatus === 'APPROVED').length;
    this.rejectedCount = this.allProfiles.filter(p => p.approvalStatus === 'REJECTED').length;
  }

  clearFilters(): void {
    this.selectedStatus = 'all';
    this.applyFilters();
  }

  // Approval actions
  openApprovalModal(profile: LocalGuide): void {
    this.selectedProfile = profile;
    this.adminNotes = '';
    this.showApprovalModal = true;
  }

  openRejectionModal(profile: LocalGuide): void {
    this.selectedProfile = profile;
    this.rejectionReason = '';
    this.adminNotes = '';
    this.showRejectionModal = true;
  }

  approveProfile(): void {
    if (this.selectedProfile) {
      this.profile.approveProfile(this.selectedProfile.id, this.adminNotes).subscribe({
        next: (response) => {
          console.log('Profile approved successfully:', response);
          
          // Update local data
          this.selectedProfile!.approvalStatus = 'APPROVED';
          this.selectedProfile!.approvalDate = new Date();
          this.selectedProfile!.adminNotes = this.adminNotes;
          
          this.updateStatistics();
          this.applyFilters();
          this.closeModals();
          
          this.showToast(`Profile approved: ${this.selectedProfile!.name}`, 'success');
        },
        error: (error) => {
          console.error('Error approving profile:', error);
          this.showToast('Error approving profile. Please try again.', 'error');
        }
      });
    }
  }

  rejectProfile(): void {
    if (this.selectedProfile && this.rejectionReason.trim()) {
      this.profile.rejectProfile(this.selectedProfile.id, this.rejectionReason, this.adminNotes).subscribe({
        next: (response) => {
          console.log('Profile rejected successfully:', response);
          
          // Update local data
          this.selectedProfile!.approvalStatus = 'REJECTED';
          this.selectedProfile!.rejectionReason = this.rejectionReason;
          this.selectedProfile!.adminNotes = this.adminNotes;
          
          this.updateStatistics();
          this.applyFilters();
          this.closeModals();
          
          this.showToast(`Profile rejected: ${this.selectedProfile!.name}`, 'warning');
        },
        error: (error) => {
          console.error('Error rejecting profile:', error);
          this.showToast('Error rejecting profile. Please try again.', 'error');
        }
      });
    }
  }

  closeModals(): void {
    this.showApprovalModal = false;
    this.showRejectionModal = false;
    this.selectedProfile = null;
    this.rejectionReason = '';
    this.adminNotes = '';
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

  // Utility methods
  getStatusBadgeClass(status: string): string {
    switch (status.toLowerCase()) {
      case 'approved': return 'status-approved';
      case 'rejected': return 'status-rejected';
      case 'pending': return 'status-pending';
      default: return '';
    }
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

  // Helper methods for template
  getProfileLanguages(profile: LocalGuide): string[] {
    return profile.languages?.map(lang => lang.lang) || [];
  }

  getProfileLocation(profile: LocalGuide): string {
    return profile.locations?.[0]?.locationName || 'No location specified';
  }

  getProfileCategories(profile: LocalGuide): string[] {
    return profile.categories?.map(cat => cat.nameOfActivity) || [];
  }

  getProfileSkills(profile: LocalGuide): string[] {
    return profile.skills?.map(skill => skill.name) || [];
  }

  // Gallery control methods
  openGallery(profile: LocalGuide, startIndex: number = 0): void {
    if (!profile.medias || profile.medias.length === 0) return;
    this.galleryImages = profile.medias.map(m => ({ path: m.path, description: m.description }));
    this.currentGalleryIndex = Math.max(0, Math.min(startIndex, this.galleryImages.length - 1));
    this.showGalleryModal = true;
  }

  // Open gallery with a specific image (covers profile photo/banner or a media)
  openGalleryWithImage(profile: LocalGuide, imagePath: string): void {
    // Build a gallery that includes photo, banner and medias (unique)
    const list: { path: string; description?: string }[] = [];
    const pushIfUnique = (p?: string, desc?: string) => {
      if (!p) return;
      if (!list.find(x => x.path === p)) list.push({ path: p, description: desc });
    };

    pushIfUnique(profile.photo);
    pushIfUnique(profile.banner);
    if (profile.medias && profile.medias.length) {
      profile.medias.forEach(m => pushIfUnique(m.path, m.description));
    }

    // If imagePath isn't in the list, add it at front
    if (!list.find(x => x.path === imagePath)) {
      list.unshift({ path: imagePath });
    }

    this.galleryImages = list;
    const idx = this.galleryImages.findIndex(x => x.path === imagePath);
    this.currentGalleryIndex = idx >= 0 ? idx : 0;
    this.showGalleryModal = true;
  }

  closeGallery(): void {
    this.showGalleryModal = false;
    this.galleryImages = [];
    this.currentGalleryIndex = 0;
  }

  nextGalleryImage(): void {
    if (this.galleryImages.length === 0) return;
    this.currentGalleryIndex = (this.currentGalleryIndex + 1) % this.galleryImages.length;
  }

  prevGalleryImage(): void {
    if (this.galleryImages.length === 0) return;
    this.currentGalleryIndex = (this.currentGalleryIndex - 1 + this.galleryImages.length) % this.galleryImages.length;
  }

  formatDate(date?: Date | string | null): string {
    const d = date ? new Date(date as any) : new Date();
    return d.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  trackByProfileId(index: number, profile: LocalGuide): number {
    return profile.id;
  }

  // Add Math to component for template access
  Math = Math;
}