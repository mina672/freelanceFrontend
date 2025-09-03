import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
@Injectable({
  providedIn: 'root'
})
export class SignupService {

  private apiUrl = `${environment.apiUrl}/profiles`;

  constructor(private http: HttpClient) { }

  signup(userData: any): Observable<any> {
    return this.http.post(this.apiUrl, userData);
  }




  createProfile(profile: any): Observable<any> {
    return this.http.post<any>(this.apiUrl, profile);
  }

  GetAllLocation():Observable<any>{
    return this.http.get<any>(`${environment.baseURLLocation}/api/municipalities`);
  }



  


}
