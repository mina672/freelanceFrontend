import { Injectable, NgZone } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { environment } from '../../../environments/environment.prod';

export interface StoredProfile {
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
  createdAt?: string;
  updatedAt?: string;
}

@Injectable({
  providedIn: 'root'
})
export class ProfileStorageService {
  private readonly PROFILE_KEY = 'userProfile';
  private readonly AUTH_KEY = 'isAuthenticated';
  private apiUrl = `${environment.apiUrl}`;
  
  private profileSubject = new BehaviorSubject<StoredProfile | null>(this.getStoredProfile());
  public profile$ = this.profileSubject.asObservable();
  private statusEventSource?: EventSource;

  constructor(private zone: NgZone) {
    // Listen for storage changes from other tabs
    window.addEventListener('storage', (e) => {
      if (e.key === this.PROFILE_KEY) {
        this.profileSubject.next(this.getStoredProfile());
      }
    });
  }

  setProfile(profileData: any): void {
    try {
      const profile = profileData.Profile || profileData;
      
      const normalizedProfile: StoredProfile = {
        id: profile.id,
        name: profile.name,
        photo: profile.photo,
        banner: profile.banner,
        headline: profile.headline,
        aboutMe: profile.aboutMe,
        approvalStatus: profile.approvalStatus,
        badges: profile.badges,
        categories: profile.categories || [],
        languages: profile.languages || [],
        locations: profile.locations || [],
        medias: profile.medias || [],
        skills: profile.skills || [],
        createdAt: profile.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      localStorage.setItem(this.PROFILE_KEY, JSON.stringify(normalizedProfile));
      localStorage.setItem(this.AUTH_KEY, 'true');
      
      this.profileSubject.next(normalizedProfile);
      
      console.log('Profile stored successfully:', normalizedProfile);
      
      if (normalizedProfile.approvalStatus === 'PENDING') {
        console.log('Profile is pending - status updates will be available via subscribeToProfileStatusUpdates()');
      }
    } catch (error) {
      console.error('Error storing profile:', error);
    }
  }

  getProfile(): StoredProfile | null {
    return this.profileSubject.value;
  }

  getProfile$(): Observable<StoredProfile | null> {
    return this.profile$;
  }

  isAuthenticated(): boolean {
    return localStorage.getItem(this.AUTH_KEY) === 'true' && this.getStoredProfile() !== null;
  }

  updateProfile(updates: Partial<StoredProfile>): void {
    const currentProfile = this.getProfile();
    if (currentProfile) {
      const updatedProfile = {
        ...currentProfile,
        ...updates,
        updatedAt: new Date().toISOString()
      };
      this.setProfile(updatedProfile);
    }
  }

  clearProfile(): void {
    localStorage.removeItem(this.PROFILE_KEY);
    localStorage.removeItem(this.AUTH_KEY);
    this.profileSubject.next(null);
    console.log('Profile cleared');
  }

  getProfileId(): number | null {
    const profile = this.getProfile();
    return profile ? profile.id : null;
  }

  getApprovalStatus(): string | null {
    const profile = this.getProfile();
    return profile ? profile.approvalStatus : null;
  }

  getProfileLanguages(): string[] {
    const profile = this.getProfile();
    return profile ? profile.languages.map(lang => lang.lang) : [];
  }

  getProfileLocation(): string {
    const profile = this.getProfile();
    return profile && profile.locations.length > 0 
      ? profile.locations[0].locationName 
      : 'No location specified';
  }

  getProfileCategories(): string[] {
    const profile = this.getProfile();
    return profile ? profile.categories.map(cat => cat.nameOfActivity) : [];
  }

  getProfileSkills(): string[] {
    const profile = this.getProfile();
    return profile ? profile.skills.map(skill => skill.name) : [];
  }

  // Private helper to get stored profile
  private getStoredProfile(): StoredProfile | null {
    try {
      const stored = localStorage.getItem(this.PROFILE_KEY);
      return stored ? JSON.parse(stored) : null;
    } catch (error) {
      console.error('Error parsing stored profile:', error);
      return null;
    }
  }

  // Subscribe to profile status updates
  subscribeToProfileStatusUpdates(profileId: number): Observable<any> {
    return new Observable(observer => {
      // Close existing connection if any
      if (this.statusEventSource) {
        this.statusEventSource.close();
      }

      this.statusEventSource = new EventSource(`${this.apiUrl}/profiles/${profileId}/status`);

      this.statusEventSource.addEventListener('profile-status', (event: MessageEvent) => {
        this.zone.run(() => {
          try {
            const data = JSON.parse(event.data);
            console.log('Profile status update received:', data);
            
              let status = data.status || data.approvalStatus;
              if (!status && data.message && typeof data.message === 'string') {
                status = this.inferStatusFromMessage(data.message);
                console.log('Inferred status from message:', data.message, '→', status);
              }

              const currentProfile = this.getProfile();
              console.log('Current profile in SSE listener:', currentProfile?.id, 'Event profileId:', profileId);
              if (status && currentProfile && currentProfile.id === profileId) {
                console.log('Updating profile status from', currentProfile.approvalStatus, 'to', status);
                this.updateProfileStatus(status);
              } else {
                console.log('Status update skipped - status:', status, 'currentProfile:', !!currentProfile, 'id match:', currentProfile?.id === profileId);
              }

              observer.next({ ...data, inferredStatus: status });
          } catch (error) {
            console.warn('Failed to parse profile status event data:', event.data);
              observer.next({ message: event.data, profileId });
          }
        });
      });

      this.statusEventSource.onopen = () => {
        this.zone.run(() => {
          console.log(`Connected to profile status updates for profile ${profileId}`);
        });
      };

      this.statusEventSource.onerror = (error) => {
        this.zone.run(() => {
          console.error('Profile status SSE Error:', error);
          observer.error(new Error('Profile status SSE connection error'));
          
          setTimeout(() => {
            this.reconnectToProfileStatus(profileId, observer);
          }, 5000);
        });
      };

      return () => {
        if (this.statusEventSource) {
          this.statusEventSource.close();
          this.statusEventSource = undefined;
          console.log(`Disconnected from profile status updates for profile ${profileId}`);
        }
      };
    });
  }

  private reconnectToProfileStatus(profileId: number, observer: any): void {
    if (this.statusEventSource) {
      this.statusEventSource.close();
    }
    
    this.statusEventSource = new EventSource(`${this.apiUrl}/${profileId}/status`);
    
    this.statusEventSource.addEventListener('profile-status', (event: MessageEvent) => {
      this.zone.run(() => {
        try {
          const data = JSON.parse(event.data);
          console.log('Profile status update received (after reconnect):', data);
          
          let status = data.status || data.approvalStatus;
          if (!status && data.message && typeof data.message === 'string') {
            status = this.inferStatusFromMessage(data.message);
          }

          const currentProfile = this.getProfile();
          if (status && currentProfile && currentProfile.id === profileId) {
            this.updateProfileStatus(status);
          }

          observer.next({ ...data, inferredStatus: status });
        } catch (error) {
          console.warn('Failed to parse profile status event data (after reconnect):', event.data);
          observer.next({ message: event.data, profileId });
        }
      });
    });

    this.statusEventSource.onopen = () => {
      this.zone.run(() => {
        console.log(`Reconnected to profile status updates for profile ${profileId}`);
      });
    };

    this.statusEventSource.onerror = (error) => {
      this.zone.run(() => {
        console.error('Profile status SSE Reconnection Error:', error);
        observer.error(new Error('Profile status SSE reconnection error'));
      });
    };
  }

  private updateProfileStatus(newStatus: string): void {
    const currentProfile = this.getProfile();
    if (currentProfile) {
      const statusMap: { [key: string]: 'PENDING' | 'APPROVED' | 'REJECTED' } = {
        'PENDING': 'PENDING',
        'APPROVED': 'APPROVED', 
        'REJECTED': 'REJECTED',
        'pending': 'PENDING',
        'approved': 'APPROVED',
        'rejected': 'REJECTED'
      };
      
      const mappedStatus = statusMap[newStatus] || currentProfile.approvalStatus;
      
      if (mappedStatus !== currentProfile.approvalStatus) {
        console.log(`Profile status updating from ${currentProfile.approvalStatus} to ${mappedStatus}`);
        this.updateProfile({ approvalStatus: mappedStatus });
        console.log('Profile status update complete, emitting to BehaviorSubject');
      } else {
        console.log('Profile status unchanged:', currentProfile.approvalStatus);
      }
    } else {
      console.log('No current profile found for status update');
    }
  }

  // Try to infer status from a textual message when explicit status field is missing
  private inferStatusFromMessage(message: string): 'PENDING' | 'APPROVED' | 'REJECTED' | null {
    const text = message.toLowerCase();
    if (text.includes('approved') || text.includes('accept') || text.includes('accept')) {
      return 'APPROVED';
    }
    if (text.includes('rejected') || text.includes('declin') || text.includes('deny')) {
      return 'REJECTED';
    }
    if (text.includes('pending') || text.includes('under review') || text.includes('review')) {
      return 'PENDING';
    }
    return null;
  }

  // Disconnect from profile status updates
  disconnectFromProfileStatusUpdates(): void {
    if (this.statusEventSource) {
      this.statusEventSource.close();
      this.statusEventSource = undefined;
      console.log('Disconnected from all profile status updates');
    }
  }




  
}