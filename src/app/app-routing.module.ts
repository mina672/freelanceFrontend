import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SignupComponent } from './Clients/ClientUI/signup/signup.component';
import { ProfileComponent } from './Clients/ClientUI/profile/profile.component';
import { DashboardComponent } from './Admin/AdminUI/dashboard/dashboard.component';
import { AdminLayoutComponent } from './Admin/AdminUI/admin-layout/admin-layout.component';
import { NavbarComponent } from './Clients/ClientUI/navbar/navbar.component';
import { HomePageComponent } from './Clients/ClientUI/home-page/home-page.component';
import { LoginComponent } from './Clients/ClientUI/login/login.component';
import { ProfilesComponent } from './Admin/AdminUI/profiles/profiles.component';
import { AdminBookingComponent } from './Admin/AdminUI/admin-booking/admin-booking.component';
import { CategoriesComponent } from './Admin/AdminUI/categories/categories.component';

const routes: Routes = [
  { path: '', redirectTo: '/homepage', pathMatch: 'full' },
  { path: 'navbar', component: NavbarComponent },
  { path: 'login', component: LoginComponent },
  { path: 'homepage', component: HomePageComponent },
  { path: 'signup', component: SignupComponent },
  { path: 'profile', component: ProfileComponent },
  {
    path: 'admin',component: AdminLayoutComponent,
    children: [
      { path: 'dashboard', component: DashboardComponent },
      // Ajoutez ici les autres composants enfants admin
       { path: 'profiles', component: ProfilesComponent },
       { path: 'booking', component: AdminBookingComponent },
       { path: 'categories', component: CategoriesComponent },
      // { path: 'settings', component: SettingsComponent },
    ]
  },
  { path: '**', redirectTo: '/homepage' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
