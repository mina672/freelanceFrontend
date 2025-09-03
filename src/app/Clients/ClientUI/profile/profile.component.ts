import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Subscription } from 'rxjs';
import { ProfileStorageService } from '../../ClientServices/profile-storage.service';

interface UserProfile {
  firstName: string;
  profilePhoto: File | null;
  bannerImage: File | null;
  headline: string;
  aboutMe: string;
  language: string;
  location: string;
  mediaGallery: {file: File, description: string}[];
  skills: string[];
  interests: string[];
  status: 'pending' | 'approved' | 'rejected';
  submittedAt: string;
}

@Component({
  selector: 'app-profile',
  standalone: false,
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.css'
})
export class ProfileComponent implements OnInit, OnDestroy {
  userProfile: UserProfile | null = null;
  isProfileLocked = false; 
  profilePhotoUrl: string = '';
  bannerImageUrl: string = '';
  showEditProfileModal = false;
  profileForm!: FormGroup;
  isSaving = false;
  showApprovedBanner = false; // Flag to control approved banner visibility


  private profileSubscription: Subscription = new Subscription();
  private statusSubscription: Subscription = new Subscription();
  
  constructor(
    private fb: FormBuilder,
    private profileStorage: ProfileStorageService
  ) {}

  ngOnInit() {
    this.subscribeToProfile();
    this.initializeProfileForm();
  }
  
  ngOnDestroy() {
    if (this.profileSubscription) {
      this.profileSubscription.unsubscribe();
    }
    if (this.statusSubscription) {
      this.statusSubscription.unsubscribe();
    }
    // Disconnect from profile status updates
    this.profileStorage.disconnectFromProfileStatusUpdates();
  }

  subscribeToProfile() {
    this.profileSubscription = this.profileStorage.getProfile$().subscribe(profile => {
      console.log('Profile component received profile update:', profile?.id, profile?.approvalStatus);
      if (profile) {
        const previousStatus = this.userProfile?.status;
        this.userProfile = this.convertToUserProfile(profile);
        this.isProfileLocked = profile.approvalStatus === 'PENDING';
        console.log('Profile component: isProfileLocked set to', this.isProfileLocked, 'based on status', profile.approvalStatus);
        
        // Handle status change from pending to approved
        if (previousStatus === 'pending' && this.userProfile.status === 'approved') {
          this.showApprovedBanner = true;
          // Hide the approved banner after 5 seconds
          setTimeout(() => {
            this.showApprovedBanner = false;
          }, 5000);
        }
        
        this.setImageUrls();
        
        // Subscribe to status updates for this specific profile
        this.subscribeToProfileStatusUpdates(profile.id);
      } else {
        this.createDemoProfile();
      }
    });
  }

  subscribeToProfileStatusUpdates(profileId: number) {
    // Unsubscribe from previous status subscription if any
    if (this.statusSubscription) {
      this.statusSubscription.unsubscribe();
    }

    this.statusSubscription = this.profileStorage.subscribeToProfileStatusUpdates(profileId)
      .subscribe({
        next: (statusUpdate) => {
          console.log('Profile status update received in component:', statusUpdate);
          
          // Show notification to user about status change
          this.handleStatusUpdate(statusUpdate);
        },
        error: (error) => {
          console.error('Error in profile status subscription:', error);
        }
      });
  }

  handleStatusUpdate(statusUpdate: any) {
    const message = statusUpdate.message || statusUpdate.data || 'Your profile status has been updated';
    const status = statusUpdate.status || statusUpdate.approvalStatus;
    
    // Create a user-friendly notification based on status
    let notificationMessage = '';
    let notificationClass = '';
    
    switch (status?.toUpperCase()) {
      case 'APPROVED':
        notificationMessage = '🎉 Congratulations! Your profile has been approved and is now active!';
        notificationClass = 'status-approved';
        this.isProfileLocked = false;
        break;
      case 'REJECTED':
        notificationMessage = '❌ Your profile submission was rejected. Please contact support for more information.';
        notificationClass = 'status-rejected';
        this.isProfileLocked = true;
        break;
      case 'PENDING':
        notificationMessage = '⏳ Your profile is under review. Please wait for admin approval.';
        notificationClass = 'status-pending';
        this.isProfileLocked = true;
        break;
      default:
        notificationMessage = message;
        notificationClass = 'status-info';
    }
    
    // Show notification (you can replace this with a toast service)
    this.showStatusNotification(notificationMessage, notificationClass);
  }

  showStatusNotification(message: string, className: string) {
    // Simple notification - you can enhance this with a toast service
    const notification = document.createElement('div');
    notification.className = `status-notification ${className}`;
    notification.textContent = message;
    notification.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: white;
      border-radius: 8px;
      padding: 16px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      z-index: 1000;
      max-width: 400px;
      font-family: Inter, sans-serif;
      border-left: 4px solid var(--accent-color, #e07a5f);
    `;
    
    document.body.appendChild(notification);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
      if (notification.parentNode) {
        notification.parentNode.removeChild(notification);
      }
    }, 5000);
  }

  convertToUserProfile(profile: any): UserProfile {
    console.log('Converting profile to UserProfile:', profile.approvalStatus);
    const converted = {
      firstName: profile.fullName || '',
      profilePhoto: null, // These will be loaded as URLs, not File objects
      bannerImage: null,
      headline: profile.bio || '',
      aboutMe: profile.description || '',
      language: profile.languages?.join(', ') || '',
      location: `${profile.city || ''}, ${profile.country || ''}`.replace(/^, |, $/, ''),
      mediaGallery: profile.media?.map((m: any) => ({ file: null, description: m.url })) || [],
      skills: profile.skills || [],
      interests: profile.interests || [],
      status: profile.approvalStatus?.toLowerCase() as 'pending' | 'approved' | 'rejected' || 'pending',
      submittedAt: profile.createdAt || new Date().toISOString()
    };
    console.log('Converted UserProfile status:', converted.status);
    return converted;
  }

  setImageUrls() {
    if (this.userProfile) {
      const storedProfile = this.profileStorage.getProfile();
      if (storedProfile) {
        this.profilePhotoUrl = storedProfile.photo || '';
        this.bannerImageUrl = storedProfile.banner || '';
      }
    }
  }
  createDemoProfile() {
    // Create a demo profile to show the structure
    this.userProfile = {
      firstName: 'Demo User',
      profilePhoto: null,
      bannerImage: null,
      headline: 'Welcome! Please complete your signup to see your profile.',
      aboutMe: 'Complete your registration to unlock your profile features.',
      language: '',
      location: '',
      mediaGallery: [],
      skills: [],
      interests: [],
      status: 'pending', 
      submittedAt: new Date().toISOString()
    };
    this.isProfileLocked = true;
  }

  getFileUrl(file: File | null | undefined): string {
    if (!file) return '';
    return URL.createObjectURL(file);
  }

  getStatusMessage(): string {
    if (!this.userProfile) return '';
    
    switch (this.userProfile.status) {
      case 'pending':
        return 'Your profile will be open after admin accepts your request';
      case 'approved':
        return 'Your profile is now active!';
      case 'rejected':
        return 'Your profile submission was rejected. Please contact support.';
      default:
        return '';
    }
  }

  getStatusClass(): string {
    if (!this.userProfile) return '';
    
    switch (this.userProfile.status) {
      case 'pending':
        return 'status-pending';
      case 'approved':
        return 'status-approved';
      case 'rejected':
        return 'status-rejected';
      default:
        return '';
    }
  }

  // Profile Modal Methods
  initializeProfileForm(): void {
    this.profileForm = this.fb.group({
      firstName: [this.userProfile?.firstName || '', [Validators.required]],
      headline: [this.userProfile?.headline || '', [Validators.required]],
      aboutMe: [this.userProfile?.aboutMe || '', [Validators.required]],
      location: [this.userProfile?.location || '', [Validators.required]],
      language: [this.userProfile?.language || '', [Validators.required]],
      skillsInput: [this.userProfile?.skills?.join(', ') || ''],
      interestsInput: [this.userProfile?.interests?.join(', ') || '']
    });
  }

  openEditProfileModal(): void {
    // Reset the form with current values
    this.initializeProfileForm();
    this.showEditProfileModal = true;
  }

  closeEditProfileModal(event: MouseEvent): void {
    event.preventDefault();
    this.showEditProfileModal = false;
  }

  onProfilePhotoSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length) {
      const file = input.files[0];
      this.userProfile!.profilePhoto = file;
      this.profilePhotoUrl = URL.createObjectURL(file);
    }
  }

  onBannerImageSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length) {
      const file = input.files[0];
      this.userProfile!.bannerImage = file;
      this.bannerImageUrl = URL.createObjectURL(file);
    }
  }

  saveProfileChanges(): void {
    if (this.profileForm.invalid) {
      return;
    }

    this.isSaving = true;

    // Extract comma-separated values into arrays
    const skillsInput = this.profileForm.get('skillsInput')?.value || '';
    const interestsInput = this.profileForm.get('interestsInput')?.value || '';
    
    const skills = skillsInput.split(',')
      .map((skill: string) => skill.trim())
      .filter((skill: string) => skill.length > 0);
    
    const interests = interestsInput.split(',')
      .map((interest: string) => interest.trim())
      .filter((interest: string) => interest.length > 0);

    // Update the user profile
    if (this.userProfile) {
      this.userProfile = {
        ...this.userProfile,
        firstName: this.profileForm.value.firstName,
        headline: this.profileForm.value.headline,
        aboutMe: this.profileForm.value.aboutMe,
        location: this.profileForm.value.location,
        language: this.profileForm.value.language,
        skills: skills,
        interests: interests
      };

      // Update the stored profile
      const currentProfile = this.profileStorage.getProfile();
      if (currentProfile) {
        const updatedProfile = {
          ...currentProfile,
          fullName: this.profileForm.value.firstName,
          bio: this.profileForm.value.headline,
          description: this.profileForm.value.aboutMe,
          languages: this.profileForm.value.language.split(',').map((l: string) => l.trim()),
          skills: skills,
          interests: interests,
          location: this.profileForm.value.location
        };

        this.profileStorage.updateProfile(updatedProfile);
      }

      // Simulate save delay and close modal
      setTimeout(() => {
        this.isSaving = false;
        this.showEditProfileModal = false;
      }, 1500);
    }
  }
}
