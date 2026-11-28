import { useState, useEffect } from 'react';
import { profileService, type ProfileRecord, type SocialLinkRecord } from '../services/profileService';

const DEFAULT_FALLBACK_PROFILE: ProfileRecord = {
  name: 'Naga Seshu Kumar',
  title: 'Future Full-Stack Software Engineer & AI/ML Enthusiast',
  shortIntro:
    'Aspiring software engineer crafting immersive real-time 3D web applications, robust distributed systems, and cutting-edge machine learning models.',
  tagline: 'Crafting high-impact digital experiences with code, math, and cinematic engineering.',
  aboutHeading: 'About Me',
  aboutDescription:
    'Computer Science and Machine Learning undergraduate at Vignan Lara Institute of Technology & Science (Batch of 2029, CGPA: 9.2). Passionate about WebGL, real-time 3D rendering engines, high-throughput cloud architectures, and machine learning.',
  bio: 'Computer Science and Machine Learning undergraduate at Vignan Lara Institute of Technology & Science (Batch of 2029, CGPA: 9.2). Specializing in modern web applications, scalable architectures, and 3D web technologies.',
  detailedBio:
    'Dedicated developer focused on blending computational rigor with modern full-stack web technologies. Experienced in building responsive real-time applications with Three.js, React, Node.js, and TypeScript, backed by PostgreSQL and Supabase.',
  location: 'Andhra Pradesh, India',
  email: 'nagaseshukumarbobbiti@gmail.com',
  phone: '+91 98765 43210',
  avatarUrl: '',
  heroImageUrl: '',
  backgroundImageUrl: '',
  availabilityStatus: 'Available for Opportunities',
  college: 'Vignan Lara Institute of Technology & Science',
  degree: 'B.Tech — CSM (Computer Science & Machine Learning)',
  cgpa: '9.2',
  graduationYear: '2029',
  githubUrl: 'https://github.com/bobbitinagaseshukumar',
  linkedinUrl: 'https://linkedin.com',
  resumeUrl: '/documents/Naga_Seshu_Kumar_Resume.pdf',
  interests: [
    'Machine Learning',
    'Three.js / WebGL',
    'High-Performance Systems',
    'Full-Stack Architecture',
    'Algorithms & DSA',
  ],
  careerObjectives:
    'To architect scalable, reliable, and user-centric software solutions while pushing the frontiers of interactive 3D visualization and applied artificial intelligence.',
  aboutVisible: true,
  isPublished: true,
  isDraft: false,
  version: 1,
};

let cachedProfile: ProfileRecord | null = null;
let cachedSocials: SocialLinkRecord[] | null = null;

export const useProfile = () => {
  const [profile, setProfile] = useState<ProfileRecord>(cachedProfile || DEFAULT_FALLBACK_PROFILE);
  const [socialLinks, setSocialLinks] = useState<SocialLinkRecord[]>(cachedSocials || []);
  const [isLoading, setIsLoading] = useState<boolean>(!cachedProfile);

  useEffect(() => {
    let isMounted = true;

    Promise.allSettled([
      profileService.getPublicProfile(),
      profileService.getPublicSocialLinks(),
    ]).then(([profileRes, socialsRes]) => {
      if (!isMounted) return;

      if (profileRes.status === 'fulfilled' && profileRes.value) {
        cachedProfile = profileRes.value;
        setProfile(profileRes.value);
      }

      if (socialsRes.status === 'fulfilled' && Array.isArray(socialsRes.value)) {
        cachedSocials = socialsRes.value;
        setSocialLinks(socialsRes.value);
      }

      setIsLoading(false);
    });

    return () => {
      isMounted = false;
    };
  }, []);

  return {
    profile,
    socialLinks,
    isLoading,
  };
};

export default useProfile;
