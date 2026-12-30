export interface CoverPreset {
  id: string;
  label: string;
  url: string;
}

export const COURSE_COVER_PRESETS: CoverPreset[] = [
  { id: 'java', label: 'Core Java', url: '/covers/java-core.jpg' },
  { id: 'spring', label: 'Spring Boot', url: '/covers/spring-boot.jpg' },
  { id: 'hibernate', label: 'Hibernate ORM', url: '/covers/hibernate.jpg' },
  { id: 'adv-java', label: 'Advanced Java', url: '/covers/advanced-java.jpg' },
  { id: 'mysql', label: 'MySQL & SQL', url: '/covers/mysql-db.jpg' },
  { id: 'react', label: 'React & UI', url: '/covers/react-frontend.jpg' },
  { id: 'html-css', label: 'HTML & CSS', url: '/covers/html-css.jpg' },
  { id: 'js', label: 'JavaScript', url: '/covers/javascript.jpg' },
  { id: 'dsa', label: 'DSA & Algorithms', url: '/covers/dsa-algo.jpg' },
  { id: 'live', label: 'Live Recordings', url: '/covers/live-recordings.jpg' },
  { id: 'python', label: 'Python', url: '/covers/python-core.jpg' },
  { id: 'django', label: 'Django API', url: '/covers/django-python.jpg' },
  { id: 'datascience', label: 'Data Science', url: '/covers/data-science.jpg' },
  { id: 'ml', label: 'Machine Learning', url: '/covers/machine-learning.jpg' },
];

export function getDefaultCourseCover(title: string): string {
  const lower = (title || '').toLowerCase();
  if (lower.includes('hibernate') || lower.includes('jpa')) return '/covers/hibernate.jpg';
  if (lower.includes('spring')) return '/covers/spring-boot.jpg';
  if (lower.includes('advanced java') || lower.includes('servlet') || lower.includes('jdbc')) {
    return '/covers/advanced-java.jpg';
  }
  if (lower.includes('live class') || lower.includes('recording')) return '/covers/live-recordings.jpg';
  if (lower.includes('data structure') || lower.includes('dsa') || lower.includes('algorithm')) {
    return '/covers/dsa-algo.jpg';
  }
  if (lower.includes('html') || lower.includes('css')) return '/covers/html-css.jpg';
  if (lower.includes('javascript') || lower.includes('node')) return '/covers/javascript.jpg';
  if (lower.includes('react') || lower.includes('frontend')) return '/covers/react-frontend.jpg';
  if (lower.includes('mysql') || lower.includes('sql') || lower.includes('database')) {
    return '/covers/mysql-db.jpg';
  }
  if (lower.includes('django') || lower.includes('flask') || lower.includes('fastapi')) {
    return '/covers/django-python.jpg';
  }
  if (lower.includes('machine learning') || lower.includes('deep learning') || lower.includes('ai')) {
    return '/covers/machine-learning.jpg';
  }
  if (lower.includes('numpy') || lower.includes('pandas') || lower.includes('data science') || lower.includes('analytics')) {
    return '/covers/data-science.jpg';
  }
  if (lower.includes('python')) return '/covers/python-core.jpg';
  return '/covers/java-core.jpg';
}

export function resolveCourseCoverUrl(title: string, customThumbnailUrl?: string | null): string {
  const trimmed = (customThumbnailUrl || '').trim();
  if (trimmed) return trimmed;
  return getDefaultCourseCover(title);
}

export function compressCoverImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image format.'));
      img.onload = () => {
        const targetW = 720;
        const targetH = 405;
        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result || ''));
          return;
        }
        const scale = Math.max(targetW / img.width, targetH / img.height);
        const drawW = img.width * scale;
        const drawH = img.height * scale;
        const offsetX = (targetW - drawW) / 2;
        const offsetY = (targetH - drawH) / 2;
        ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}
