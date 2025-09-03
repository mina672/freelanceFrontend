import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-navbar',
  standalone: false,
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css'
})
export class NavbarComponent {
  isMobileMenuOpen = false;
  isLoggedIn = false;

  constructor(private router: Router) {
    // Check if user is logged in (you can modify this logic based on your authentication service)
    this.checkLoginStatus();
  }

  toggleMobileMenu() {
    this.isMobileMenuOpen = !this.isMobileMenuOpen;
  }

  closeMobileMenu() {
    this.isMobileMenuOpen = false;
  }

  navigateTo(route: string) {
    let actualRoute = route;
    if (route === '/') {
      actualRoute = '/homepage';
    }
    
    this.router.navigate([actualRoute]);
    this.closeMobileMenu();
  }

  openContactModal() {
    console.log('Opening contact customer service modal');
  }

  isActiveRoute(route: string): boolean {
    if (route === '/') {
      return this.router.url === '/homepage' || this.router.url === '/';
    }
    return this.router.url === route;
  }

  checkLoginStatus() {
    // Check localStorage or sessionStorage for login status
    // You can modify this based on your authentication implementation
    const token = localStorage.getItem('authToken') || sessionStorage.getItem('authToken');
    const userData = localStorage.getItem('userData') || sessionStorage.getItem('userData');
    this.isLoggedIn = !!(token && userData);
  }

  logout() {
    // Clear authentication data
    localStorage.removeItem('authToken');
    localStorage.removeItem('userData');
    sessionStorage.removeItem('authToken');
    sessionStorage.removeItem('userData');
    
    this.isLoggedIn = false;
    this.closeMobileMenu();
    
    // Navigate to homepage
    this.router.navigate(['/homepage']);
    
    console.log('User logged out successfully');
  }

}
