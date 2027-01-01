export type ModelPortrait = {
  id: string;
  src: string;
  title: string;
  category: string;
  alt: string;
  width: number;
  height: number;
  objectPosition: string;
  imageFit: 'cover' | 'contain';
  displayOrder: number;
  assignedSection: 'services' | 'about';
};

export const models: ModelPortrait[] = [
  {
    id: '01',
    src: '/images/models/model-01.webp',
    title: 'Pure Elegance.',
    category: 'BEAUTY PORTRAIT',
    alt: 'Dark-haired woman in a white top, photographed in a close beauty portrait.',
    width: 736,
    height: 1318,
    objectPosition: '50% 45%',
    imageFit: 'contain',
    displayOrder: 1,
    assignedSection: 'services',
  },
  {
    id: '02',
    src: '/images/models/model-02.webp',
    title: 'Soft Radiance.',
    category: 'EDITORIAL BEAUTY',
    alt: 'Blonde woman with blue eyes and freckles against a pale background.',
    width: 736,
    height: 736,
    objectPosition: '50% 40%',
    imageFit: 'contain',
    displayOrder: 2,
    assignedSection: 'services',
  },
  {
    id: '03',
    src: '/images/models/model-03.webp',
    title: 'Modern Muse.',
    category: 'FASHION PORTRAIT',
    alt: 'Red-haired woman with freckles in a softly lit fashion portrait.',
    width: 724,
    height: 1086,
    objectPosition: '50% 42%',
    imageFit: 'contain',
    displayOrder: 3,
    assignedSection: 'services',
  },
  {
    id: '04',
    src: '/images/models/model-04.webp',
    title: 'Timeless Grace.',
    category: 'LUXURY BEAUTY',
    alt: 'Dark-haired woman in profile, resting her chin on her hand.',
    width: 736,
    height: 912,
    objectPosition: '42% 46%',
    imageFit: 'contain',
    displayOrder: 4,
    assignedSection: 'about',
  },
  {
    id: '05',
    src: '/images/models/model-05.webp',
    title: 'The Natural Muse.',
    category: 'LIFESTYLE PORTRAIT',
    alt: 'Smiling brunette in a black top, photographed in a warm interior.',
    width: 736,
    height: 1318,
    objectPosition: '50% 42%',
    imageFit: 'contain',
    displayOrder: 5,
    assignedSection: 'about',
  },
  {
    id: '06',
    src: '/images/models/model-06.webp',
    title: 'Skin & Light.',
    category: 'SKINCARE EDITORIAL',
    alt: 'Dark-haired woman in a beige top, photographed in soft skincare campaign lighting.',
    width: 735,
    height: 736,
    objectPosition: '50% 42%',
    imageFit: 'contain',
    displayOrder: 6,
    assignedSection: 'about',
  },
];

export const serviceModels = models.filter((model) => model.assignedSection === 'services');
export const aboutModels = models.filter((model) => model.assignedSection === 'about');
