import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: false,
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {
  
  loginData = {
    email: '',
    password: '',
    rememberMe: false
  };

  constructor(private router: Router) {}

  isFormValid(): boolean {
    return !!(this.loginData.email && 
             this.loginData.password && 
             this.loginData.email.includes('@'));
  }

  onLogin() {
    if (this.isFormValid()) {
      console.log('Login attempt:', this.loginData);
      
      // Here you would typically call your authentication service
      // For now, we'll simulate a successful login
      
      // Example authentication logic:
      // this.authService.login(this.loginData).subscribe({
      //   next: (response) => {
      //     // Store token, redirect to dashboard/profile
      //     this.router.navigate(['/profile']);
      //   },
      //   error: (error) => {
      //     // Handle login error
      //     console.error('Login failed:', error);
      //   }
      // });

      // Temporary redirect for demo
      this.router.navigate(['/profile']);
    }
  }

  loginWithGoogle() {
    console.log('Google login initiated');
    
    // Here you would implement Google OAuth login
    // Example with Google Auth:
    // this.googleAuth.signIn().then((result) => {
    //   console.log('Google login successful:', result);
    //   this.router.navigate(['/profile']);
    // }).catch((error) => {
    //   console.error('Google login failed:', error);
    // });

    // For now, just log the attempt
    alert('Google login functionality would be implemented here');
  }

}
