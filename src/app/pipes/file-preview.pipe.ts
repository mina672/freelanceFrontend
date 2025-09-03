import { Pipe, PipeTransform } from '@angular/core';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';

@Pipe({
  name: 'filePreview',
  standalone: false
})
export class FilePreviewPipe implements PipeTransform {

  constructor(private sanitizer: DomSanitizer) {}

  transform(file: File): SafeUrl | string {
    if (!file) {
      return '';
    }

    if (file instanceof File) {
      const url = URL.createObjectURL(file);
      return this.sanitizer.bypassSecurityTrustUrl(url);
    }

    return file as string;
  }
}