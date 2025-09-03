import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment.prod';

export interface ProfileResponse {
  status: string;
  data: Profile[];
  count: number;
}

export interface Profile {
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
export class HomeProfilesService {
  private apiUrl = `${environment.apiUrl}/profiles`;

  constructor(private http: HttpClient) {}

  getAllProfiles(): Observable<ProfileResponse> {
    return this.http.get<ProfileResponse>(`${this.apiUrl}/GetALLProfiles`);
  }
}