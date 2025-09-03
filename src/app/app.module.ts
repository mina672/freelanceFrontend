import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { SignupComponent } from './Clients/ClientUI/signup/signup.component';
import { ProfileComponent } from './Clients/ClientUI/profile/profile.component';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { DashboardComponent } from './Admin/AdminUI/dashboard/dashboard.component';
import { HomePageComponent } from './Clients/ClientUI/home-page/home-page.component';
import { NavbarComponent } from './Clients/ClientUI/navbar/navbar.component';
import { FilePreviewPipe } from './pipes/file-preview.pipe';
import { LoginComponent } from './Clients/ClientUI/login/login.component';
import { SideBarComponent } from './Admin/AdminUI/side-bar/side-bar.component';
import { AdminLayoutComponent } from './Admin/AdminUI/admin-layout/admin-layout.component';
import { ProfilesComponent } from './Admin/AdminUI/profiles/profiles.component';
import { HeaderComponent } from './Admin/AdminUI/header/header.component';
import { CategoriesComponent } from './Admin/AdminUI/categories/categories.component';
import { AdminBookingComponent } from './Admin/AdminUI/admin-booking/admin-booking.component';

@NgModule({
  declarations: [
    AppComponent,
    SignupComponent,
    ProfileComponent,
    DashboardComponent,
    NavbarComponent,
    HomePageComponent,
    FilePreviewPipe,
    LoginComponent,
    SideBarComponent,
    AdminLayoutComponent,
    ProfilesComponent,
    HeaderComponent,
    CategoriesComponent,
    AdminBookingComponent,
    
    
  ],
  imports: [
    HttpClientModule,
    BrowserModule,
    AppRoutingModule,
    FormsModule,
    ReactiveFormsModule
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }
