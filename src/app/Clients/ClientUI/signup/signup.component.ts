import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { SignupService } from '../../ClientServices/signup.service';
import { BlobStorageService } from '../../../SharedService/blob-storage.service';
import { ProfileStorageService } from '../../ClientServices/profile-storage.service';

@Component({
  selector: 'app-signup',
  standalone: false,
  templateUrl: './signup.component.html',
  styleUrl: './signup.component.css'
})
export class SignupComponent implements OnInit{
  currentStep = 1;
  totalSteps = 4;
  showCongratulations = false;
  
  // Form data
  formData = {
    name: '',
    photo: null as File | null,
    banner: null as File | null,
    headline: '',
    aboutMe: '',
  // languages as an array to match backend/list semantics
  languages: [] as string[],
    locations: "" , 
    medias: [] as {file: File, description: string}[],
    skills: [] as string[],
    categories: [] as string[]
  };

  constructor(private router: Router , private SignUpService : SignupService) {}


    TUNISIA_GOVERNORATES: string[] = [
  "Ariana",
  "Béja",
  "Ben Arous",
  "Bizerte",
  "Gabès",
  "Gafsa",
  "Jendouba",
  "Kairouan",
  "Kasserine",
  "Kebili",
  "Kef",
  "Mahdia",
  "Manouba",
  "Medenine",
  "Monastir",
  "Nabeul",
  "Sfax",
  "Sidi Bouzid",
  "Siliana",
  "Sousse",
  "Tataouine",
  "Tozeur",
  "Tunis",
  "Zaghouan"
];

  ngOnInit(): void {

   
  }

  // Predefined interests
  availableInterests = [
    { id: 'food', label: '🍽️ Food', value: 'Food' },
    { id: 'shopping', label: '🛍️ Shopping', value: 'Shopping' },
    { id: 'sports', label: '⚽ Sports', value: 'Sports' },
    { id: 'music', label: '🎵 Music', value: 'Music' },
    { id: 'travel', label: '✈️ Travel', value: 'Travel' },
    { id: 'art', label: '🎨 Art', value: 'Art' },
    { id: 'tech', label: '💻 Technology', value: 'Technology' },
    { id: 'fitness', label: '💪 Fitness', value: 'Fitness' },
    { id: 'nature', label: '🌿 Nature', value: 'Nature' },
    { id: 'photography', label: '📸 Photography', value: 'Photography' },
    { id: 'cooking', label: '👨‍🍳 Cooking', value: 'Cooking' },
    { id: 'reading', label: '📚 Reading', value: 'Reading' }
  ];

  isStep1Valid(): boolean {
    return !!(this.formData.name && 
             this.formData.photo && 
             this.formData.banner && 
             this.formData.headline && 
             this.formData.aboutMe);
  }

  isStep2Valid(): boolean {
  return !!(this.formData.languages && this.formData.languages.length > 0 && this.formData.locations);
  }

  nextStep() {
    if (this.currentStep < this.totalSteps) {
      this.currentStep++;
    }
  }

  prevStep() {
    if (this.currentStep > 1) {
      this.currentStep--;
    }
  }



  onProfilePhotoChange(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.formData.photo = file.name;
    }
  }

  onBannerImageChange(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.formData.banner = file.name;
    }
  }

  onMediaAdd(event: any) {
    const file = event.target.files[0];
    if (file && this.formData.medias.length < 6) {
      this.formData.medias.push({
        file: file,
        description: ''
      });
    }
    event.target.value = '';
  }

  removeMedia(index: number) {
    this.formData.medias.splice(index, 1);
  }

  updateMediaDescription(index: number, description: string) {
    this.formData.medias[index].description = description;
  }

  addSkill(skill: string) {
    if (skill && skill.trim() && !this.formData.skills.includes(skill.trim())) {
      this.formData.skills.push(skill.trim());
    }
  }

  removeSkill(skill: string) {
    const index = this.formData.skills.indexOf(skill);
    if (index > -1) {
      this.formData.skills.splice(index, 1);
    }
  }

  toggleInterest(interest: string) {
    const index = this.formData.categories.indexOf(interest);
    if (index > -1) {
      this.formData.categories.splice(index, 1);
    } else {
      this.formData.categories.push(interest);
    }
  }

  isCategorySelected(category: string): boolean {
    return this.formData.categories.includes(category);
  }

  // Form submission
  onSubmit() {
    console.log('Form submitted (raw):', this.formData);
    const fileToPath = (f: File | string | null | undefined) => {
      if (!f) return null;
      if (typeof f === 'string') return f;
      return `uploads/${(f as File).name}`;
    };

    const fd = this.formData as any;

    const payload = {
      name: fd.name,
      photo: fileToPath(fd.photo),
      banner: fileToPath(fd.banner),
      headline: fd.headline,
      aboutMe: fd.aboutMe,
      approvalStatus: 'PENDING',
      languages: (fd.languages || []).map((l: string) => ({ lang: l })),
      locations: fd.locations ? [{ locationName: fd.locations }] : [],
      badges: (fd.categories || []).map((c: string) => ({ name: c })),
      medias: (fd.medias || []).map((m: any) => ({ path: fileToPath(m.file), description: m.description || '' })),
      skills: (fd.skills || []).map((s: string) => ({ name: s }))
    };

    console.log('Payload sent to backend:', payload);

    this.SignUpService.createProfile(payload).subscribe({
      next: (res) => {
        console.log('Profile created:', res);
        this.showCongratulations = true;
        setTimeout(() => this.router.navigate(['/profile']), 1500);
      },
      error: (err) => console.error('Create profile error:', err)
    });
  }

  goToProfile() {
    this.router.navigate(['/profile']);
  }




GetALLLocation() {
  this.SignUpService.GetAllLocation().subscribe({
    next: (locations: any ) => {
      this.formData.locations = locations;
      console.log(this.formData.locations);
    },
    error: (err:any) => console.error('Error fetching locations:', err)
  });}



}
