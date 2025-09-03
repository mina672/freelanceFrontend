import { Injectable, NgZone } from '@angular/core';
import { environment } from '../../../../environments/environment.prod';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class ProfilesService {
  private apiUrl = `${environment.apiUrl}/Admin`;
  private eventSource?: EventSource;

  constructor(private zone: NgZone, private http: HttpClient) {}

  // Method to get all profiles from the new endpoint
  getAllProfiles(): Observable<any> {
    return this.http.get(`${environment.apiUrl}/profiles/GetALLProfiles`);
  }

  approveProfile(profileId: number, adminNotes?: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/${profileId}/approve`, {
  
    });
  }





  rejectProfile(profileId: number, rejectionReason: string, adminNotes?: string): Observable<any> {
    return this.http.put(`${this.apiUrl}/profiles/${profileId}/reject`, {
      rejectionReason,
      adminNotes: adminNotes || ''
    });
  }

  subscribeToNewProfiles(): Observable<any> {
    return new Observable(observer => {
      this.eventSource = new EventSource(`${this.apiUrl}/new-subscribe`);

      console.log(this.eventSource);

      this.eventSource.onmessage = (event: MessageEvent) => {
        this.zone.run(() => {
          try {
            const data = JSON.parse(event.data);
            console.log('New profile event received:', data);
            observer.next(data);
          } catch (error) {
            console.warn('Failed to parse SSE message data:', event.data);
            observer.error(new Error('Failed to parse SSE message data'));
          }
        });
      };

      this.eventSource.addEventListener('profile-status', (event: MessageEvent) => {
        this.zone.run(() => {
          try {
            const data = JSON.parse(event.data);
            console.log('Update event received:', data);
            observer.next(data);
          } catch (error) {
            console.warn('Failed to parse SSE update event data:', event.data);
            observer.error(new Error('Failed to parse SSE update event data'));
          }
        });
      });
      
      this.eventSource.addEventListener('error', () => {
      });

     

      this.eventSource.onopen = () => {
        this.zone.run(() => {
          console.log('Connected to SSE stream at', `${this.apiUrl}/new-subscribe`);
        });
      };

      this.eventSource.onerror = (error) => {
        this.zone.run(() => {
          console.error('SSE Error:', error);
          observer.error(new Error('SSE connection error'));
          // Attempt reconnection after 5 seconds
          setTimeout(() => {
            this.reconnect(observer);
          }, 5000);
        });
      };

      // Cleanup on unsubscribe
      return () => {
        if (this.eventSource) {
          this.eventSource.close();
          console.log('Disconnected from SSE stream');
        }
      };
    });
  }

  // Method to reconnect
  private reconnect(observer: any): void {
    if (this.eventSource) {
      this.eventSource.close();
    }
    this.eventSource = new EventSource(`${this.apiUrl}/new-subscribe`);
    
    this.eventSource.onmessage = (event: MessageEvent) => {
      this.zone.run(() => {
        try {
          const data = JSON.parse(event.data);
          console.log('New profile event received:', data);
          observer.next(data);
        } catch (error) {
          console.warn('Failed to parse SSE message data:', event.data);
          observer.error(new Error('Failed to parse SSE message data'));
        }
      });
    };

    this.eventSource.addEventListener('update', (event: MessageEvent) => {
      this.zone.run(() => {
        try {
          const data = JSON.parse(event.data);
          console.log('Update event received:', data);
          observer.next(data);
        } catch (error) {
          console.warn('Failed to parse SSE update event data:', event.data);
          observer.error(new Error('Failed to parse SSE update event data'));
        }
      });
    });

    this.eventSource.addEventListener('INIT', (event: MessageEvent) => {
      this.zone.run(() => {
        try {
          const data = JSON.parse(event.data);
          console.log('INIT event received:', data);
          observer.next(data);
        } catch (error) {
          console.warn('Failed to parse SSE INIT event data:', event.data);
          console.log('Raw INIT data:', event.data);
          observer.next(event.data);
        }
      });
    });

    this.eventSource.onopen = () => {
      this.zone.run(() => {
        console.log('Reconnected to SSE stream at', `${this.apiUrl}/new-subscribe`);
      });
    };

    this.eventSource.onerror = (error) => {
      this.zone.run(() => {
        console.error('SSE Reconnection Error:', error);
        observer.error(new Error('SSE reconnection error'));
      });
    };

    // Add the same event listeners for reconnection
    ['newProfile', 'profileCreated', 'profile-created', 'new-profile', 'profile-status'].forEach(eventType => {
      this.eventSource!.addEventListener(eventType, (event: MessageEvent) => {
        this.zone.run(() => {
          try {
            const data = JSON.parse(event.data);
            console.log(`${eventType} event received (after reconnect):`, data);
            observer.next(data);
          } catch (error) {
            console.warn(`Failed to parse ${eventType} event data:`, event.data);
            observer.next(event.data);
          }
        });
      });
    });
  }
}