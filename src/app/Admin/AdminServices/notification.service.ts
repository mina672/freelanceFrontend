import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  constructor() {}

  showSuccess(message: string): void {
    // Implement your actual notification system here
    // For example, using a third-party library like ngx-toastr
    console.log('✅ SUCCESS:', message);
  }

  showError(message: string): void {
    // Implement your actual notification system here
    console.error('❌ ERROR:', message);
  }

  showWarning(message: string): void {
    console.warn('⚠️ WARNING:', message);
  }

  showInfo(message: string): void {
    console.info('ℹ️ INFO:', message);
  }
}
